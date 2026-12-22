use crate::state::AppState;
use std::sync::Arc;
use tokio::runtime::Handle;

/// Desk Status Bar 专属蓝牙 RFCOMM 服务 UUID（与 Android 端 BluetoothClient.kt 一致）
/// 7b4e9c10-6a3d-4f82-9e51-3c8a1b7d2048
#[cfg(windows)]
const SERVICE_UUID_U128: u128 = 0x7b4e9c10_6a3d_4f82_9e51_3c8a1b7d2048;

/// 启动 Windows 原生经典蓝牙 RFCOMM 服务端（零第三方驱动，与 Wi-Fi/代理完全隔离）
#[cfg(windows)]
pub fn start(state: Arc<AppState>, rt: Handle) {
    std::thread::Builder::new()
        .name("bt-rfcomm-server".to_string())
        .spawn(move || {
            bt_impl::run_rfcomm_server(state, rt);
        })
        .ok();
}

#[cfg(not(windows))]
pub fn start(_state: Arc<AppState>, _rt: Handle) {}

#[cfg(windows)]
mod bt_impl {
    use super::*;
    use std::mem::{size_of, zeroed};
    use std::sync::atomic::{AtomicBool, Ordering};
    use std::time::{Duration, Instant, SystemTime};
    use tokio::sync::mpsc as tokio_mpsc;
    use windows::core::{GUID, PWSTR};
    use windows::Win32::Devices::Bluetooth::{AF_BTH, BTHPROTO_RFCOMM, NS_BTH, SOCKADDR_BTH};
    use windows::Win32::Networking::WinSock::{
        accept, bind, closesocket, getsockname, listen, recv, select, send, setsockopt, shutdown,
        socket, WSASetServiceW, WSAStartup, CSADDR_INFO, FD_SET, RNRSERVICE_DELETE,
        RNRSERVICE_REGISTER, SD_BOTH, SEND_RECV_FLAGS, SOCKADDR, SOCKET, SOCKET_ADDRESS,
        SOCK_STREAM, SOL_SOCKET, SO_SNDTIMEO, TIMEVAL, WSADATA, WSAQUERYSETW,
    };

    const BT_PORT_ANY: u32 = u32::MAX;
    /// 监听轮询间隔（低开销唤醒检查电源/重置信号）
    const SELECT_TIMEOUT_SECS: i32 = 3;
    /// 无人连接时定期静默刷新监听与 SDP，免疫 Windows BTHUSB 静默重置丢 SDP
    const IDLE_SDP_REFRESH: Duration = Duration::from_secs(30);
    /// 墙钟与单调时钟偏差超过该阈值即判定经历过系统睡眠/休眠
    const SLEEP_JUMP_THRESHOLD: Duration = Duration::from_secs(5);

    enum ListenerExit {
        Rebuild { reason: &'static str, silent: bool },
        Error(String),
    }

    pub fn run_rfcomm_server(state: Arc<AppState>, rt: Handle) {
        unsafe {
            let mut wsa: WSADATA = zeroed();
            if WSAStartup(0x0202, &mut wsa) != 0 {
                eprintln!("[bt] WSAStartup 初始化失败，蓝牙直连不可用");
                return;
            }
        }

        let mut silent_next = false;
        loop {
            match run_single_listener(&state, &rt, silent_next) {
                ListenerExit::Rebuild { reason, silent } => {
                    if !silent {
                        println!("[bt] 触发蓝牙监听重建（{reason}），正在刷新 RFCOMM 与 SDP…");
                    }
                    silent_next = silent;
                    std::thread::sleep(Duration::from_millis(250));
                }
                ListenerExit::Error(err) => {
                    state.set_bt_ready(false);
                    silent_next = false;
                    eprintln!("[bt] 蓝牙 RFCOMM 监听未就绪（10 秒后重试）: {err}");
                    std::thread::sleep(Duration::from_secs(10));
                }
            }
        }
    }

