use crate::bridges::adb_bridge::AdbBridge;
use crate::config::{
    is_valid_theme, save_config, AppConfig, AppRule, PomodoroConfig, DEFAULT_THEME,
};
use crate::pomodoro::{handle_phase_completed, PomodoroManager, PomodoroState};
use serde::Serialize;
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::atomic::{AtomicBool, AtomicU64, AtomicUsize, Ordering};
use std::sync::Arc;
use std::time::Instant;
use tokio::sync::{broadcast, Notify, RwLock};

/// 下发给副屏展示页的精简应用视图（严格对应协议 4.1 节）
#[derive(Debug, Clone, Serialize)]
pub struct DisplayApp {
    pub id: String,
    pub name: String,
    pub icon_url: String,
    pub color: String,
    pub unread: bool,
}

/// 当前播放与单行歌词状态
#[derive(Debug, Clone, Default, Serialize)]
pub struct LyricState {
    pub playing: bool,
    /// 当前是否处于纯音乐（无同步歌词）或长前奏无词态，用于展示极简曲名铭牌
    pub instrumental: bool,
    pub line: String,
    /// 同文副歌仍按起始时间区分为独立的句子。
    pub line_start_ms: u64,
    pub title: String,
    pub artist: String,
    /// 当前句距离下一句切换的剩余播放时长（毫秒），供副屏长歌词按歌曲时间同步缓移
    pub duration_ms: u64,
    /// 当前句总时长（毫秒），供副屏按句内真实比例起扫与滚屏
    pub line_total_ms: u64,
    /// 当前句已播放时长（毫秒），用于拖动进度条或断线重连时精准对齐句中进度
    pub line_elapsed_ms: u64,
    /// 当前整首歌曲的实时播放位置（毫秒），供副屏极细曲目进度丝同步
    pub track_pos_ms: u64,
    /// 当前整首歌曲的总时长（毫秒，0 表示来源未提供总时长）
    pub track_duration_ms: u64,
    /// 同步序号（拖动进度条或强制校准时递增，避免同句内跳转被去重吞掉）
    pub sync_seq: u64,
}

impl LyricState {
    fn same_synced_state(&self, other: &Self) -> bool {
        self.playing == other.playing
            && self.instrumental == other.instrumental
            && self.line == other.line
            && self.line_start_ms == other.line_start_ms
            && self.track_duration_ms == other.track_duration_ms
            && self.title == other.title
            && self.artist == other.artist
            && self.sync_seq == other.sync_seq
    }
}

/// 内部歌词状态容器：附带写入时间戳，供断线重连与亮屏同步时动态推算实时句内进度
#[derive(Default)]
struct StoredLyrics {
    state: LyricState,
    updated_at: Option<Instant>,
}

impl StoredLyrics {
    fn live_snapshot(&self) -> LyricState {
        let mut snap = self.state.clone();
        if snap.playing {
            if let Some(at) = self.updated_at {
                let delta_ms = at.elapsed().as_millis() as u64;
                if !snap.line.is_empty() {
                    snap.duration_ms = snap.duration_ms.saturating_sub(delta_ms);
                    let total = if snap.line_total_ms > 0 {
                        snap.line_total_ms
                    } else {
                        snap.line_elapsed_ms.saturating_add(self.state.duration_ms)
                    };
                    snap.line_elapsed_ms = snap.line_elapsed_ms.saturating_add(delta_ms).min(total);
                }
                if snap.track_duration_ms > 0 {
                    snap.track_pos_ms = snap
                        .track_pos_ms
                        .saturating_add(delta_ms)
                        .min(snap.track_duration_ms);
                }
            }
        }
        snap
    }
}

