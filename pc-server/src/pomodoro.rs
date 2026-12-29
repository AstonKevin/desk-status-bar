//! 番茄钟核心状态机、今日统计轻量持久化与零轮询后台精准计时调度

use crate::config::PomodoroConfig;
use crate::state::AppState;
use serde::{Deserialize, Serialize};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::atomic::{AtomicBool, Ordering};
use std::sync::{Arc, Mutex};
use std::time::{Duration, Instant};
use tokio::sync::Notify;

/// 任务标题最大 Unicode 字符数
pub const MAX_LABEL_CHARS: usize = 40;

const STATS_FILE_NAME: &str = "pomodoro_stats.json";
const STATS_TMP_FILE_NAME: &str = "pomodoro_stats.json.tmp";

/// 番茄钟阶段枚举
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
pub enum PomodoroPhase {
    Focus,
    ShortBreak,
    LongBreak,
}

impl PomodoroPhase {
    pub fn as_str(self) -> &'static str {
        match self {
            Self::Focus => "focus",
            Self::ShortBreak => "short_break",
            Self::LongBreak => "long_break",
        }
    }

    fn duration_ms(self, cfg: &PomodoroConfig) -> u64 {
        let minutes = match self {
            Self::Focus => cfg.focus_minutes,
            Self::ShortBreak => cfg.short_break_minutes,
            Self::LongBreak => cfg.long_break_minutes,
        };
        u64::from(minutes) * 60_000
    }
}

/// 番茄钟内部运行状态
#[derive(Debug, Clone, Copy, PartialEq, Eq)]
enum PomodoroRunState {
    Idle,
    Running { deadline: Instant },
    Paused { remaining_ms: u64 },
    Waiting,
}

impl PomodoroRunState {
    fn as_str(self) -> &'static str {
        match self {
            Self::Idle => "idle",
            Self::Running { .. } => "running",
            Self::Paused { .. } => "paused",
            Self::Waiting => "waiting",
        }
    }
}

/// 今日番茄统计持久化结构（独立存放于 data/pomodoro_stats.json）
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PomodoroStats {
    pub date: String,
    pub completed_pomodoros: u32,
    pub total_focus_seconds: u64,
}

impl PomodoroStats {
    pub fn empty(date: impl Into<String>) -> Self {
        Self {
            date: date.into(),
            completed_pomodoros: 0,
            total_focus_seconds: 0,
        }
    }

    fn ensure_date(&mut self, today: &str) {
        if self.date != today {
            self.date.clear();
            self.date.push_str(today);
            self.completed_pomodoros = 0;
            self.total_focus_seconds = 0;
        }
    }
}

/// 三端统一番茄钟实时状态快照
#[derive(Debug, Clone, PartialEq, Eq, Serialize, Deserialize)]
pub struct PomodoroState {
    pub active: bool,
    pub status: String,
    pub phase: String,
    pub next_phase: String,
    pub cycle: u32,
    pub total_cycles: u32,
    pub remaining_ms: u64,
    pub total_ms: u64,
    pub label: String,
    pub alert_seq: u64,
    pub today_completed: u32,
    pub today_focus_minutes: u32,
    pub config: PomodoroConfig,
}

/// 自然倒计时归零后需要落盘与通知的附带事件
#[derive(Debug, Clone)]
pub struct PhaseCompletion {
    pub state: PomodoroState,
    pub stats_to_persist: Option<PomodoroStats>,
    pub alert_title: String,
    pub alert_body: String,
}

/// 动作执行结果
#[derive(Debug, Clone)]
pub struct ActionOutcome {
    pub state: PomodoroState,
    pub should_broadcast: bool,
    pub completion: Option<PhaseCompletion>,
}

/// 纯内存状态机核心（接受显式时钟与日期以便单元测试毫秒级/跨天验证）
pub struct PomodoroCore {
    run_state: PomodoroRunState,
    phase: PomodoroPhase,
    cycle: u32,
    total_cycles: u32,
    total_ms: u64,
    label: String,
    alert_seq: u64,
    stats: PomodoroStats,
    config: PomodoroConfig,
}

