use crate::state::AppState;
use std::sync::Arc;

/// WTS 会话锁屏/解锁事件常量（Windows ABI 固定值）
#[cfg(windows)]
pub const WM_WTSSESSION_CHANGE: u32 = 0x02B1;
#[cfg(windows)]
pub const WTS_SESSION_LOCK: usize = 0x7;
#[cfg(windows)]
pub const WTS_SESSION_UNLOCK: usize = 0x8;
#[cfg(windows)]
const NOTIFY_FOR_THIS_SESSION: u32 = 0;

/// 启动时读取会话锁定状态，避免电脑已锁屏时新接入的副屏亮起。
#[cfg(windows)]
pub fn is_awake() -> bool {
    use windows::core::PWSTR;
    use windows::Win32::System::RemoteDesktop::{
        WTSFreeMemory, WTSQuerySessionInformationW, WTSSessionInfoEx, WTSINFOEXW,
        WTS_CURRENT_SESSION, WTS_SESSIONSTATE_LOCK,
    };
    let mut buf = PWSTR::null();
    let mut len = 0;
    unsafe {
        if WTSQuerySessionInformationW(
            None,
            WTS_CURRENT_SESSION,
            WTSSessionInfoEx,
            &mut buf,
            &mut len,
        )
        .is_err()
            || buf.is_null()
        {
            return true;
        }
        let mut awake = true;
        if len as usize >= std::mem::size_of::<WTSINFOEXW>() {
            let info = std::ptr::read_unaligned(buf.0.cast::<WTSINFOEXW>());
            awake = info.Level != 1
                || info.Data.WTSInfoExLevel1.SessionFlags as u32 != WTS_SESSIONSTATE_LOCK;
        }
        WTSFreeMemory(buf.0.cast());
        awake
    }
}

#[cfg(not(windows))]
pub fn is_awake() -> bool {
    true
}

/// 注册隐藏窗口接收 Windows 会话锁屏/解锁事件（零轮询）
#[cfg(windows)]
pub fn register(hwnd: windows::Win32::Foundation::HWND) {
    use windows::Win32::System::RemoteDesktop::WTSRegisterSessionNotification;

    unsafe {
        if let Err(err) = WTSRegisterSessionNotification(hwnd, NOTIFY_FOR_THIS_SESSION) {
            eprintln!("[session] 注册 WTS 锁屏通知失败: {err}");
        }
    }
}

/// 窗口销毁前注销会话通知
#[cfg(windows)]
pub fn unregister(hwnd: windows::Win32::Foundation::HWND) {
    use windows::Win32::System::RemoteDesktop::WTSUnRegisterSessionNotification;

    unsafe {
        let _ = WTSUnRegisterSessionNotification(hwnd);
    }
}

/// 响应电脑锁屏事件：广播黑屏休眠事件并尝试通过 ADB 熄灭手机副屏
pub async fn on_session_lock(state: Arc<AppState>) {
    println!("[session] 检测到 Windows 锁屏，正在熄灭副屏…");
    let _command = state.power_commands.lock().await;
    if state.is_awake() {
        return;
    }
    if state.adb.status().await.connected {
        if let Err(err) = state.adb.sleep_screen().await {
            eprintln!("[session] 发送熄屏指令失败: {err}");
        }
    }
}

/// 响应电脑解锁事件：广播唤醒事件并尝试通过 ADB 点亮手机副屏
pub async fn on_session_unlock(state: Arc<AppState>) {
    println!("[session] 检测到 Windows 解锁，正在点亮副屏…");
    let _command = state.power_commands.lock().await;
    if !state.is_awake() {
        return;
    }
    if state.adb.wake_screen().await.is_ok() {
        return;
    }

    // 仅在存在 USB 连接可能时尝试重建 adb reverse；纯蓝牙模式下先刷新蓝牙监听
    if state.bt_client_count() > 0 {
        return;
    }
    state.trigger_bt_reset();

    let status = state.adb.connect_and_reverse().await;
    state.connections.send_replace(());
    if status.connected && state.is_awake() {
        if let Err(err) = state.adb.wake_screen().await {
            eprintln!("[session] 重连后发送亮屏指令失败: {err}");
        }
    }
}