/// WebSocket 广播协议消息（严格对应协议 4.1 节与番茄钟三端契约）
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum WsMessage {
    InitState {
        awake: bool,
        theme: String,
        apps: Vec<DisplayApp>,
        lyrics: LyricState,
        pomodoro: PomodoroState,
    },
    ThemeUpdate {
        theme: String,
    },
    PomodoroUpdate {
        pomodoro: PomodoroState,
    },
    AppBadge {
        app_id: String,
        unread: bool,
        trigger_island: bool,
    },
    LyricUpdate {
        playing: bool,
        instrumental: bool,
        line: String,
        line_start_ms: u64,
        title: String,
        artist: String,
        duration_ms: u64,
        line_total_ms: u64,
        line_elapsed_ms: u64,
        track_pos_ms: u64,
        track_duration_ms: u64,
        sync_seq: u64,
    },
    /// 电脑锁屏/解锁电源联动事件（供蓝牙等免 ADB 副屏渐暗纯黑休眠与瞬时唤醒）
    ScreenPower {
        awake: bool,
    },
}

/// 配置提交广播粒度（按需轻量推送，避免破坏既有通知状态）
#[derive(Clone, Copy)]
enum CommitKind {
    Full,
    ThemeOnly,
    PomodoroConfig,
}

/// 番茄钟配置更新错误分类（便于区分 400 参数校验与 409 只读态）
#[derive(Debug, Clone)]
pub enum PomodoroConfigError {
    Invalid(String),
    ReadOnly(String),
    SaveFailed(String),
}

/// 全局共享运行状态（纯内存、事件驱动广播）
pub struct AppState {
    pub config: RwLock<AppConfig>,
    pub config_error: Option<String>,
    awake: AtomicBool,
    pub power_commands: tokio::sync::Mutex<()>,
    pub data_dir: PathBuf,
    pub unread_map: RwLock<HashMap<String, bool>>,
    lyrics: RwLock<StoredLyrics>,
    pub pomodoro: PomodoroManager,
    pub adb: Arc<AdbBridge>,
    pub tx: broadcast::Sender<String>,
    pub ws_clients: AtomicUsize,
    pub usb_clients: AtomicUsize,
    pub connections: tokio::sync::watch::Sender<()>,
    pub bt_clients: AtomicUsize,
    pub bt_ready: AtomicBool,
    pub bt_reset_epoch: AtomicU64,
    pub shutdown: Notify,
}

impl AppState {
    pub fn new(config: AppConfig, data_dir: PathBuf, adb: Arc<AdbBridge>) -> Self {
        let mut unread = HashMap::new();
        for app in &config.apps {
            unread.insert(app.id.clone(), false);
        }
        let pomodoro = PomodoroManager::new(config.pomodoro.clone(), data_dir.clone());
        let (tx, _) = broadcast::channel(64);
        Self {
            config: RwLock::new(config),
            config_error: None,
            awake: AtomicBool::new(true),
            power_commands: tokio::sync::Mutex::new(()),
            data_dir,
            unread_map: RwLock::new(unread),
            lyrics: RwLock::new(StoredLyrics::default()),
            pomodoro,
            adb,
            tx,
            ws_clients: AtomicUsize::new(0),
            usb_clients: AtomicUsize::new(0),
            connections: tokio::sync::watch::channel(()).0,
            bt_clients: AtomicUsize::new(0),
            bt_ready: AtomicBool::new(false),
            bt_reset_epoch: AtomicU64::new(0),
            shutdown: Notify::new(),
        }
    }

    /// 读取经当前时刻精准校准后的番茄钟实时快照
    pub fn pomodoro_snapshot(&self) -> PomodoroState {
        self.pomodoro.snapshot()
    }

    /// 广播番茄钟状态更新
    pub fn broadcast_pomodoro_update(&self, pomodoro: PomodoroState) {
        self.broadcast(&WsMessage::PomodoroUpdate { pomodoro });
    }

    /// 执行番茄钟状态机操作并广播结果
    pub async fn pomodoro_action(
        self: &Arc<Self>,
        action: &str,
        label: Option<&str>,
    ) -> Result<PomodoroState, String> {
        let outcome = self.pomodoro.apply_action(action, label)?;
        if let Some(completion) = outcome.completion {
            let state = completion.state.clone();
            handle_phase_completed(self, completion).await;
            return Ok(state);
        }
        if outcome.should_broadcast {
            self.broadcast_pomodoro_update(outcome.state.clone());
        }
        Ok(outcome.state)
    }