impl PomodoroCore {
    pub fn new(config: PomodoroConfig, stats: PomodoroStats) -> Self {
        let cfg = config.sanitized();
        let total_ms = PomodoroPhase::Focus.duration_ms(&cfg);
        Self {
            run_state: PomodoroRunState::Idle,
            phase: PomodoroPhase::Focus,
            cycle: 1,
            total_cycles: cfg.cycles_before_long_break,
            total_ms,
            label: String::new(),
            alert_seq: 0,
            stats,
            config: cfg,
        }
    }

    /// 计算当前阶段之后的下一阶段
    fn next_phase(&self) -> PomodoroPhase {
        match self.phase {
            PomodoroPhase::Focus => {
                if self.cycle >= self.total_cycles {
                    PomodoroPhase::LongBreak
                } else {
                    PomodoroPhase::ShortBreak
                }
            }
            PomodoroPhase::ShortBreak | PomodoroPhase::LongBreak => PomodoroPhase::Focus,
        }
    }

    /// 读取经当前时刻精确校准的快照（跨日时自动在内存归零统计）
    pub fn snapshot_at(&mut self, now: Instant, today: &str) -> PomodoroState {
        self.stats.ensure_date(today);
        let remaining_ms = match self.run_state {
            PomodoroRunState::Running { deadline } => {
                deadline.saturating_duration_since(now).as_millis() as u64
            }
            PomodoroRunState::Paused { remaining_ms } => remaining_ms,
            PomodoroRunState::Idle | PomodoroRunState::Waiting => 0,
        };
        let status = self.run_state.as_str();
        PomodoroState {
            active: !matches!(self.run_state, PomodoroRunState::Idle),
            status: status.to_string(),
            phase: self.phase.as_str().to_string(),
            next_phase: self.next_phase().as_str().to_string(),
            cycle: self.cycle,
            total_cycles: self.total_cycles,
            remaining_ms,
            total_ms: self.total_ms,
            label: self.label.clone(),
            alert_seq: self.alert_seq,
            today_completed: self.stats.completed_pomodoros,
            today_focus_minutes: (self.stats.total_focus_seconds / 60).min(u64::from(u32::MAX))
                as u32,
            config: self.config.clone(),
        }
    }

    pub fn next_deadline(&self) -> Option<Instant> {
        match self.run_state {
            PomodoroRunState::Running { deadline } => Some(deadline),
            _ => None,
        }
    }

    /// 更新配置：`idle` 时立即刷新 `total_ms` 与 `total_cycles`，运行中不打断当前倒计时
    pub fn update_config(
        &mut self,
        config: PomodoroConfig,
        now: Instant,
        today: &str,
    ) -> PomodoroState {
        let cfg = config.sanitized();
        self.config = cfg;
        if matches!(self.run_state, PomodoroRunState::Idle) {
            self.phase = PomodoroPhase::Focus;
            self.cycle = 1;
            self.total_cycles = self.config.cycles_before_long_break;
            self.total_ms = PomodoroPhase::Focus.duration_ms(&self.config);
        }
        self.snapshot_at(now, today)
    }

    /// 若正在运行且倒计时已自然归零，切入 `waiting`、递增 `alert_seq` 并记录专注统计
    pub fn complete_if_due(&mut self, now: Instant, today: &str) -> Option<PhaseCompletion> {
        let deadline = match self.run_state {
            PomodoroRunState::Running { deadline } => deadline,
            _ => return None,
        };
        if now < deadline {
            return None;
        }

        let completed_phase = self.phase;
        self.run_state = PomodoroRunState::Waiting;
        self.alert_seq = self.alert_seq.saturating_add(1);
        self.stats.ensure_date(today);

        let stats_to_persist = if completed_phase == PomodoroPhase::Focus {
            self.stats.completed_pomodoros = self.stats.completed_pomodoros.saturating_add(1);
            self.stats.total_focus_seconds = self
                .stats
                .total_focus_seconds
                .saturating_add(self.total_ms / 1000);
            Some(self.stats.clone())
        } else {
            None
        };

        let snapshot = self.snapshot_at(now, today);
        let (alert_title, alert_body) = build_completion_notice(completed_phase, &snapshot);
        Some(PhaseCompletion {
            state: snapshot,
            stats_to_persist,
            alert_title,
            alert_body,
        })
    }