    fn run_single_listener(
        state: &Arc<AppState>,
        rt: &Handle,
        silent_ready_log: bool,
    ) -> ListenerExit {
        unsafe {
            let server_sock = match socket(AF_BTH as i32, SOCK_STREAM, BTHPROTO_RFCOMM as i32) {
                Ok(s) => s,
                Err(e) => return ListenerExit::Error(format!("创建蓝牙 Socket 失败: {e}")),
            };

            let bind_addr = SOCKADDR_BTH {
                addressFamily: AF_BTH,
                btAddr: 0,
                serviceClassId: GUID::zeroed(),
                port: BT_PORT_ANY,
            };

            if bind(
                server_sock,
                &bind_addr as *const SOCKADDR_BTH as *const SOCKADDR,
                size_of::<SOCKADDR_BTH>() as i32,
            ) != 0
            {
                let _ = closesocket(server_sock);
                return ListenerExit::Error(
                    "绑定本地蓝牙适配器失败（请确认电脑蓝牙已开启）".to_string(),
                );
            }

            let mut local_addr: SOCKADDR_BTH = zeroed();
            let mut addr_len = size_of::<SOCKADDR_BTH>() as i32;
            if getsockname(
                server_sock,
                &mut local_addr as *mut SOCKADDR_BTH as *mut SOCKADDR,
                &mut addr_len,
            ) != 0
            {
                let _ = closesocket(server_sock);
                return ListenerExit::Error("读取已分配 RFCOMM 通道失败".to_string());
            }

            if listen(server_sock, 4) != 0 {
                let _ = closesocket(server_sock);
                return ListenerExit::Error("蓝牙 listen 失败".to_string());
            }

            // 注册 SDP 服务记录，使 Android 可通过专属 UUID 直接连接
            let mut service_uuid = GUID::from_u128(SERVICE_UUID_U128);
            let mut service_name: Vec<u16> = "DeskStatusBar\0".encode_utf16().collect();
            let mut service_comment: Vec<u16> = "Desk Status Bar Bluetooth Channel\0"
                .encode_utf16()
                .collect();

            let mut csaddr = CSADDR_INFO {
                LocalAddr: SOCKET_ADDRESS {
                    lpSockaddr: &mut local_addr as *mut SOCKADDR_BTH as *mut SOCKADDR,
                    iSockaddrLength: size_of::<SOCKADDR_BTH>() as i32,
                },
                RemoteAddr: SOCKET_ADDRESS {
                    lpSockaddr: std::ptr::null_mut(),
                    iSockaddrLength: 0,
                },
                iSocketType: SOCK_STREAM.0,
                iProtocol: BTHPROTO_RFCOMM as i32,
            };

            let query_set = WSAQUERYSETW {
                dwSize: size_of::<WSAQUERYSETW>() as u32,
                lpszServiceInstanceName: PWSTR(service_name.as_mut_ptr()),
                lpServiceClassId: &mut service_uuid,
                lpszComment: PWSTR(service_comment.as_mut_ptr()),
                dwNameSpace: NS_BTH,
                dwNumberOfCsAddrs: 1,
                lpcsaBuffer: &mut csaddr,
                ..zeroed()
            };

            if WSASetServiceW(&query_set, RNRSERVICE_REGISTER, 0) != 0 {
                let _ = closesocket(server_sock);
                return ListenerExit::Error("注册蓝牙 SDP 服务记录失败".to_string());
            }

            let channel = { local_addr.port };
            state.set_bt_ready(true);
            if !silent_ready_log {
                println!("[bt] 经典蓝牙 RFCOMM 服务端已就绪（通道 {channel}），等待已配对手机直连");
            }

            let last_reset_epoch = state.bt_reset_epoch();
            let mut last_wall = SystemTime::now();
            let mut last_mono = Instant::now();
            let mut idle_since = Instant::now();

            let exit = loop {
                let mut readfds = FD_SET {
                    fd_count: 1,
                    ..Default::default()
                };
                readfds.fd_array[0] = server_sock;
                let tv = TIMEVAL {
                    tv_sec: SELECT_TIMEOUT_SECS,
                    tv_usec: 0,
                };

                let ready = select(0, Some(&mut readfds), None, None, Some(&tv));
                if ready < 0 {
                    break ListenerExit::Error("蓝牙 select 监听异常中断".to_string());
                }

                if ready > 0 {
                    match accept(server_sock, None, None) {
                        Ok(client_sock) => {
                            idle_since = Instant::now();
                            let raw_handle = client_sock.0;
                            let st = state.clone();
                            let handle = rt.clone();
                            if std::thread::Builder::new()
                                .name("bt-rfcomm-client".to_string())
                                .spawn(move || {
                                    handle_client_session(SOCKET(raw_handle), st, handle);
                                })
                                .is_err()
                            {
                                let _ = closesocket(client_sock);
                            }
                        }
                        Err(err) => {
                            break ListenerExit::Error(format!("蓝牙 accept 异常中断: {err}"));
                        }
                    }
                    continue;
                }

                // 1. 收到外部重建信号（睡眠唤醒、USB/蓝牙驱动重置、解锁或手动重连）
                if state.bt_reset_epoch() != last_reset_epoch {
                    break ListenerExit::Rebuild {
                        reason: "系统唤醒或蓝牙重置事件",
                        silent: false,
                    };
                }

                // 2. 墙钟与单调时钟跳变检测（兜底 Windows 现代待机唤醒）
                let wall_now = SystemTime::now();
                let mono_now = Instant::now();
                let mono_elapsed = mono_now.saturating_duration_since(last_mono);
                let sleep_detected = match wall_now.duration_since(last_wall) {
                    Ok(wall_elapsed) => {
                        wall_elapsed.saturating_sub(mono_elapsed) > SLEEP_JUMP_THRESHOLD
                            || mono_elapsed.saturating_sub(wall_elapsed) > SLEEP_JUMP_THRESHOLD
                    }
                    Err(_) => true,
                };
                last_wall = wall_now;
                last_mono = mono_now;
                if sleep_detected {
                    break ListenerExit::Rebuild {
                        reason: "检测到系统睡眠恢复",
                        silent: false,
                    };
                }

                // 3. 无人连接空闲兜底刷新：防止驱动毫秒级重置清空 SDP 却未触发系统通知
                if state.bt_client_count() > 0 {
                    idle_since = mono_now;
                } else if mono_now.saturating_duration_since(idle_since) >= IDLE_SDP_REFRESH {
                    break ListenerExit::Rebuild {
                        reason: "无连接定时刷新 SDP",
                        silent: true,
                    };
                }
            };

            let _ = WSASetServiceW(&query_set, RNRSERVICE_DELETE, 0);
            let _ = closesocket(server_sock);
            exit
        }
    }