    /// 校验并持久化番茄钟配置，不破坏既有通知状态
    pub async fn update_pomodoro_config(
        self: &Arc<Self>,
        cfg: PomodoroConfig,
    ) -> Result<PomodoroState, PomodoroConfigError> {
        cfg.validate().map_err(PomodoroConfigError::Invalid)?;
        if let Some(err) = &self.config_error {
            return Err(PomodoroConfigError::ReadOnly(format!(
                "配置只读，请修复后重启。{err}"
            )));
        }
        let next_cfg = cfg.clone();
        self.commit_config(CommitKind::PomodoroConfig, move |app_cfg| {
            app_cfg.pomodoro = next_cfg;
            Ok(())
        })
        .await
        .map_err(PomodoroConfigError::SaveFailed)?;
        Ok(self.pomodoro.snapshot())
    }

    /// 读取经当前时刻动态校准后的歌词快照（确保重连与亮屏瞬间进度对齐）
    pub async fn live_lyrics(&self) -> LyricState {
        self.lyrics.read().await.live_snapshot()
    }

    /// 构建启用的副屏应用状态列表
    fn display_apps(cfg: &AppConfig, unread: &HashMap<String, bool>) -> Vec<DisplayApp> {
        cfg.apps
            .iter()
            .filter(|a| a.enabled)
            .map(|a| DisplayApp {
                id: a.id.clone(),
                name: a.name.clone(),
                icon_url: a.icon_url.clone(),
                color: a.color.clone(),
                unread: *unread.get(&a.id).unwrap_or(&false),
            })
            .collect()
    }

    /// 读取当前激活的副屏艺术主题（非法值自动回退默认灵动岛）
    pub async fn current_theme(&self) -> String {
        let cfg = self.config.read().await;
        if is_valid_theme(&cfg.theme) {
            cfg.theme.clone()
        } else {
            DEFAULT_THEME.to_string()
        }
    }

    /// 在阻塞线程串行提交。客户端中途断开也不会打断落盘、内存更新和广播。
    async fn commit_config(
        self: &Arc<Self>,
        kind: CommitKind,
        edit: impl FnOnce(&mut AppConfig) -> Result<(), String> + Send + 'static,
    ) -> Result<(), String> {
        if let Some(err) = &self.config_error {
            return Err(format!("配置只读，请修复后重启。{err}"));
        }
        let state = self.clone();
        tokio::task::spawn_blocking(move || {
            let mut current = state.config.blocking_write();
            let mut next = current.clone();
            edit(&mut next)?;
            // 仅切换主题且目标主题未变化时，跳过重写磁盘以免覆盖 .bak 备份，并广播轻量主题事件
            if matches!(kind, CommitKind::ThemeOnly) && current.theme == next.theme {
                state.broadcast(&WsMessage::ThemeUpdate {
                    theme: current.theme.clone(),
                });
                return Ok(());
            }
            // 仅保存番茄钟配置且参数未变化时，同样跳过重写磁盘以免覆盖 .bak 备份，并广播当前快照
            if matches!(kind, CommitKind::PomodoroConfig) && current.pomodoro == next.pomodoro {
                let pomo = state.pomodoro.update_config(current.pomodoro.clone());
                state.broadcast(&WsMessage::PomodoroUpdate { pomodoro: pomo });
                return Ok(());
            }
            save_config(&state.data_dir, &next)?;
            *current = next;
            let msg = match kind {
                CommitKind::ThemeOnly => WsMessage::ThemeUpdate {
                    theme: current.theme.clone(),
                },
                CommitKind::PomodoroConfig => {
                    let pomo = state.pomodoro.update_config(current.pomodoro.clone());
                    WsMessage::PomodoroUpdate { pomodoro: pomo }
                }
                CommitKind::Full => {
                    let mut unread = state.unread_map.blocking_write();
                    unread.retain(|id, _| current.apps.iter().any(|r| r.enabled && r.id == *id));
                    state.snapshot(
                        &current,
                        &unread,
                        state.lyrics.blocking_read().live_snapshot(),
                    )
                }
            };
            state.broadcast(&msg);
            Ok(())
        })
        .await
        .map_err(|e| format!("提交配置失败: {e}"))?
    }

