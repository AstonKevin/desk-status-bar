use crate::bridges::adb_bridge::AdbBridge;
use crate::config::{is_valid_theme, save_config, AppConfig, AppRule, DEFAULT_THEME};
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

/// WebSocket 广播协议消息（严格对应协议 4.1 节）
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum WsMessage {
    InitState {
        theme: String,
        apps: Vec<DisplayApp>,
        lyrics: LyricState,
    },
    ThemeUpdate {
        theme: String,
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

/// 全局共享运行状态（纯内存、事件驱动广播）
pub struct AppState {
    pub config: RwLock<AppConfig>,
    pub data_dir: PathBuf,
    pub unread_map: RwLock<HashMap<String, bool>>,
    lyrics: RwLock<StoredLyrics>,
    pub adb: Arc<AdbBridge>,
    pub tx: broadcast::Sender<String>,
    pub ws_clients: AtomicUsize,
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
        let (tx, _) = broadcast::channel(64);
        Self {
            config: RwLock::new(config),
            data_dir,
            unread_map: RwLock::new(unread),
            lyrics: RwLock::new(StoredLyrics::default()),
            adb,
            tx,
            ws_clients: AtomicUsize::new(0),
            bt_clients: AtomicUsize::new(0),
            bt_ready: AtomicBool::new(false),
            bt_reset_epoch: AtomicU64::new(0),
            shutdown: Notify::new(),
        }
    }

    /// 读取经当前时刻动态校准后的歌词快照（确保重连与亮屏瞬间进度对齐）
    pub async fn live_lyrics(&self) -> LyricState {
        self.lyrics.read().await.live_snapshot()
    }

    /// 构建启用的副屏应用状态列表
    pub async fn display_apps(&self) -> Vec<DisplayApp> {
        let cfg = self.config.read().await;
        let unread = self.unread_map.read().await;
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

    /// 切换副屏艺术主题并原子落盘，随即向副屏推送轻量热切换事件
    pub async fn set_theme(&self, raw: &str) -> Result<String, String> {
        let normalized = raw.trim().to_ascii_lowercase();
        if !is_valid_theme(&normalized) {
            return Err(format!("未知的副屏主题 ID: {raw}"));
        }

        let snapshot = {
            let mut cfg = self.config.write().await;
            cfg.theme = normalized.clone();
            cfg.clone()
        };

        save_config(&self.data_dir, &snapshot)?;
        let msg = WsMessage::ThemeUpdate {
            theme: normalized.clone(),
        };
        if let Ok(payload) = serde_json::to_string(&msg) {
            let _ = self.tx.send(payload);
        }
        Ok(normalized)
    }

    /// 构建全量初始化快照 JSON（新 WebSocket 客户端连入时立即下发）
    pub async fn build_init_payload(&self) -> String {
        let msg = WsMessage::InitState {
            theme: self.current_theme().await,
            apps: self.display_apps().await,
            lyrics: self.live_lyrics().await,
        };
        serde_json::to_string(&msg).unwrap_or_else(|_| "{}".to_string())
    }

    /// 构建供蓝牙离线副屏使用的全量快照（将用户 data/icons 下自定义图标自动内联为 data URL）
    pub async fn build_bt_init_payload(&self) -> String {
        let mut apps = self.display_apps().await;
        for app in &mut apps {
            if let Some(inlined) = self.try_inline_custom_icon(&app.icon_url) {
                app.icon_url = inlined;
            }
        }
        let msg = WsMessage::InitState {
            theme: self.current_theme().await,
            apps,
            lyrics: self.live_lyrics().await,
        };
        serde_json::to_string(&msg).unwrap_or_else(|_| "{}".to_string())
    }

    fn try_inline_custom_icon(&self, icon_url: &str) -> Option<String> {
        let file = icon_url.strip_prefix("/icons/")?;
        if file.is_empty() || file.contains("..") || file.contains('/') || file.contains('\\') {
            return None;
        }
        let path = self.data_dir.join("icons").join(file);
        let bytes = std::fs::read(&path).ok()?;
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

    /// 广播电脑锁屏/解锁休眠状态
    pub fn broadcast_screen_power(&self, awake: bool) {
        let msg = WsMessage::ScreenPower { awake };
        if let Ok(payload) = serde_json::to_string(&msg) {
            let _ = self.tx.send(payload);
        }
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

    /// 更新指定应用的未读状态并广播 app_badge 事件
    pub async fn set_app_badge(
        &self,
        app_id: &str,
        unread: bool,
        trigger_island: bool,
    ) -> Result<(), String> {
        let exists = {
            let cfg = self.config.read().await;
            cfg.apps.iter().any(|a| a.id == app_id && a.enabled)
        };
        if !exists {
            return Err(format!("未找到已启用的应用 ID: {app_id}"));
        }

        {
            let mut map = self.unread_map.write().await;
            map.insert(app_id.to_string(), unread);
        }

        let msg = WsMessage::AppBadge {
            app_id: app_id.to_string(),
            unread,
            trigger_island,
        };
        if let Ok(payload) = serde_json::to_string(&msg) {
            let _ = self.tx.send(payload);
        }
        Ok(())
    }

    /// 仅当目标应用当前确为未读时才熄灭并广播（避免切窗口时产生冗余 WS 推送）
    pub async fn clear_app_badge_if_unread(&self, app_id: &str) -> bool {
        {
            let mut map = self.unread_map.write().await;
            match map.get_mut(app_id) {
                Some(flag) if *flag => *flag = false,
                _ => return false,
            }
        }

        let msg = WsMessage::AppBadge {
            app_id: app_id.to_string(),
            unread: false,
            trigger_island: false,
        };
        if let Ok(payload) = serde_json::to_string(&msg) {
            let _ = self.tx.send(payload);
        }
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
        {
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
        }
        let msg = WsMessage::LyricUpdate {
            playing: next.playing,
            instrumental: next.instrumental,
            line: next.line,
            title: next.title,
            artist: next.artist,
            duration_ms: next.duration_ms,
            line_total_ms: next.line_total_ms,
            line_elapsed_ms: next.line_elapsed_ms,
            track_pos_ms: next.track_pos_ms,
            track_duration_ms: next.track_duration_ms,
            sync_seq: next.sync_seq,
        };
        if let Ok(payload) = serde_json::to_string(&msg) {
            let _ = self.tx.send(payload);
        }
    }

    /// 广播最新全量状态快照（管理台修改规则后热生效，副屏零刷新同步）
    pub async fn broadcast_init_state(&self) {
        let payload = self.build_init_payload().await;
        let _ = self.tx.send(payload);
    }

    /// 新增监听软件并持久化到 config.json，随即广播热生效
    pub async fn add_app(&self, mut rule: AppRule) -> Result<AppRule, String> {
        rule.id = normalize_app_id(&rule.id);
        if rule.id.is_empty() {
            return Err("应用 ID 不能为空（仅允许字母、数字、连字符和下划线）".to_string());
        }
        if rule.name.trim().is_empty() {
            return Err("显示名称不能为空".to_string());
        }

        let snapshot = {
            let mut cfg = self.config.write().await;
            if cfg.apps.iter().any(|a| a.id == rule.id) {
                return Err(format!("应用 ID '{}' 已存在", rule.id));
            }
            cfg.apps.push(rule.clone());
            cfg.clone()
        };

        save_config(&self.data_dir, &snapshot)?;
        {
            let mut unread = self.unread_map.write().await;
            unread.entry(rule.id.clone()).or_insert(false);
        }
        self.broadcast_init_state().await;
        Ok(rule)
    }

    /// 更新指定应用规则并持久化，随即热生效
    pub async fn update_app(&self, id: &str, mut updated: AppRule) -> Result<AppRule, String> {
        if updated.name.trim().is_empty() {
            return Err("显示名称不能为空".to_string());
        }
        updated.id = id.to_string();

        let snapshot = {
            let mut cfg = self.config.write().await;
            let Some(slot) = cfg.apps.iter_mut().find(|a| a.id == id) else {
                return Err(format!("未找到应用 ID: {id}"));
            };
            *slot = updated.clone();
            cfg.clone()
        };

        save_config(&self.data_dir, &snapshot)?;
        if !updated.enabled {
            let mut unread = self.unread_map.write().await;
            unread.insert(id.to_string(), false);
        }
        self.broadcast_init_state().await;
        Ok(updated)
    }

    /// 删除指定应用规则并持久化，随即热生效
    pub async fn delete_app(&self, id: &str) -> Result<(), String> {
        let snapshot = {
            let mut cfg = self.config.write().await;
            let before = cfg.apps.len();
            cfg.apps.retain(|a| a.id != id);
            if cfg.apps.len() == before {
                return Err(format!("未找到应用 ID: {id}"));
            }
            cfg.clone()
        };

        save_config(&self.data_dir, &snapshot)?;
        {
            let mut unread = self.unread_map.write().await;
            unread.remove(id);
        }
        self.broadcast_init_state().await;
        Ok(())
    }

    pub fn inc_ws_clients(&self) -> usize {
        self.ws_clients.fetch_add(1, Ordering::Relaxed) + 1
    }

    pub fn dec_ws_clients(&self) -> usize {
        self.ws_clients.fetch_sub(1, Ordering::Relaxed).saturating_sub(1)
    }

    pub fn ws_client_count(&self) -> usize {
        self.ws_clients.load(Ordering::Relaxed)
    }

    pub fn inc_bt_clients(&self) -> usize {
        self.bt_clients.fetch_add(1, Ordering::Relaxed) + 1
    }

    pub fn dec_bt_clients(&self) -> usize {
        self.bt_clients
            .fetch_sub(1, Ordering::Relaxed)
            .saturating_sub(1)
    }

    pub fn bt_client_count(&self) -> usize {
        self.bt_clients.load(Ordering::Relaxed)
    }

    pub fn set_bt_ready(&self, ready: bool) {
        self.bt_ready.store(ready, Ordering::Relaxed);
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
