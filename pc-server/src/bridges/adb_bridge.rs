use serde::Serialize;
use std::path::PathBuf;
use std::time::Duration;
use tokio::process::Command;
use tokio::sync::RwLock;
use tokio::time::timeout;

/// Windows 子进程隐藏控制台窗口标志（避免调用 adb 时闪烁黑框）
#[cfg(windows)]
const CREATE_NO_WINDOW: u32 = 0x0800_0000;

/// 单次 ADB 命令超时时间（覆盖 adb daemon 冷启动耗时）
const ADB_CMD_TIMEOUT: Duration = Duration::from_secs(12);

/// 手机端副屏固定监听的本地回环转发端口（与 Android 壳 WebSocket 地址一致）
const ANDROID_REVERSE_SPEC: &str = "tcp:8765";

/// ADB 设备与端口转发状态快照
#[derive(Debug, Clone, Serialize)]
pub struct AdbStatus {
    pub adb_bin: String,
    pub adb_available: bool,
    pub connected: bool,
    pub device_serial: Option<String>,
    pub device_model: Option<String>,
    pub reverse_active: bool,
    pub port: u16,
    pub last_error: Option<String>,
}

/// USB ADB 桥接器：负责设备检测、adb reverse 端口转发及后续熄屏/亮屏指令
pub struct AdbBridge {
    adb_bin: String,
    port: u16,
    status: RwLock<AdbStatus>,
    reconnect: tokio::sync::Mutex<()>,
}

impl AdbBridge {
    pub fn new(configured_adb_path: Option<&str>, port: u16) -> Self {
        let adb_bin = resolve_adb_binary(configured_adb_path);
        let initial = AdbStatus {
            adb_bin: adb_bin.clone(),
            adb_available: false,
            connected: false,
            device_serial: None,
            device_model: None,
            reverse_active: false,
            port,
            last_error: None,
        };
        Self {
            adb_bin,
            port,
            status: RwLock::new(initial),
            reconnect: tokio::sync::Mutex::new(()),
        }
    }

    /// 获取当前缓存的 ADB 连接状态快照
    pub async fn status(&self) -> AdbStatus {
        self.status.read().await.clone()
    }

    /// 扫描已连接 USB 设备并建立 adb reverse tcp:8765 tcp:<port> 通道
    pub async fn connect_and_reverse(&self) -> AdbStatus {
        let _guard = self.reconnect.lock().await;
        let previous = self.status.read().await.device_serial.clone();
        let mut next = AdbStatus {
            adb_bin: self.adb_bin.clone(),
            adb_available: false,
            connected: false,
            device_serial: None,
            device_model: None,
            reverse_active: false,
            port: self.port,
            last_error: None,
        };

        let devices_out = match self.run_adb(&["devices", "-l"]).await {
            Ok(out) => {
                next.adb_available = true;
                out
            }
            Err(err) => {
                next.last_error = Some(err);
                *self.status.write().await = next.clone();
                return next;
            }
        };

        let (serial, model) = match select_device(&devices_out, previous.as_deref()) {
            Ok(device) => device,
            Err(err) => {
                next.last_error = Some(err.into());
                *self.status.write().await = next.clone();
                return next;
            }
        };

        next.connected = true;
        next.device_serial = Some(serial.clone());
        next.device_model = model;

        let tcp_spec = format!("tcp:{}", self.port);
        match self
            .run_adb(&["-s", &serial, "reverse", ANDROID_REVERSE_SPEC, &tcp_spec])
            .await
        {
            Ok(_) => {
                next.reverse_active = true;
            }
            Err(err) => {
                next.last_error = Some(format!("adb reverse 转发失败: {err}"));
            }
        }

        *self.status.write().await = next.clone();
        next
    }

    /// 熄灭副屏手机屏幕（供锁屏联动使用）
    pub async fn sleep_screen(&self) -> Result<(), String> {
        let serial = self.require_device_serial().await?;
        self.run_adb(&["-s", &serial, "shell", "input", "keyevent", "223"])
            .await?;
        Ok(())
    }

    /// 点亮副屏手机屏幕（供解锁联动使用）
    pub async fn wake_screen(&self) -> Result<(), String> {
        let serial = self.require_device_serial().await?;
        self.run_adb(&["-s", &serial, "shell", "input", "keyevent", "224"])
            .await?;
        Ok(())
    }