    pub async fn set_theme(self: &Arc<Self>, raw: &str) -> Result<String, String> {
        let normalized = raw.trim().to_ascii_lowercase();
        if !is_valid_theme(&normalized) {
            return Err(format!("未知的副屏主题 ID: {raw}"));
        }
        let theme = normalized.clone();
        self.commit_config(CommitKind::ThemeOnly, move |cfg| {
            cfg.theme = theme;
            Ok(())
        })
        .await?;
        Ok(normalized)
    }

    fn snapshot(
        &self,
        cfg: &AppConfig,
        unread: &HashMap<String, bool>,
        lyrics: LyricState,
    ) -> WsMessage {
        WsMessage::InitState {
            awake: self.is_awake(),
            theme: if is_valid_theme(&cfg.theme) {
                cfg.theme.clone()
            } else {
                DEFAULT_THEME.to_string()
            },
            apps: Self::display_apps(cfg, unread),
            lyrics,
            pomodoro: self.pomodoro.snapshot(),
        }
    }

    fn broadcast(&self, msg: &WsMessage) {
        if let Ok(payload) = serde_json::to_string(msg) {
            let _ = self.tx.send(payload);
        }
    }

    async fn init_state(&self) -> WsMessage {
        let cfg = self.config.read().await;
        let unread = self.unread_map.read().await;
        self.snapshot(&cfg, &unread, self.live_lyrics().await)
    }

    pub async fn build_init_payload(&self) -> String {
        serde_json::to_string(&self.init_state().await).unwrap_or_default()
    }

    /// 手机的离线网页无法直接访问电脑上的自定义图标。
    pub async fn build_bt_init_payload(&self) -> String {
        let mut msg = self.init_state().await;
        if let WsMessage::InitState { apps, .. } = &mut msg {
            for app in apps {
                if let Some(icon) = self.try_inline_custom_icon(&app.icon_url).await {
                    app.icon_url = icon;
                }
            }
        }
        serde_json::to_string(&msg).unwrap_or_default()
    }

    async fn try_inline_custom_icon(&self, icon_url: &str) -> Option<String> {
        let file = icon_url.strip_prefix("/icons/")?;
        if !crate::is_icon_file(file) {
            return None;
        }
        let path = self.data_dir.join("icons").join(file);
        let bytes = tokio::fs::read(&path).await.ok()?;
        if bytes.is_empty() || bytes.len() > 256 * 1024 {
            return None;
        }
        let mime = if file.to_ascii_lowercase().ends_with(".svg") {
            "image/svg+xml"
        } else {
            "image/png"
        };
        Some(format!("data:{mime};base64,{}", encode_base64(&bytes)))
    }

    pub fn is_awake(&self) -> bool {
        self.awake.load(Ordering::Acquire)
    }

    pub fn broadcast_screen_power(&self, awake: bool) {
        self.awake.store(awake, Ordering::Release);
        self.broadcast(&WsMessage::ScreenPower { awake });
    }

    /// 查询所有已配置规则及其当前未读状态
    pub async fn list_rules_with_state(&self) -> Vec<(AppRule, bool)> {
        let cfg = self.config.read().await;
        let unread = self.unread_map.read().await;
        cfg.apps
            .iter()
            .map(|rule| (rule.clone(), *unread.get(&rule.id).unwrap_or(&false)))
            .collect()
    }

    pub async fn set_webhook_badge(
        &self,
        app_id: &str,
        unread: bool,
        alert: bool,
    ) -> Result<(), String> {
        self.update_badge(app_id, unread, alert, true).await
    }

    pub async fn set_app_badge(
        &self,
        app_id: &str,
        unread: bool,
        alert: bool,
    ) -> Result<(), String> {
        self.update_badge(app_id, unread, alert, false).await
    }

