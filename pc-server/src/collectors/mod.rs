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
