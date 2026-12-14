use crate::bridges::adb_bridge::AdbBridge;
use crate::config::{save_config, AppConfig, AppRule};
use serde::Serialize;
use std::collections::HashMap;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};
use std::sync::Arc;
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
    pub line: String,
    pub title: String,
    pub artist: String,
    /// 当前句距离下一句切换的剩余播放时长（毫秒），供副屏长歌词按歌曲时间同步缓移
    pub duration_ms: u64,
}

impl LyricState {
    fn same_visible_content(&self, other: &Self) -> bool {
        self.playing == other.playing
            && self.line == other.line
            && self.title == other.title
            && self.artist == other.artist
    }
}

/// WebSocket 广播协议消息（严格对应协议 4.1 节）
#[derive(Debug, Clone, Serialize)]
#[serde(tag = "type", rename_all = "snake_case")]
pub enum WsMessage {
    InitState {
        apps: Vec<DisplayApp>,
        lyrics: LyricState,
    },
    AppBadge {
        app_id: String,
        unread: bool,
        trigger_island: bool,
    },
    LyricUpdate {
        playing: bool,
        line: String,
        title: String,
        artist: String,
        duration_ms: u64,
    },
}

/// 全局共享运行状态（纯内存、事件驱动广播）
pub struct AppState {
    pub config: RwLock<AppConfig>,
    pub data_dir: PathBuf,
    pub unread_map: RwLock<HashMap<String, bool>>,
    pub lyrics: RwLock<LyricState>,
    pub adb: Arc<AdbBridge>,
    pub tx: broadcast::Sender<String>,
    pub ws_clients: AtomicUsize,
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
            lyrics: RwLock::new(LyricState::default()),
            adb,
            tx,
            ws_clients: AtomicUsize::new(0),
            shutdown: Notify::new(),
        }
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

    /// 构建全量初始化快照 JSON（新 WebSocket 客户端连入时立即下发）
    pub async fn build_init_payload(&self) -> String {
        let msg = WsMessage::InitState {
            apps: self.display_apps().await,
            lyrics: self.lyrics.read().await.clone(),
        };
        serde_json::to_string(&msg).unwrap_or_else(|_| "{}".to_string())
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

    /// 更新当前歌词状态（仅在播放态或歌词句变化时推送，避免进度微调重启动画）
    pub async fn update_lyrics(&self, next: LyricState) {
        {
            let mut cur = self.lyrics.write().await;
            if cur.same_visible_content(&next) {
                return;
            }
            *cur = next.clone();
        }
        let msg = WsMessage::LyricUpdate {
            playing: next.playing,
            line: next.line,
            title: next.title,
            artist: next.artist,
            duration_ms: next.duration_ms,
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