    async fn update_badge(
        &self,
        app_id: &str,
        unread: bool,
        trigger_island: bool,
        webhook: bool,
    ) -> Result<(), String> {
        let cfg = self.config.read().await;
        let rule = cfg
            .apps
            .iter()
            .find(|a| a.id == app_id && a.enabled)
            .ok_or_else(|| format!("未找到已启用的应用 ID: {app_id}"))?;
        if webhook && !rule.channels.webhook {
            return Err(format!("{} 未启用 Webhook", rule.name));
        }
        let mut map = self.unread_map.write().await;
        map.insert(app_id.to_string(), unread);

        let msg = WsMessage::AppBadge {
            app_id: app_id.to_string(),
            unread,
            trigger_island,
        };
        self.broadcast(&msg);
        Ok(())
    }

    /// 仅当目标应用当前确为未读时才熄灭并广播（避免切窗口时产生冗余 WS 推送）
    pub async fn clear_app_badge_if_unread(&self, app_id: &str) -> bool {
        let mut map = self.unread_map.write().await;
        match map.get_mut(app_id) {
            Some(flag) if *flag => *flag = false,
            _ => return false,
        }

        let msg = WsMessage::AppBadge {
            app_id: app_id.to_string(),
            unread: false,
            trigger_island: false,
        };
        self.broadcast(&msg);
        true
    }

    /// 获取当前所有处于未读状态的应用规则快照
    pub async fn unread_rules(&self) -> Vec<AppRule> {
        let cfg = self.config.read().await;
        let unread = self.unread_map.read().await;
        cfg.apps
            .iter()
            .filter(|a| a.enabled && *unread.get(&a.id).unwrap_or(&false))
            .cloned()
            .collect()
    }

    /// 更新当前歌词状态（切句、启停或进度条跳转时推送，避免无关重入打断动画）
    pub async fn update_lyrics(&self, next: LyricState) {
        let mut cur = self.lyrics.write().await;
        if cur.state.same_synced_state(&next) {
            return;
        }
        cur.state = next.clone();
        cur.updated_at = if next.playing {
            Some(Instant::now())
        } else {
            None
        };
        let msg = WsMessage::LyricUpdate {
            playing: next.playing,
            instrumental: next.instrumental,
            line: next.line,
            line_start_ms: next.line_start_ms,
            title: next.title,
            artist: next.artist,
            duration_ms: next.duration_ms,
            line_total_ms: next.line_total_ms,
            line_elapsed_ms: next.line_elapsed_ms,
            track_pos_ms: next.track_pos_ms,
            track_duration_ms: next.track_duration_ms,
            sync_seq: next.sync_seq,
        };
        self.broadcast(&msg);
    }

    pub async fn add_app(self: &Arc<Self>, mut rule: AppRule) -> Result<AppRule, String> {
        rule.id = normalize_app_id(&rule.id);
        if rule.id.is_empty() {
            return Err("应用 ID 不能为空（仅允许字母、数字、连字符和下划线）".to_string());
        }
        validate_rule(&rule)?;
        let new_rule = rule.clone();
        self.commit_config(CommitKind::Full, move |cfg| {
            if cfg.apps.iter().any(|a| a.id == new_rule.id) {
                return Err(format!("应用 ID '{}' 已存在", new_rule.id));
            }
            cfg.apps.push(new_rule);
            Ok(())
        })
        .await?;
        Ok(rule)
    }

    pub async fn update_app(
        self: &Arc<Self>,
        id: &str,
        mut updated: AppRule,
    ) -> Result<AppRule, String> {
        validate_rule(&updated)?;
        updated.id = id.to_string();
        let new_rule = updated.clone();
        self.commit_config(CommitKind::Full, move |cfg| {
            let slot = cfg
                .apps
                .iter_mut()
                .find(|a| a.id == new_rule.id)
                .ok_or_else(|| format!("未找到应用 ID: {}", new_rule.id))?;
            *slot = new_rule;
            Ok(())
        })
        .await?;
        Ok(updated)
    }

