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
