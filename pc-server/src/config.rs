use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};

/// 默认监听端口（配合 adb reverse tcp:8765 tcp:8765）
pub const DEFAULT_PORT: u16 = 8765;

/// 默认副屏艺术主题 ID
pub const DEFAULT_THEME: &str = "island";

/// 合法副屏主题 ID 白名单（与 web-display/src/themes.js 保持一致）
pub const VALID_THEMES: &[&str] = &[
    "island",
    "lange",
    "nixie",
    "song",
    "leica",
    "deco",
    "solari",
    "opera",
    "mcintosh",
    "whale",
    "mesa",
    "tape",
    "orbit",
    "rainshop",
    "airmail",
    "windmill",
    "changan",
    "orchid",
    "lunar",
    "nightline",
    "pinball",
];

pub fn is_valid_theme(id: &str) -> bool {
    VALID_THEMES.contains(&id)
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

/// 番茄钟专注与休息配置（对应 data/config.json 中的 pomodoro 字段）
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PomodoroConfig {
    /// 单轮专注时长（分钟，范围 1..=180）
    #[serde(default = "default_pomodoro_focus_minutes")]
    pub focus_minutes: u32,
    /// 短休息时长（分钟，范围 1..=60）
    #[serde(default = "default_pomodoro_short_break_minutes")]
    pub short_break_minutes: u32,
    /// 长休息时长（分钟，范围 1..=90）
    #[serde(default = "default_pomodoro_long_break_minutes")]
    pub long_break_minutes: u32,
    /// 触发长休息前的专注轮数（范围 1..=12）
    #[serde(default = "default_pomodoro_cycles_before_long_break")]
    pub cycles_before_long_break: u32,
}

fn default_pomodoro_focus_minutes() -> u32 {
    25
}

fn default_pomodoro_short_break_minutes() -> u32 {
    5
}

fn default_pomodoro_long_break_minutes() -> u32 {
    15
}

fn default_pomodoro_cycles_before_long_break() -> u32 {
    4
}

impl Default for PomodoroConfig {
    fn default() -> Self {
        Self {
            focus_minutes: default_pomodoro_focus_minutes(),
            short_break_minutes: default_pomodoro_short_break_minutes(),
            long_break_minutes: default_pomodoro_long_break_minutes(),
            cycles_before_long_break: default_pomodoro_cycles_before_long_break(),
        }
    }
}

impl PomodoroConfig {
    /// 严格校验番茄钟 4 项配置范围
    pub fn validate(&self) -> Result<(), String> {
        if !(1..=180).contains(&self.focus_minutes) {
            return Err("专注时长须在 1 到 180 分钟之间".to_string());
        }
        if !(1..=60).contains(&self.short_break_minutes) {
            return Err("短休息时长须在 1 到 60 分钟之间".to_string());
        }
        if !(1..=90).contains(&self.long_break_minutes) {
            return Err("长休息时长须在 1 到 90 分钟之间".to_string());
        }
        if !(1..=12).contains(&self.cycles_before_long_break) {
            return Err("长休息前轮数须在 1 到 12 轮之间".to_string());
        }
        Ok(())
    }

    /// 运行态安全兜底，防止手动改坏 config.json 中的数值导致 0 分钟或 0 轮异常
    pub fn sanitized(&self) -> Self {
        Self {
            focus_minutes: self.focus_minutes.clamp(1, 180),
            short_break_minutes: self.short_break_minutes.clamp(1, 60),
            long_break_minutes: self.long_break_minutes.clamp(1, 90),
            cycles_before_long_break: self.cycles_before_long_break.clamp(1, 12),
        }
    }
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
    /// 番茄钟时长与轮数配置（向后兼容旧 config.json）
    #[serde(default)]
    pub pomodoro: PomodoroConfig,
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
            pomodoro: PomodoroConfig::default(),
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

/// 只有首次启动才创建默认配置。旧文件读取失败时保持原样，交给管理台提示。
pub fn load_or_init_config(data_dir: &Path) -> Result<AppConfig, String> {
    let path = data_dir.join("config.json");
    match fs::read_to_string(&path) {
        Ok(raw) => serde_json::from_str(raw.trim_start_matches('\u{feff}'))
            .map_err(|err| format!("配置格式错误（{err}），请检查 {}", path.display())),
        Err(err) if err.kind() == std::io::ErrorKind::NotFound => {
            let cfg = AppConfig::default();
            save_config(data_dir, &cfg)?;
            Ok(cfg)
        }
        Err(err) => Err(format!("无法读取 {}（{err}）", path.display())),
    }
}

/// 调用方串行提交。只备份能够重新读取的配置，保留最近一次成功的版本。
pub fn save_config(data_dir: &Path, config: &AppConfig) -> Result<(), String> {
    fs::create_dir_all(data_dir).map_err(|e| format!("创建数据目录失败: {e}"))?;
    let path = data_dir.join("config.json");
    let tmp = data_dir.join("config.json.tmp");
    let content = serde_json::to_vec_pretty(config).map_err(|e| format!("序列化配置失败: {e}"))?;
    let previous = if path
        .try_exists()
        .map_err(|e| format!("无法访问原配置: {e}"))?
    {
        let old = fs::read_to_string(&path).map_err(|e| format!("读取原配置失败: {e}"))?;
        serde_json::from_str::<AppConfig>(old.trim_start_matches('\u{feff}'))
            .map_err(|e| format!("原配置无法解析，已停止覆盖: {e}"))?;
        Some(old)
    } else {
        None
    };
    // 先确保新临时配置写入成功，再更新 .bak 备份，避免写入失败时覆盖掉上一版备份
    fs::write(&tmp, content).map_err(|e| format!("写入临时配置失败: {e}"))?;
    if let Some(old) = previous {
        let backup = data_dir.join("config.json.bak.tmp");
        if let Err(e) = fs::write(&backup, old)
            .and_then(|_| fs::rename(&backup, data_dir.join("config.json.bak")))
        {
            let _ = fs::remove_file(&tmp);
            return Err(format!("备份配置失败: {e}"));
        }
    }
    if let Err(e) = fs::rename(&tmp, &path) {
        let _ = fs::remove_file(&tmp);
        return Err(format!("替换配置文件失败: {e}"));
    }
    Ok(())
}