    pub async fn delete_app(self: &Arc<Self>, id: &str) -> Result<(), String> {
        let id = id.to_string();
        self.commit_config(CommitKind::Full, move |cfg| {
            let before = cfg.apps.len();
            cfg.apps.retain(|a| a.id != id);
            if cfg.apps.len() == before {
                return Err(format!("未找到应用 ID: {id}"));
            }
            Ok(())
        })
        .await
    }

    pub fn ws_client_count(&self) -> usize {
        self.ws_clients.load(Ordering::Relaxed)
    }

    pub fn inc_bt_clients(&self) -> usize {
        let count = self.bt_clients.fetch_add(1, Ordering::Relaxed) + 1;
        self.connections.send_replace(());
        count
    }

    pub fn dec_bt_clients(&self) -> usize {
        let count = self
            .bt_clients
            .fetch_sub(1, Ordering::Relaxed)
            .saturating_sub(1);
        self.connections.send_replace(());
        count
    }

    pub fn bt_client_count(&self) -> usize {
        self.bt_clients.load(Ordering::Relaxed)
    }

    pub fn set_bt_ready(&self, ready: bool) {
        if self.bt_ready.swap(ready, Ordering::Relaxed) != ready {
            self.connections.send_replace(());
        }
    }

    pub fn is_bt_ready(&self) -> bool {
        self.bt_ready.load(Ordering::Relaxed)
    }

    /// 递增蓝牙监听重建代际号，通知 RFCOMM 服务端重新绑定端口并刷新 SDP 服务记录
    pub fn trigger_bt_reset(&self) {
        self.bt_reset_epoch.fetch_add(1, Ordering::Relaxed);
    }

    pub fn bt_reset_epoch(&self) -> u64 {
        self.bt_reset_epoch.load(Ordering::Relaxed)
    }
}

/// 零依赖标准 Base64 编码（仅用于蓝牙通道内联用户自定义图标）
fn encode_base64(input: &[u8]) -> String {
    const TABLE: &[u8; 64] = b"ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/";
    let mut out = String::with_capacity(input.len().div_ceil(3) * 4);
    for chunk in input.chunks(3) {
        let b0 = chunk[0] as u32;
        let b1 = if chunk.len() > 1 { chunk[1] as u32 } else { 0 };
        let b2 = if chunk.len() > 2 { chunk[2] as u32 } else { 0 };
        let n = (b0 << 16) | (b1 << 8) | b2;
        out.push(TABLE[((n >> 18) & 63) as usize] as char);
        out.push(TABLE[((n >> 12) & 63) as usize] as char);
        out.push(if chunk.len() > 1 {
            TABLE[((n >> 6) & 63) as usize] as char
        } else {
            '='
        });
        out.push(if chunk.len() > 2 {
            TABLE[(n & 63) as usize] as char
        } else {
            '='
        });
    }
    out
}

fn validate_rule(rule: &AppRule) -> Result<(), String> {
    if !rule
        .icon_url
        .strip_prefix("/icons/")
        .is_some_and(crate::is_icon_file)
    {
        return Err("请选择本地图标或上传 PNG、SVG 文件，以便手机离线显示".into());
    }
    if rule.name.trim().is_empty() {
        return Err("显示名称不能为空".into());
    }
    if rule.enabled
        && rule
            .process_names
            .iter()
            .any(|name| crate::collectors::window_monitor::is_browser(name))
        && !rule.title_keywords.iter().any(|kw| !kw.trim().is_empty())
    {
        return Err("浏览器规则需要填写窗口标题关键词，避免误清除其他标签页的提醒".into());
    }
    Ok(())
}

/// 规范化应用 ID（小写字母、数字、连字符、下划线）
fn normalize_app_id(raw: &str) -> String {
    raw.trim()
        .to_ascii_lowercase()
        .chars()
        .map(|c| {
            if c.is_ascii_alphanumeric() || c == '-' || c == '_' {
                c
            } else {
                '-'
            }
        })
        .collect::<String>()
        .trim_matches('-')
        .to_string()
}