    /// 执行状态机操作
    pub fn apply_action(
        &mut self,
        action: &str,
        label: Option<&str>,
        now: Instant,
        today: &str,
    ) -> Result<ActionOutcome, String> {
        match action.trim() {
            "start" => {
                let mut changed = false;
                if let Some(raw) = label {
                    let clean = sanitize_label(raw);
                    if self.label != clean {
                        self.label = clean;
                        changed = true;
                    }
                }
                match self.run_state {
                    PomodoroRunState::Idle => {
                        self.phase = PomodoroPhase::Focus;
                        self.cycle = 1;
                        self.total_cycles = self.config.cycles_before_long_break;
                        self.total_ms = PomodoroPhase::Focus.duration_ms(&self.config);
                        self.run_state = PomodoroRunState::Running {
                            deadline: now + Duration::from_millis(self.total_ms),
                        };
                        changed = true;
                    }
                    PomodoroRunState::Paused { remaining_ms } => {
                        self.run_state = PomodoroRunState::Running {
                            deadline: now + Duration::from_millis(remaining_ms),
                        };
                        changed = true;
                    }
                    PomodoroRunState::Waiting => {
                        self.advance_to_next_phase(now);
                        changed = true;
                    }
                    PomodoroRunState::Running { .. } => {}
                }
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: changed,
                    completion: None,
                })
            }
            "pause" => {
                if let PomodoroRunState::Running { deadline } = self.run_state {
                    if now >= deadline {
                        let completion = self.complete_if_due(now, today);
                        let state = completion
                            .as_ref()
                            .map(|c| c.state.clone())
                            .unwrap_or_else(|| self.snapshot_at(now, today));
                        return Ok(ActionOutcome {
                            state,
                            should_broadcast: true,
                            completion,
                        });
                    }
                    let rem = deadline.saturating_duration_since(now).as_millis().max(1) as u64;
                    self.run_state = PomodoroRunState::Paused { remaining_ms: rem };
                    return Ok(ActionOutcome {
                        state: self.snapshot_at(now, today),
                        should_broadcast: true,
                        completion: None,
                    });
                }
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: false,
                    completion: None,
                })
            }
            "resume" => {
                if let PomodoroRunState::Paused { remaining_ms } = self.run_state {
                    self.run_state = PomodoroRunState::Running {
                        deadline: now + Duration::from_millis(remaining_ms),
                    };
                    return Ok(ActionOutcome {
                        state: self.snapshot_at(now, today),
                        should_broadcast: true,
                        completion: None,
                    });
                }
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: false,
                    completion: None,
                })
            }
            "next" => {
                if matches!(self.run_state, PomodoroRunState::Waiting) {
                    self.advance_to_next_phase(now);
                    return Ok(ActionOutcome {
                        state: self.snapshot_at(now, today),
                        should_broadcast: true,
                        completion: None,
                    });
                }
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: false,
                    completion: None,
                })
            }
            "skip" => {
                if !matches!(self.run_state, PomodoroRunState::Idle) {
                    self.advance_to_next_phase(now);
                    return Ok(ActionOutcome {
                        state: self.snapshot_at(now, today),
                        should_broadcast: true,
                        completion: None,
                    });
                }
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: false,
                    completion: None,
                })
            }
            "reset" => {
                let was_dirty =
                    !matches!(self.run_state, PomodoroRunState::Idle) || !self.label.is_empty();
                self.run_state = PomodoroRunState::Idle;
                self.phase = PomodoroPhase::Focus;
                self.cycle = 1;
                self.total_cycles = self.config.cycles_before_long_break;
                self.total_ms = PomodoroPhase::Focus.duration_ms(&self.config);
                self.label.clear();
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: was_dirty,
                    completion: None,
                })
            }
            "set_label" => {
                self.label = label.map(sanitize_label).unwrap_or_default();
                Ok(ActionOutcome {
                    state: self.snapshot_at(now, today),
                    should_broadcast: true,
                    completion: None,
                })
            }
            other => Err(format!("不支持的番茄钟操作: {other}")),
        }
    }

    /// 推进到下一阶段并立即开始倒计时（下阶段生效最新配置）
    fn advance_to_next_phase(&mut self, now: Instant) {
        let next = self.next_phase();
        let configured_cycles = self.config.cycles_before_long_break;
        match (self.phase, next) {
            (PomodoroPhase::Focus, PomodoroPhase::ShortBreak | PomodoroPhase::LongBreak) => {
                self.total_cycles = configured_cycles.max(self.cycle);
            }
            (PomodoroPhase::ShortBreak, PomodoroPhase::Focus) => {
                self.total_cycles = configured_cycles;
                self.cycle = self.cycle.saturating_add(1).min(self.total_cycles);
            }
            (PomodoroPhase::LongBreak, PomodoroPhase::Focus) => {
                self.total_cycles = configured_cycles;
                self.cycle = 1;
            }
            _ => {
                self.total_cycles = configured_cycles;
                self.cycle = self.cycle.clamp(1, self.total_cycles);
            }
        }
        self.phase = next;
        self.total_ms = next.duration_ms(&self.config);
        self.run_state = PomodoroRunState::Running {
            deadline: now + Duration::from_millis(self.total_ms),
        };
    }

    #[cfg(test)]
    pub fn force_phase_duration_for_test(&mut self, duration_ms: u64, now: Instant) {
        self.total_ms = duration_ms;
        if matches!(self.run_state, PomodoroRunState::Running { .. }) {
            self.run_state = PomodoroRunState::Running {
                deadline: now + Duration::from_millis(duration_ms),
            };
        }
    }
}

