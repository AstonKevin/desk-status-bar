use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

/// 默认监听端口（配合 adb reverse tcp:8765 tcp:8765）
pub const DEFAULT_PORT: u16 = 8765;

/// 默认副屏艺术主题 ID
pub const DEFAULT_THEME: &str = "island";

/// 合法副屏主题 ID 白名单（与 web-display/src/themes.js 保持一致）
pub const VALID_THEMES: &[&str] = &[
    "island", "lange", "nixie", "song", "leica", "deco", "solari", "opera", "mcintosh",
    "whale", "mesa", "tape", "orbit", "rainshop", "airmail",
    "windmill", "changan", "orchid", "lunar", "nightline", "pinball",
];

pub fn is_valid_theme(id: &str) -> bool {
    VALID_THEMES.iter().any(|t| *t == id)
}

/// 单个应用的通知监听通道配置
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct NotifyChannels {
    /// Windows 任务栏闪烁（HSHELL_FLASH）
    pub taskbar_flash: bool,
    /// Windows 通知中心 Toast
    pub win_toast: bool,
    /// 本地 HTTP Webhook（POST /api/notify）
    pub webhook: bool,
}

/// 单个监控软件配置规则
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppRule {
    pub id: String,
    pub name: String,
    pub enabled: bool,
    pub icon_url: String,
    pub color: String,
    /// 用于窗口切回自动熄灭和任务栏闪烁匹配的进程名列表（不区分大小写）
    #[serde(default)]
    pub process_names: Vec<String>,
    /// 窗口标题关键词（如 Gemini PWA 组合匹配）
    #[serde(default)]
    pub title_keywords: Vec<String>,
    /// Windows 通知中心过滤关键词
    #[serde(default)]
    pub notify_keywords: Vec<String>,
    pub channels: NotifyChannels,
}

/// 全局持久化配置（对应 data/config.json）
#[derive(Debug, Clone, Serialize, Deserialize)]
pub struct AppConfig {
    #[serde(default = "default_port")]
    pub port: u16,
    /// 可选手动指定 adb 可执行文件路径；为空时自动探测同目录或系统 PATH
    #[serde(default)]
    pub adb_path: Option<String>,
    /// 启动连接 ADB 后是否自动拉起 Android 全屏壳
    #[serde(default)]
    pub auto_launch_app: bool,
    /// Android 壳 Activity 组件名
    #[serde(default = "default_android_component")]
    pub android_component: String,
    /// 当前激活的副屏艺术主题 ID（通过 PC 管理台一键热切换）
    #[serde(default = "default_theme")]
    pub theme: String,
    pub apps: Vec<AppRule>,
}

fn default_port() -> u16 {
    DEFAULT_PORT
}

fn default_android_component() -> String {
    "com.link.deskstatusbar/.MainActivity".to_string()
}

fn default_theme() -> String {
    DEFAULT_THEME.to_string()
}

