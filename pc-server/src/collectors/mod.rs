pub mod qqmusic_lyrics;
pub mod session_state;
pub mod win_notify;
pub mod window_monitor;

use crate::state::AppState;
use std::sync::Arc;
use tokio::runtime::Handle;

/// 启动全部纯事件驱动采集器（任务栏闪烁、切回熄灭、锁屏联动、通知中心、QQ 音乐歌词）
pub fn start_all(state: Arc<AppState>, rt: Handle) {
    window_monitor::start(state.clone(), rt.clone());
    win_notify::start(state.clone(), rt.clone());
    qqmusic_lyrics::start(state, rt);
}

/// 每个运行时工作线程只初始化一次，在该线程退出时配对释放。
#[cfg(windows)]
pub fn init_worker_com() {
    use windows::Win32::System::Com::{CoInitializeEx, CoUninitialize, COINIT_MULTITHREADED};
    struct Apartment(bool);
    impl Drop for Apartment {
        fn drop(&mut self) {
            if self.0 {
                unsafe { CoUninitialize() };
            }
        }
    }
    thread_local! {
        static COM: Apartment = Apartment(unsafe { CoInitializeEx(None, COINIT_MULTITHREADED) }.is_ok());
    }
    COM.with(|_| {});
}

/// 订阅作用域退出、任务取消或下一项订阅失败时，自动撤销已成功的事件订阅。
#[cfg(windows)]
struct Subscription<F: Fn()>(F);

#[cfg(windows)]
impl<F: Fn()> Drop for Subscription<F> {
    fn drop(&mut self) {
        (self.0)();
    }
}

/// 将 UTF-8 字符串编码为以 NUL 结尾的 UTF-16 缓冲区（供 Win32 API 复用）
#[cfg(windows)]
pub(crate) fn to_wide_null(s: &str) -> Vec<u16> {
    s.encode_utf16().chain(std::iter::once(0)).collect()
}

/// 通过进程 ID 查询其可执行文件完整路径（复用最小权限句柄）
#[cfg(windows)]
pub(crate) fn query_process_exe_path(pid: u32) -> Option<String> {
    use windows::core::PWSTR;
    use windows::Win32::Foundation::CloseHandle;
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };

    unsafe {
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        let mut buf = [0u16; 1024];
        let mut len = buf.len() as u32;
        let ok = QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_FORMAT(0),
            PWSTR(buf.as_mut_ptr()),
            &mut len,
        )
        .is_ok();
        let _ = CloseHandle(handle);

        if ok && len > 0 {
            Some(String::from_utf16_lossy(&buf[..len as usize]))
        } else {
            None
        }
    }
}