/// 线程安全番茄钟管理器（极短同步锁，便于 Win32 托盘线程与 Tokio 协程无阻塞共享）
pub struct PomodoroManager {
    core: Mutex<PomodoroCore>,
    stats_io_lock: Mutex<()>,
    data_dir: PathBuf,
    notify: Arc<Notify>,
    desktop_alerts_enabled: AtomicBool,
}

impl PomodoroManager {
    pub fn new(config: PomodoroConfig, data_dir: PathBuf) -> Self {
        let today = local_date_string();
        let stats = load_stats_for_date(&data_dir, &today);
        Self {
            core: Mutex::new(PomodoroCore::new(config, stats)),
            stats_io_lock: Mutex::new(()),
            data_dir,
            notify: Arc::new(Notify::new()),
            // 单元测试默认关闭桌面气泡与声音提醒，正式运行默认开启
            desktop_alerts_enabled: AtomicBool::new(!cfg!(test)),
        }
    }

    pub fn notifier(&self) -> Arc<Notify> {
        self.notify.clone()
    }

    pub fn snapshot(&self) -> PomodoroState {
        let today = local_date_string();
        let mut core = self.core.lock().expect("番茄钟状态锁异常");
        core.snapshot_at(Instant::now(), &today)
    }

    pub fn next_deadline(&self) -> Option<Instant> {
        let core = self.core.lock().expect("番茄钟状态锁异常");
        core.next_deadline()
    }

    pub fn update_config(&self, config: PomodoroConfig) -> PomodoroState {
        let today = local_date_string();
        let mut core = self.core.lock().expect("番茄钟状态锁异常");
        let snap = core.update_config(config, Instant::now(), &today);
        drop(core);
        self.notify.notify_one();
        snap
    }

    pub fn apply_action(&self, action: &str, label: Option<&str>) -> Result<ActionOutcome, String> {
        let today = local_date_string();
        let outcome = {
            let mut core = self.core.lock().expect("番茄钟状态锁异常");
            core.apply_action(action, label, Instant::now(), &today)?
        };
        if outcome.should_broadcast {
            self.notify.notify_one();
        }
        Ok(outcome)
    }