    /// 拉起手机端全屏壳 Activity（若当前尚未建立转发则先自动重连）
    pub async fn launch_app(&self, component: &str) -> Result<(), String> {
        let needs_reconnect = {
            let guard = self.status.read().await;
            !guard.connected || !guard.reverse_active
        };
        if needs_reconnect {
            let st = self.connect_and_reverse().await;
            if !st.reverse_active {
                return Err(st
                    .last_error
                    .unwrap_or_else(|| "未检测到已连接的 USB Android 设备".to_string()));
            }
        }
        let serial = self.require_device_serial().await?;
        self.run_adb(&["-s", &serial, "shell", "am", "start", "-n", component])
            .await?;
        Ok(())
    }

    async fn require_device_serial(&self) -> Result<String, String> {
        let guard = self.status.read().await;
        guard
            .device_serial
            .clone()
            .ok_or_else(|| "当前无已连接的 ADB 设备".to_string())
    }

    async fn run_adb(&self, args: &[&str]) -> Result<String, String> {
        let mut cmd = Command::new(&self.adb_bin);
        cmd.args(args).kill_on_drop(true);

        #[cfg(windows)]
        cmd.creation_flags(CREATE_NO_WINDOW);

        let output = timeout(ADB_CMD_TIMEOUT, cmd.output())
            .await
            .map_err(|_| format!("执行 {} 超时", self.adb_bin))?
            .map_err(|e| {
                format!(
                    "无法启动 {}（请确认已安装或配置在 PATH 中）: {e}",
                    self.adb_bin
                )
            })?;

        let stdout = String::from_utf8_lossy(&output.stdout).trim().to_string();
        let stderr = String::from_utf8_lossy(&output.stderr).trim().to_string();

        if output.status.success() {
            Ok(stdout)
        } else {
            let detail = if stderr.is_empty() { stdout } else { stderr };
            Err(if detail.is_empty() {
                format!("退出码 {:?}", output.status.code())
            } else {
                detail
            })
        }
    }
}

/// 探测 adb 路径：配置项 > 程序同目录 adb.exe > 系统 PATH 中的 adb
fn resolve_adb_binary(configured: Option<&str>) -> String {
    if let Some(path) = configured {
        let trimmed = path.trim();
        if !trimmed.is_empty() {
            return trimmed.to_string();
        }
    }

    if let Ok(exe) = std::env::current_exe() {
        if let Some(dir) = exe.parent() {
            let local_adb: PathBuf = dir.join(if cfg!(windows) { "adb.exe" } else { "adb" });
            if local_adb.exists() {
                return local_adb.to_string_lossy().to_string();
            }
        }
    }

    "adb".to_string()
}

/// 优先使用已选中的设备，否则只自动选择唯一的 USB 手机，避免给模拟器或另一台手机发按键。
fn select_device(
    output: &str,
    previous: Option<&str>,
) -> Result<(String, Option<String>), &'static str> {
    let mut devices = Vec::new();
    for line in output.lines() {
        let mut parts = line.split_whitespace();
        let Some(serial) = parts.next() else { continue };
        if parts.next() != Some("device") || serial.starts_with("emulator-") {
            continue;
        }
        let model = parts.clone().find_map(|s| s.strip_prefix("model:"));
        let usb = parts.any(|s| s.starts_with("usb:"));
        if Some(serial) == previous {
            return Ok((serial.into(), model.map(str::to_string)));
        }
        devices.push((serial, model, usb));
    }
    if devices.iter().any(|d| d.2) {
        devices.retain(|d| d.2);
    }
    match devices.as_slice() {
        [] => Err("未检测到已授权的 USB Android 手机"),
        [(serial, model, _)] => Ok(((*serial).into(), model.map(str::to_string))),
        _ => Err("有多台 Android 设备，请只保留目标手机再重连"),
    }
}

#[test]
fn prioritize_usb_and_avoid_ambiguous_devices() {
    let devices = "emulator-5554 device model:Test\nphone device usb:1 model:Phone";
    assert_eq!(select_device(devices, None).unwrap().0, "phone");
    let two = format!("{devices}\nother device usb:2 model:Other");
    assert!(select_device(&two, None).is_err());
    assert_eq!(select_device(&two, Some("other")).unwrap().0, "other");
    assert!(select_device("offline unauthorized", None).is_err());
}