impl Default for AppConfig {
    fn default() -> Self {
        Self {
            port: DEFAULT_PORT,
            adb_path: None,
            auto_launch_app: false,
            android_component: default_android_component(),
            theme: default_theme(),
            apps: vec![
                AppRule {
                    id: "wechat".to_string(),
                    name: "微信".to_string(),
                    enabled: true,
                    icon_url: "/icons/wechat.svg".to_string(),
                    color: "#07C160".to_string(),
                    process_names: vec!["WeChat.exe".to_string(), "Weixin.exe".to_string()],
                    title_keywords: vec![],
                    notify_keywords: vec![],
                    channels: NotifyChannels {
                        taskbar_flash: true,
                        win_toast: false,
                        webhook: true,
                    },
                },
                AppRule {
                    id: "qq".to_string(),
                    name: "QQ".to_string(),
                    enabled: true,
                    icon_url: "/icons/qq.svg".to_string(),
                    color: "#12B7F5".to_string(),
                    process_names: vec!["QQ.exe".to_string(), "TIM.exe".to_string()],
                    title_keywords: vec![],
                    notify_keywords: vec![],
                    channels: NotifyChannels {
                        taskbar_flash: true,
                        win_toast: false,
                        webhook: true,
                    },
                },
                AppRule {
                    id: "antigravity".to_string(),
                    name: "Antigravity".to_string(),
                    enabled: true,
                    icon_url: "/icons/antigravity.svg".to_string(),
                    color: "#3186FF".to_string(),
                    process_names: vec!["Antigravity.exe".to_string()],
                    title_keywords: vec!["Antigravity".to_string()],
                    notify_keywords: vec!["Antigravity".to_string()],
                    channels: NotifyChannels {
                        taskbar_flash: false,
                        win_toast: true,
                        webhook: true,
                    },
                },
                AppRule {
                    id: "gemini".to_string(),
                    name: "Gemini".to_string(),
                    enabled: true,
                    icon_url: "/icons/gemini.svg".to_string(),
                    color: "#4285F4".to_string(),
                    process_names: vec!["chrome.exe".to_string(), "msedge.exe".to_string()],
                    title_keywords: vec!["Gemini".to_string()],
                    notify_keywords: vec!["Gemini".to_string()],
                    channels: NotifyChannels {
                        taskbar_flash: false,
                        win_toast: true,
                        webhook: true,
                    },
                },
                AppRule {
                    id: "claude".to_string(),
                    name: "Claude".to_string(),
                    enabled: true,
                    icon_url: "/icons/claude.svg".to_string(),
                    color: "#D97757".to_string(),
                    process_names: vec![
                        "Claude.exe".to_string(),
                        "chrome.exe".to_string(),
                        "msedge.exe".to_string(),
                    ],
                    title_keywords: vec!["Claude".to_string()],
                    notify_keywords: vec!["Claude".to_string()],
                    channels: NotifyChannels {
                        taskbar_flash: false,
                        win_toast: true,
                        webhook: true,
                    },
                },
                AppRule {
                    id: "openai".to_string(),
                    name: "OpenAI".to_string(),
                    enabled: true,
                    icon_url: "/icons/openai.svg".to_string(),
                    color: "#E5E5EA".to_string(),
                    process_names: vec![
                        "ChatGPT.exe".to_string(),
                        "chrome.exe".to_string(),
                        "msedge.exe".to_string(),
                    ],
                    title_keywords: vec!["ChatGPT".to_string(), "OpenAI".to_string()],
                    notify_keywords: vec!["ChatGPT".to_string(), "OpenAI".to_string()],
                    channels: NotifyChannels {
                        taskbar_flash: false,
                        win_toast: true,
                        webhook: true,
                    },
                },
            ],
        }
    }
}

/// 推算运行时数据目录：
/// 1. 优先读取环境变量 DESK_DATA_DIR
/// 2. 开发模式（当前目录包含 Cargo.toml）使用 ./data
/// 3. 发布模式使用可执行文件同级目录下的 data/
pub fn resolve_data_dir() -> PathBuf {
    if let Ok(custom) = std::env::var("DESK_DATA_DIR") {
        let trimmed = custom.trim();
        if !trimmed.is_empty() {
            return PathBuf::from(trimmed);
        }
    }

    if let Ok(cwd) = std::env::current_dir() {
        if cwd.join("Cargo.toml").exists() {
            return cwd.join("data");
        }
    }

    if let Ok(exe) = std::env::current_exe() {
        if let Some(parent) = exe.parent() {
            return parent.join("data");
        }
    }

    PathBuf::from("data")
}

/// 加载配置文件；若不存在则生成默认配置并落盘
pub fn load_or_init_config(data_dir: &Path) -> AppConfig {
    let _ = fs::create_dir_all(data_dir.join("icons"));
    let _ = fs::create_dir_all(data_dir.join("lyrics_cache"));

    let config_path = data_dir.join("config.json");
    if let Ok(raw) = fs::read_to_string(&config_path) {
        if let Ok(parsed) = serde_json::from_str::<AppConfig>(&raw) {
            return parsed;
        }
        eprintln!("[config] config.json 解析失败，将回退到默认配置");
    }

    let default_cfg = AppConfig::default();
    if let Err(err) = save_config(data_dir, &default_cfg) {
        eprintln!("[config] 写入默认 config.json 失败: {err}");
    }
    default_cfg
}

/// 将配置原子化写入 data/config.json
pub fn save_config(data_dir: &Path, config: &AppConfig) -> Result<(), String> {
    fs::create_dir_all(data_dir).map_err(|e| format!("创建数据目录失败: {e}"))?;
    let config_path = data_dir.join("config.json");
    let tmp_path = data_dir.join("config.json.tmp");
    let content =
        serde_json::to_string_pretty(config).map_err(|e| format!("序列化配置失败: {e}"))?;
    fs::write(&tmp_path, content).map_err(|e| format!("写入临时配置失败: {e}"))?;
    fs::rename(&tmp_path, &config_path).map_err(|e| format!("替换配置文件失败: {e}"))?;
    Ok(())
}