    pub fn complete_if_due(&self) -> Option<PhaseCompletion> {
        let today = local_date_string();
        let mut core = self.core.lock().expect("番茄钟状态锁异常");
        core.complete_if_due(Instant::now(), &today)
    }

    /// 将今日统计原子落盘到 data/pomodoro_stats.json（串行加锁防止乱序覆盖）
    pub fn persist_completion_stats(&self, completion: &PhaseCompletion) {
        if let Some(ref stats) = completion.stats_to_persist {
            let _guard = self.stats_io_lock.lock().expect("番茄钟统计写入锁异常");
            if let Err(err) = save_stats(&self.data_dir, stats) {
                eprintln!("[pomodoro] 写入今日统计失败: {err}");
            }
        }
    }

    pub fn desktop_alerts_enabled(&self) -> bool {
        self.desktop_alerts_enabled.load(Ordering::Acquire)
    }

    #[cfg(test)]
    pub fn with_core_for_test<R>(&self, f: impl FnOnce(&mut PomodoroCore) -> R) -> R {
        let mut core = self.core.lock().expect("番茄钟状态锁异常");
        let res = f(&mut core);
        drop(core);
        self.notify.notify_one();
        res
    }
}

/// 启动零轮询番茄钟后台精准调度任务（锁屏期间照常倒计时、绝不暂停）
pub fn start_scheduler(state: Arc<AppState>) {
    tokio::spawn(async move {
        let notify = state.pomodoro.notifier();
        loop {
            let notified = notify.notified();
            tokio::pin!(notified);
            // 先注册通知等待再检查 deadline，彻底消除唤醒竞态
            notified.as_mut().enable();

            if let Some(deadline) = state.pomodoro.next_deadline() {
                let target = tokio::time::Instant::from_std(deadline);
                tokio::select! {
                    _ = state.shutdown.notified() => break,
                    _ = &mut notified => continue,
                    _ = tokio::time::sleep_until(target) => {
                        if let Some(done) = state.pomodoro.complete_if_due() {
                            handle_phase_completed(&state, done).await;
                        }
                    }
                }
            } else {
                tokio::select! {
                    _ = state.shutdown.notified() => break,
                    _ = &mut notified => continue,
                }
            }
        }
    });
}

/// 处理自然倒计时归零：立即广播状态、后台落盘统计并触发 PC 端气泡与柔和提示音
pub async fn handle_phase_completed(state: &Arc<AppState>, done: PhaseCompletion) {
    state.broadcast_pomodoro_update(done.state.clone());

    if done.stats_to_persist.is_some() {
        let st = state.clone();
        let done_for_io = done.clone();
        let _ = tokio::task::spawn_blocking(move || {
            st.pomodoro.persist_completion_stats(&done_for_io);
        })
        .await;
    }

    if state.pomodoro.desktop_alerts_enabled() {
        let title = done.alert_title;
        let body = done.alert_body;
        drop(tokio::task::spawn_blocking(move || {
            crate::tray::notify_pomodoro_completed(&title, &body);
        }));
    }
}

/// 清理任务标题：去除首尾空白并按 Unicode 字符截断至最多 40 字
pub fn sanitize_label(raw: &str) -> String {
    raw.trim().chars().take(MAX_LABEL_CHARS).collect()
}

/// 构造 PC 端到点系统气泡通知标题与正文
pub fn build_completion_notice(
    completed_phase: PomodoroPhase,
    snap: &PomodoroState,
) -> (String, String) {
    match completed_phase {
        PomodoroPhase::Focus => {
            let title = "番茄专注完成".to_string();
            let task_prefix = if snap.label.is_empty() {
                String::new()
            } else {
                format!("「{}」", snap.label)
            };
            let body = if snap.next_phase == "long_break" {
                format!(
                    "{task_prefix}已完成第 {}/{} 轮专注，建议开始长休息（{} 分钟）。",
                    snap.cycle, snap.total_cycles, snap.config.long_break_minutes
                )
            } else {
                format!(
                    "{task_prefix}已完成第 {}/{} 轮专注，建议开始短休息（{} 分钟）。",
                    snap.cycle, snap.total_cycles, snap.config.short_break_minutes
                )
            };
            (title, body)
        }
        PomodoroPhase::ShortBreak | PomodoroPhase::LongBreak => {
            let title = "休息时间结束".to_string();
            let body = format!(
                "休息结束，准备好开始下一轮专注（{} 分钟）了吗？",
                snap.config.focus_minutes
            );
            (title, body)
        }
    }
}