    /// 蓝牙在线会话计数守卫：确保任何异常退出路径均归还 bt_clients 计数
    struct BtClientGuard<'a>(&'a AppState);

    impl Drop for BtClientGuard<'_> {
        fn drop(&mut self) {
            let left = self.0.dec_bt_clients();
            println!("[bt] 手机副屏蓝牙已断开（当前蓝牙在线: {left}）");
        }
    }

    /// 单个蓝牙副屏会话：单写线程保证帧顺序与完整，独立读线程响应 sync 并感知断连
    fn handle_client_session(sock: SOCKET, state: Arc<AppState>, rt: Handle) {
        let count = state.inc_bt_clients();
        let _client_guard = BtClientGuard(&state);
        println!("[bt] 手机副屏已通过蓝牙连接（当前蓝牙在线: {count}）");

        unsafe {
            // 设置发送超时 6 秒，防止蓝牙突然远离或关闭时写入无限阻塞
            let send_timeout_ms: u32 = 6000;
            let _ = setsockopt(
                sock,
                SOL_SOCKET,
                SO_SNDTIMEO,
                Some(&send_timeout_ms.to_ne_bytes()),
            );
        }

        let alive = Arc::new(AtomicBool::new(true));
        // 限制慢连接积压，重复同步请求只需要保留一次。
        let (out_tx, mut out_rx) = tokio_mpsc::channel::<String>(8);
        let (sync_tx, mut sync_rx) = tokio_mpsc::channel::<()>(1);

        // 1. 启动独立阻塞读线程：处理手机发来的 "sync\n" 并在对端断连时立刻关闭会话
        let read_alive = alive.clone();
        let read_raw = sock.0;
        let read_out_tx = out_tx.clone();
        let read_thread = std::thread::Builder::new()
            .name("bt-rfcomm-reader".to_string())
            .spawn(move || {
                let mut buf = [0u8; 512];
                let mut line_acc = String::new();
                while read_alive.load(Ordering::Acquire) {
                    let n = unsafe { recv(SOCKET(read_raw), &mut buf, SEND_RECV_FLAGS(0)) };
                    if n <= 0 {
                        break;
                    }
                    if let Ok(chunk) = std::str::from_utf8(&buf[..n as usize]) {
                        line_acc.push_str(chunk);
                        while let Some(pos) = line_acc.find('\n') {
                            let cmd = line_acc[..pos].trim().to_string();
                            line_acc.drain(..=pos);
                            if cmd == "sync" {
                                let _ = sync_tx.try_send(());
                            }
                        }
                        if line_acc.len() > 2048 {
                            line_acc.clear();
                        }
                    }
                }
                read_alive.store(false, Ordering::Release);
                let _ = read_out_tx.try_send(String::new());
            })
            .ok();
        if read_thread.is_none() {
            unsafe {
                let _ = closesocket(sock);
            }
            return;
        }

        // 2. 启动异步事件汇流任务：首包推送 init_state，随后转发广播增量、响应 sync 与 25s 心跳
        let pump_alive = alive.clone();
        let pump_state = state.clone();
        let pump_out_tx = out_tx;
        let pump_task = rt.spawn(async move {
            let mut rx = pump_state.tx.subscribe();
            let init_payload = pump_state.build_bt_init_payload().await;
            if pump_out_tx.send(init_payload).await.is_err() {
                return;
            }

            let mut keepalive = tokio::time::interval(Duration::from_secs(25));
            keepalive.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
            keepalive.tick().await;

            while pump_alive.load(Ordering::Acquire) {
                tokio::select! {
                    broadcast_res = rx.recv() => {
                        match broadcast_res {
                            Ok(payload) => {
                                // 若是全量刷新快照，改用含自定义图标内联的蓝牙版本
                                let final_payload = if payload.starts_with(r#"{"type":"init_state""#) {
                                    pump_state.build_bt_init_payload().await
                                } else {
                                    payload
                                };
                                if pump_out_tx.send(final_payload).await.is_err() {
                                    break;
                                }
                            }
                            Err(tokio::sync::broadcast::error::RecvError::Lagged(_)) => {
                                rx = pump_state.tx.subscribe();
                                let snapshot = pump_state.build_bt_init_payload().await;
                                if pump_out_tx.send(snapshot).await.is_err() {
                                    break;
                                }
                            }
                            Err(tokio::sync::broadcast::error::RecvError::Closed) => break,
                        }
                    }
                    Some(()) = sync_rx.recv() => {
                        let snapshot = pump_state.build_bt_init_payload().await;
                        if pump_out_tx.send(snapshot).await.is_err() {
                            break;
                        }
                    }
                    _ = keepalive.tick() => {
                        if pump_out_tx.send("{\"type\":\"ping\"}".to_string()).await.is_err() {
                            break;
                        }
                    }
                }
            }
        });

        // 3. 当前线程作为唯一写线程：按 NDJSON 行发送，写失败立刻断开清理
        while alive.load(Ordering::Acquire) {
            match out_rx.blocking_recv() {
                Some(msg) => {
                    if msg.is_empty() {
                        break;
                    }
                    let mut bytes = msg.into_bytes();
                    bytes.push(b'\n');
                    if !send_all(sock, &bytes) {
                        break;
                    }
                }
                None => break,
            }
        }

        alive.store(false, Ordering::Release);
        pump_task.abort();
        unsafe {
            let _ = shutdown(sock, SD_BOTH);
            let _ = closesocket(sock);
        }
        if let Some(handle) = read_thread {
            let _ = handle.join();
        }
    }

    fn send_all(sock: SOCKET, data: &[u8]) -> bool {
        let mut offset = 0usize;
        while offset < data.len() {
            let sent = unsafe { send(sock, &data[offset..], SEND_RECV_FLAGS(0)) };
            if sent <= 0 {
                return false;
            }
            offset += sent as usize;
        }
        true
    }
}
