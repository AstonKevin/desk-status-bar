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

/// 响应电脑锁屏事件：通过 ADB 立即熄灭手机副屏省电
pub async fn on_session_lock(state: Arc<AppState>) {
    println!("[session] 检测到 Windows 锁屏，正在熄灭副屏…");
    if let Err(err) = state.adb.sleep_screen().await {
        eprintln!("[session] 发送熄屏指令失败: {err}");
    }
}

/// 响应电脑解锁事件：通过 ADB 点亮手机副屏（若断连则自动尝试重连一次）
pub async fn on_session_unlock(state: Arc<AppState>) {
    println!("[session] 检测到 Windows 解锁，正在点亮副屏…");
    if state.adb.wake_screen().await.is_ok() {
        return;
    }

    // 电脑休眠恢复后 USB 转发可能失效，尝试重建 adb reverse 后再次唤醒
    let status = state.adb.connect_and_reverse().await;
    if status.connected {
        if let Err(err) = state.adb.wake_screen().await {
            eprintln!("[session] 重连后发送亮屏指令失败: {err}");
        }
    } else if let Some(err) = status.last_error {
        eprintln!("[session] 解锁重连 ADB 未就绪: {err}");
    }
}