/// 读取指定自然日的统计（文件不存在、损坏或非当日均安全归零）
pub fn load_stats_for_date(data_dir: &Path, today: &str) -> PomodoroStats {
    let path = data_dir.join(STATS_FILE_NAME);
    let Ok(raw) = fs::read_to_string(&path) else {
        return PomodoroStats::empty(today);
    };
    match serde_json::from_str::<PomodoroStats>(raw.trim_start_matches('\u{feff}')) {
        Ok(mut stats) => {
            stats.ensure_date(today);
            stats
        }
        Err(err) => {
            eprintln!(
                "[pomodoro] 读取 {} 失败，已重置今日统计: {err}",
                path.display()
            );
            PomodoroStats::empty(today)
        }
    }
}

/// 原子持久化今日统计至 data/pomodoro_stats.json（先写 .tmp 再替换，绝不污染 config.json）
pub fn save_stats(data_dir: &Path, stats: &PomodoroStats) -> Result<(), String> {
    fs::create_dir_all(data_dir).map_err(|e| format!("创建数据目录失败: {e}"))?;
    let path = data_dir.join(STATS_FILE_NAME);
    let tmp = data_dir.join(STATS_TMP_FILE_NAME);
    let content =
        serde_json::to_vec_pretty(stats).map_err(|e| format!("序列化番茄钟统计失败: {e}"))?;
    fs::write(&tmp, content).map_err(|e| format!("写入临时统计文件失败: {e}"))?;
    if let Err(e) = fs::rename(&tmp, &path) {
        let _ = fs::remove_file(&tmp);
        return Err(format!("替换统计文件失败: {e}"));
    }
    Ok(())
}

/// 获取本机自然日字符串（YYYY-MM-DD，Windows 严格读取系统本地时区时间）
#[cfg(windows)]
pub fn local_date_string() -> String {
    #[repr(C)]
    struct SystemTimeWin {
        year: u16,
        month: u16,
        day_of_week: u16,
        day: u16,
        hour: u16,
        minute: u16,
        second: u16,
        milliseconds: u16,
    }

    #[link(name = "kernel32")]
    extern "system" {
        fn GetLocalTime(lp_system_time: *mut SystemTimeWin);
    }

    let mut st = SystemTimeWin {
        year: 0,
        month: 0,
        day_of_week: 0,
        day: 0,
        hour: 0,
        minute: 0,
        second: 0,
        milliseconds: 0,
    };
    unsafe {
        GetLocalTime(&mut st);
    }
    format!("{:04}-{:02}-{:02}", st.year, st.month, st.day)
}

#[cfg(not(windows))]
pub fn local_date_string() -> String {
    // 非 Windows 构建兜底：按 UTC 天数换算格里高利历日期
    let secs = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default()
        .as_secs();
    let days = (secs / 86_400) as i64;
    let (year, month, day) = civil_from_days(days);
    format!("{year:04}-{month:02}-{day:02}")
}

#[cfg(not(windows))]
fn civil_from_days(z: i64) -> (i64, u32, u32) {
    let z = z + 719_468;
    let era = if z >= 0 { z } else { z - 146_096 } / 146_097;
    let doe = (z - era * 146_097) as u64;
    let yoe = (doe - doe / 1460 + doe / 36524 - doe / 146_096) / 365;
    let y = (yoe as i64) + era * 400;
    let doy = doe - (365 * yoe + yoe / 4 - yoe / 100);
    let mp = (5 * doy + 2) / 153;
    let d = doy - (153 * mp + 2) / 5 + 1;
    let m = if mp < 10 { mp + 3 } else { mp - 9 };
    let year = if m <= 2 { y + 1 } else { y };
    (year, m as u32, d as u32)
}
