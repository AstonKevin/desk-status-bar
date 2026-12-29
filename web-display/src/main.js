import { animate } from "motion";
import "./style.css";
import "./themes.css";
import {
  buildThemeMarkup,
  normalizeThemeId,
  syncLangeClockHands,
  updateSolariDigits,
} from "./themes.js";

// ---------------- 动效参数（丝滑缓动，无生硬瞬切） ----------------

const SPRING_EXPAND = { type: "spring", stiffness: 360, damping: 28, mass: 0.9 };
const SPRING_COLLAPSE = { type: "spring", stiffness: 320, damping: 32, mass: 0.95 };
const SPRING_BADGE = { type: "spring", stiffness: 420, damping: 30, mass: 0.8 };
const ALERT_HOLD_MS = 3200;
const POMODORO_ALERT_HOLD_MS = 4800;
const POMODORO_ALERT_ID = "__pomodoro__";
const WS_HEARTBEAT_TIMEOUT_MS = 45000;
const POMO_ALERT_ICON =
  "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Ccircle cx='16' cy='18' r='10' fill='%23f2a649'/%3E%3Cpath d='M16 8c0-3 2-4 4-4-1 2-1 3 0 4-2 0-3 0-4 2-1-2-2-2-4-2 1-1 1-2 0-4 2 0 4 1 4 4' fill='%235fd19a'/%3E%3Cpath d='M16 13v5l4 2' fill='none' stroke='%2318120c' stroke-width='2.2' stroke-linecap='round'/%3E%3C/svg%3E";

// 灵动岛几何尺寸（单位 rem，总画布恒为 50rem x 22.5rem，800x360 视口下 1rem = 16px）
const ISLAND_IDLE_REM = { width: 17.5, height: 5.5, radius: 2.75 };
const ISLAND_EXPANDED_REM = { width: 35, height: 7.25, radius: 3.625 };

const FALLBACK_APPS = [
  { id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: false },
  { id: "qq", name: "QQ", icon_url: "/icons/qq.svg", color: "#12B7F5", unread: false },
  { id: "antigravity", name: "Antigravity", icon_url: "/icons/antigravity.svg", color: "#3186FF", unread: false },
  { id: "gemini", name: "Gemini", icon_url: "/icons/gemini.svg", color: "#4285F4", unread: false },
  { id: "claude", name: "Claude", icon_url: "/icons/claude.svg", color: "#D97757", unread: false },
  { id: "openai", name: "OpenAI", icon_url: "/icons/openai.svg", color: "#E5E5EA", unread: false },
];

// ---------------- 根容器与当前主题 DOM 引用 ----------------

const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
const themeStageEl = document.getElementById("theme-stage");
let dom = {};

// ---------------- 全局事实状态（跨主题切换零丢失） ----------------

const appsMap = new Map();
const dockNodeMap = new Map();
const dockExtinguishTimers = new Map();
const dockAnims = new Map();
const recentBadges = new Map();
const CROSS_CHANNEL_DEDUP_MS = 1500;

let currentTheme = "island";
let pendingTheme = null;
let themeTimer = null;
let clockTimer = null;
let screenAwake = true;
let bluetoothActive = false;
let isMounted = false;

let isIslandExpanded = false;
let alertHideTimerId = null;
let activeAlertId = null;
let activeAlertPayload = null;
let alertUntil = 0;
let islandAnims = [];

let lastClockHh = "";
let lastClockMm = "";
let lastClockSs = "";
let lastRealClockHm = "00:00";

let pomodoroState = createIdlePomodoro();
let pomodoroSyncedAt = 0;
let lastHandledAlertSeq = 0;
let pendingAlertSeq = 0;
let pomoProgressAnim = null;

let latestLyrics = null;
let latestLyricsAt = 0;

let lastLineStart = null;
let lastLyricLine = "";
let lastLyricShowing = false;
let lastLyricTrackKey = "";
let lastLyricDurationMs = 0;
let lastLyricTotalMs = 0;
let lastLyricElapsedMs = 0;
let lastLyricSyncedAt = 0;
let lastLyricSyncSeq = -1;

let lastTrackKey = "";
let lastTrackSyncSeq = -1;
let trackPlaying = false;
let trackBasePosMs = 0;
let trackDurationMs = 0;
let trackSyncedAt = 0;

let lyricScrollAnim = null;
let lyricEnterAnim = null;
let progressFillAnim = null;
let progressCarrierAnim = null;

let wsSocket = null;
let wsReconnectDelay = 1500;
let wsReconnectTimerId = null;
let wsHeartbeatTimerId = null;

// ---------------- 工具函数 ----------------

function getRemPx() {
  const value = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return Number.isFinite(value) && value > 0 ? value : 16;
}

function hexToRgba(hex, alpha) {
  if (typeof hex !== "string") return `rgba(245, 245, 247, ${alpha})`;
  const clean = hex.trim().replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  if (!/^[0-9a-fA-F]{6}$/.test(full)) {
    return `rgba(245, 245, 247, ${alpha})`;
  }
  const r = parseInt(full.slice(0, 2), 16);
  const g = parseInt(full.slice(2, 4), 16);
  const b = parseInt(full.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function formatMs(ms) {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const m = String(Math.floor(totalSec / 60)).padStart(2, "0");
  const s = String(totalSec % 60).padStart(2, "0");
  return `${m}:${s}`;
}

function currentTrackPosMs() {
  if (!trackPlaying || trackDurationMs <= 0) return trackBasePosMs;
  const delta = trackSyncedAt > 0 ? Math.max(0, performance.now() - trackSyncedAt) : 0;
  return Math.min(trackDurationMs, trackBasePosMs + delta);
}

// ---------------- 番茄钟状态规范化、锚点倒计时与视觉联动 ----------------

const POMO_STATUSES = ["idle", "running", "paused", "waiting"];
const POMO_PHASES = ["focus", "short_break", "long_break"];

function numOr(v, fb) {
  return typeof v === "number" && Number.isFinite(v) ? v : fb;
}

function createIdlePomodoro() {
  return {
    active: false, status: "idle", phase: "focus", next_phase: "short_break",
    cycle: 1, total_cycles: 4, remaining_ms: 0, total_ms: 1500000, label: "", alert_seq: 0,
  };
}

function normalizePomodoro(raw) {
  if (!raw || typeof raw !== "object") return createIdlePomodoro();
  const st = POMO_STATUSES.includes(raw.status) ? raw.status : "idle";
  const active = Boolean(raw.active) && st !== "idle";
  const phase = POMO_PHASES.includes(raw.phase) ? raw.phase : "focus";
  const next_phase = POMO_PHASES.includes(raw.next_phase) ? raw.next_phase : phase === "focus" ? "short_break" : "focus";
  const total_cycles = Math.max(1, Math.round(numOr(raw.total_cycles, 4)));
  const total_ms = Math.max(1000, numOr(raw.total_ms, 1500000));
  return {
    active,
    status: active ? st : "idle",
    phase,
    next_phase,
    cycle: Math.min(total_cycles, Math.max(1, Math.round(numOr(raw.cycle, 1)))),
    total_cycles,
    remaining_ms: !active || st === "waiting" ? 0 : Math.min(total_ms, Math.max(0, numOr(raw.remaining_ms, 0))),
    total_ms,
    label: typeof raw.label === "string" ? raw.label.trim() : "",
    alert_seq: Math.max(0, Math.floor(numOr(raw.alert_seq, 0))),
  };
}

function getLivePomodoroRemainingMs() {
  const { active, status, remaining_ms } = pomodoroState;
  if (!active || status === "idle" || status === "waiting") return 0;
  if (status === "paused") return Math.max(0, remaining_ms);
  return Math.max(0, remaining_ms - (pomodoroSyncedAt > 0 ? Math.max(0, performance.now() - pomodoroSyncedAt) : 0));
}

function shouldSuppressAppAlert() {
  return pomodoroState.active && pomodoroState.phase === "focus" && pomodoroState.status !== "waiting";
}

function formatPomodoroBadgeText(p) {
  if (!p.active) return "";
  const c = `${p.cycle}/${p.total_cycles}`;
  const lbl = p.phase === "focus" ? `专注 ${c}` : p.phase === "short_break" ? `短休息 · ${c}` : "长休息";
  if (p.status === "waiting") return p.phase === "focus" ? "专注完成 · 等待休息" : "休息结束 · 等待专注";
  if (p.status === "paused") return `已暂停 · ${lbl}`;
  return p.phase === "focus" && p.label ? `${lbl} · ${p.label}` : lbl;
}

function buildPomodoroAlertPayload(p) {
  const f = p.phase === "focus";
  return {
    id: POMODORO_ALERT_ID,
    name: f ? "专注完成" : "休息结束",
    subtitle: `${f ? (p.next_phase === "long_break" ? "进入长休息" : "休息一下") : "准备开始下一轮专注"} · 等待PC端确认`,
    icon_url: POMO_ALERT_ICON,
    color: f ? "#F2B45A" : "#68D8B5",
  };
}

function stopPomodoroProgressAnim() {
  pomoProgressAnim?.cancel();
  pomoProgressAnim = null;
}

function syncPomodoroProgressAnim() {
  stopPomodoroProgressAnim();
  if (!dom.pomoFill) return;
  if (!pomodoroState.active || !screenAwake) {
    dom.pomoFill.style.transform = "scaleX(0)";
    return;
  }
  const total = Math.max(1000, pomodoroState.total_ms || 1000);
  const remain = getLivePomodoroRemainingMs();
  const ratio = pomodoroState.status === "waiting" ? 1 : Math.max(0, Math.min(1, (total - remain) / total));
  const start = `scaleX(${ratio.toFixed(4)})`;
  dom.pomoFill.style.transform = pomodoroState.status === "waiting" || ratio >= 0.998 ? "scaleX(1)" : start;
  if (pomodoroState.status === "running" && !reduceMotion.matches && remain > 80 && ratio < 0.998) {
    pomoProgressAnim = dom.pomoFill.animate(
      [{ transform: start }, { transform: "scaleX(1)" }],
      { duration: remain, easing: "linear", fill: "forwards" }
    );
  }
}

function renderPomodoroChrome() {
  if (!dom.screen) return;
  const { active, phase, status } = pomodoroState;
  const ds = dom.screen.dataset;
  ds.pomodoro = active ? "true" : "false";
  ds.pomoPhase = phase;
  ds.pomoStatus = status;
  if (!active) ds.pomoHours = "false";
  dom.pomoHud?.setAttribute("aria-hidden", active ? "false" : "true");
  if (dom.pomoText) {
    const txt = formatPomodoroBadgeText(pomodoroState);
    if (dom.pomoText.textContent !== txt) dom.pomoText.textContent = txt;
  }
  syncPomodoroProgressAnim();
}

function flushPendingPomodoroAlert() {
  if (!screenAwake || pomodoroState.status !== "waiting" || pendingAlertSeq <= lastHandledAlertSeq) return;
  lastHandledAlertSeq = Math.max(lastHandledAlertSeq, pendingAlertSeq, pomodoroState.alert_seq);
  pendingAlertSeq = 0;
  showAlertBanner(buildPomodoroAlertPayload(pomodoroState), POMODORO_ALERT_HOLD_MS);
}

function syncAlertSeqCursor(next, fromInit) {
  if (fromInit && next.alert_seq < lastHandledAlertSeq) {
    lastHandledAlertSeq = next.status === "waiting" ? Math.max(0, next.alert_seq - 1) : next.alert_seq;
    pendingAlertSeq = 0;
  }
  if (next.status !== "waiting") {
    lastHandledAlertSeq = Math.max(lastHandledAlertSeq, next.alert_seq);
    pendingAlertSeq = 0;
  }
}

function rescheduleClockTick(force = false) {
  if (!screenAwake) return;
  window.clearTimeout(clockTimer);
  clockTimer = null;
  tickClock(force);
}

function applyPomodoroState(raw, options = {}) {
  const next = normalizePomodoro(raw);
  pomodoroState = next;
  pomodoroSyncedAt = performance.now();

  if (!options.preview) {
    syncAlertSeqCursor(next, Boolean(options.fromInit));
    if (next.status !== "waiting") {
      if (activeAlertId === POMODORO_ALERT_ID) dismissAlert();
    } else if (next.alert_seq > lastHandledAlertSeq) {
      if (screenAwake) {
        lastHandledAlertSeq = next.alert_seq;
        pendingAlertSeq = 0;
        showAlertBanner(buildPomodoroAlertPayload(next), POMODORO_ALERT_HOLD_MS);
      } else {
        pendingAlertSeq = next.alert_seq;
      }
    }
  }

  if (shouldSuppressAppAlert() && activeAlertId && activeAlertId !== POMODORO_ALERT_ID) dismissAlert();
  renderPomodoroChrome();
  if (screenAwake) rescheduleClockTick(true);
  else applyClockToDom(true);
}

// ---------------- 主题挂载与电影级交叉幕暗切换 ----------------

function queryThemeDom() {
  const screen = themeStageEl.querySelector(".screen");
  const alertSubtitle = themeStageEl.querySelector("[data-alert-subtitle]");
  dom = {
    screen,
    islandPill: themeStageEl.querySelector("#island-pill"),
    islandGlow: themeStageEl.querySelector("#island-glow"),
    islandIdle: themeStageEl.querySelector("#island-idle"),
    islandAlert: themeStageEl.querySelector("#island-alert"),
    alertBox: themeStageEl.querySelector("[data-alert-box]"),
    alertIcon: themeStageEl.querySelector("[data-alert-icon]"),
    alertTitle: themeStageEl.querySelector("[data-alert-title]"),
    alertSubtitle,
    defaultAlertSubtitle: alertSubtitle?.textContent?.trim() || "新提醒 · 等待查看",
    alertTime: themeStageEl.querySelector("[data-alert-time]"),
    pomoHud: themeStageEl.querySelector("[data-pomo-hud]"),
    pomoFill: themeStageEl.querySelector("[data-pomo-fill]"),
    pomoText: themeStageEl.querySelector("[data-pomo-text]"),
    lyricStage: themeStageEl.querySelector("[data-lyric-stage]"),
    lyricWrap: themeStageEl.querySelector("[data-lyric-wrap]"),
    lyricLine: themeStageEl.querySelector("[data-lyric-line]"),
    lyricBase: themeStageEl.querySelector("[data-lyric-base]"),
    lyricFill: themeStageEl.querySelector("[data-lyric-fill]"),
    instrumentalTitle: themeStageEl.querySelector("[data-instrumental-title]"),
    instrumentalArtist: themeStageEl.querySelector("[data-instrumental-artist]"),
    sfPlateLabel: themeStageEl.querySelector("[data-sf-plate-label]"),
    vfdLabel: themeStageEl.querySelector("[data-vfd-label]"),
    dockStage: themeStageEl.querySelector("[data-dock-stage]"),
    dockStrip: themeStageEl.querySelector("[data-dock-strip]"),
    trackProgress: themeStageEl.querySelector("[data-track-progress]"),
    progressFill: themeStageEl.querySelector("[data-progress-fill]"),
    progressCarrier: themeStageEl.querySelector("[data-progress-carrier]"),
    vfdSegs: Array.from(themeStageEl.querySelectorAll("[data-vfd-seg]")),
    tonearm: themeStageEl.querySelector("[data-tonearm]"),
    trackTimeEls: Array.from(themeStageEl.querySelectorAll("[data-track-time]")),
    clockHhEls: Array.from(themeStageEl.querySelectorAll("[data-clock-hh]")),
    clockMmEls: Array.from(themeStageEl.querySelectorAll("[data-clock-mm]")),
    clockSsEls: Array.from(themeStageEl.querySelectorAll("[data-clock-ss]")),
    clockDigits: {
      d0: Array.from(themeStageEl.querySelectorAll("[data-clock-d0]")),
      d1: Array.from(themeStageEl.querySelectorAll("[data-clock-d1]")),
      d2: Array.from(themeStageEl.querySelectorAll("[data-clock-d2]")),
      d3: Array.from(themeStageEl.querySelectorAll("[data-clock-d3]")),
      s0: Array.from(themeStageEl.querySelectorAll("[data-clock-s0]")),
      s1: Array.from(themeStageEl.querySelectorAll("[data-clock-s1]")),
    },
  };
}

function stopIslandAnimations() {
  for (const anim of islandAnims) {
    try {
      anim?.stop?.();
    } catch {
      // 忽略已结束动画的停止异常
    }
  }
  islandAnims = [];
}

function stopDockAnimation(appId) {
  const anim = dockAnims.get(appId);
  if (!anim) return;
  dockAnims.delete(appId);
  try {
    anim.stop?.();
  } catch {
    // 忽略已结束动画的停止异常
  }
}

function clearAllDockExtinguish() {
  for (const appId of Array.from(dockExtinguishTimers.keys())) {
    clearExtinguishTimers(appId);
  }
  for (const appId of Array.from(dockAnims.keys())) {
    stopDockAnimation(appId);
  }
}

function cleanupCurrentThemeResources() {
  stopLyricMotion();
  stopProgressAnimations();
  stopPomodoroProgressAnim();
  stopIslandAnimations();
  if (alertHideTimerId !== null) {
    window.clearTimeout(alertHideTimerId);
    alertHideTimerId = null;
  }
  isIslandExpanded = false;
  clearAllDockExtinguish();
  dockNodeMap.clear();
  lastLineStart = null;
  lastLyricLine = "";
  lastLyricShowing = false;
  lastLyricTrackKey = "";
  lastLyricSyncSeq = -1;
  lastTrackKey = "";
  lastTrackSyncSeq = -1;
}

function buildLiveLyricsFromCache() {
  if (!latestLyrics) return null;
  const snap = { ...latestLyrics };
  if (snap.playing && latestLyricsAt > 0) {
    const delta = Math.max(0, Math.round(performance.now() - latestLyricsAt));
    if (snap.line) {
      snap.duration_ms = Math.max(0, (snap.duration_ms || 0) - delta);
      const total = snap.line_total_ms || (snap.line_elapsed_ms || 0) + (latestLyrics.duration_ms || 0);
      snap.line_elapsed_ms = Math.min(total, (snap.line_elapsed_ms || 0) + delta);
    }
    if (snap.track_duration_ms > 0) {
      snap.track_pos_ms = Math.min(snap.track_duration_ms, (snap.track_pos_ms || 0) + delta);
    }
  }
  return snap;
}

// 只保存已挂载的主题 ID。离线启动时不缓存歌词、通知或电脑信息。
function initialTheme() {
  if (!window.DsbBridge) return "island";
  try {
    return normalizeThemeId(localStorage.getItem("dsb.theme"));
  } catch {
    return "island";
  }
}

function persistTheme(themeId) {
  if (!window.DsbBridge) return;
  try {
    localStorage.setItem("dsb.theme", normalizeThemeId(themeId));
  } catch {
    // 禁用本地存储时仍可通过电脑快照切换主题。
  }
}

function mountThemeImmediately(themeId) {
  currentTheme = normalizeThemeId(themeId);
  if (isMounted) persistTheme(currentTheme);
  cleanupCurrentThemeResources();

  themeStageEl.innerHTML = buildThemeMarkup(currentTheme);
  queryThemeDom();

  if (currentTheme === "island") {
    syncIslandGeometryImmediately();
  }
  if (currentTheme === "lange") {
    syncLangeClockHands(themeStageEl);
  }

  // 强制同步当前番茄钟状态、时钟、未读图标与实时歌词进度
  renderPomodoroChrome();
  applyClockToDom(true);
  renderDockApps(Array.from(appsMap.values()));
  updateLyrics(buildLiveLyricsFromCache(), true);
  isMounted = true;
  const remaining = alertUntil - performance.now();
  if (remaining > 0) {
    if (activeAlertId === POMODORO_ALERT_ID && activeAlertPayload) {
      showAlertBanner(activeAlertPayload, remaining);
    } else if (activeAlertId && appsMap.get(activeAlertId)?.unread && !shouldSuppressAppAlert()) {
      triggerNotificationAlert(appsMap.get(activeAlertId), remaining);
    }
  }
}

/** 优雅交叉幕暗换肤：旧皮肤先柔和沉入纯黑释放 DOM/显存，再如显影般切入新皮肤 */
function switchThemeGracefully(nextThemeId) {
  const target = normalizeThemeId(nextThemeId);
  if (target === pendingTheme) return;
  window.clearTimeout(themeTimer);
  pendingTheme = null;
  if (isMounted && target === currentTheme) {
    themeStageEl.classList.remove("is-switching");
    return;
  }
  if (!isMounted || !screenAwake) {
    mountThemeImmediately(target);
    themeStageEl.classList.remove("is-switching");
    return;
  }
  pendingTheme = target;
  themeStageEl.classList.add("is-switching");
  themeTimer = window.setTimeout(() => {
    pendingTheme = null;
    mountThemeImmediately(target);
    // 强制重排确保新皮肤从淡隐态平滑浮现
    void themeStageEl.offsetWidth;
    themeStageEl.classList.remove("is-switching");
  }, 370);
}

// ---------------- 轻量精准数字时钟（每秒按需刷文本，顺带更新离散型进度元素） ----------------

function applyClockToDom(force = false) {
  const now = new Date();
  const realHh = String(now.getHours()).padStart(2, "0");
  const realMm = String(now.getMinutes()).padStart(2, "0");
  const realSs = String(now.getSeconds()).padStart(2, "0");
  const hm = `${realHh}:${realMm}`;
  lastRealClockHm = hm;

  let hh = realHh;
  let mm = realMm;
  let ss = realSs;

  if (pomodoroState.active) {
    const liveMs = getLivePomodoroRemainingMs();
    const secLeft = pomodoroState.status === "waiting" ? 0 : Math.ceil(liveMs / 1000);
    const hasHours = secLeft >= 3600;
    if (dom.screen) dom.screen.dataset.pomoHours = hasHours ? "true" : "false";
    if (hasHours) {
      hh = String(Math.floor(secLeft / 3600)).padStart(2, "0");
      mm = String(Math.floor((secLeft % 3600) / 60)).padStart(2, "0");
      ss = String(secLeft % 60).padStart(2, "0");
    } else {
      hh = String(Math.floor(secLeft / 60)).padStart(2, "0");
      mm = String(secLeft % 60).padStart(2, "0");
      ss = "00";
    }
  } else if (dom.screen && dom.screen.dataset.pomoHours === "true") {
    dom.screen.dataset.pomoHours = "false";
  }

  if (force || hh !== lastClockHh) {
    lastClockHh = hh;
    for (const el of dom.clockHhEls || []) el.textContent = hh;
    for (const el of dom.clockDigits?.d0 || []) el.textContent = hh[0];
    for (const el of dom.clockDigits?.d1 || []) el.textContent = hh[1];
  }
  if (force || mm !== lastClockMm) {
    lastClockMm = mm;
    for (const el of dom.clockMmEls || []) el.textContent = mm;
    for (const el of dom.clockDigits?.d2 || []) el.textContent = mm[0];
    for (const el of dom.clockDigits?.d3 || []) el.textContent = mm[1];
  }
  if (force || dom.alertTime) {
    if (dom.alertTime && dom.alertTime.textContent !== hm) {
      dom.alertTime.textContent = hm;
    }
  }
  if (force || ss !== lastClockSs) {
    lastClockSs = ss;
    const secStr = `:${ss}`;
    for (const el of dom.clockSsEls || []) el.textContent = secStr;
    for (const el of dom.clockDigits?.s0 || []) el.textContent = ss[0];
    for (const el of dom.clockDigits?.s1 || []) el.textContent = ss[1];
  }

  if (currentTheme === "lange" && reduceMotion.matches) {
    syncLangeClockHands(themeStageEl);
  }
  if (currentTheme === "solari") {
    updateSolariDigits(
      themeStageEl,
      { d0: hh[0], d1: hh[1], d2: mm[0], d3: mm[1], s0: ss[0], s1: ss[1] },
      force || reduceMotion.matches
    );
  }

  // 顺带以 0 额外定时器的开销微推离散型进度（VFD 30 格灯珠、黑胶唱臂角度、时间读数）
  syncDiscreteTrackIndicators();
}

function tickClock(force = false) {
  applyClockToDom(force);
  let nextDelay;
  if (pomodoroState.active && pomodoroState.status === "running") {
    const liveMs = getLivePomodoroRemainingMs();
    const remMod = liveMs % 1000;
    nextDelay = liveMs > 0 ? (remMod === 0 ? 1000 : remMod) + 12 : 1000;
  } else {
    const now = new Date();
    nextDelay = Math.max(120, 1000 - now.getMilliseconds() + 8);
  }
  clockTimer = window.setTimeout(tickClock, nextDelay);
}

// ---------------- 通知到达动效（灵动岛弹簧 / 主题专属铭牌滑入） ----------------

function getIslandTargetPx(expanded) {
  const rem = getRemPx();
  const spec = expanded ? ISLAND_EXPANDED_REM : ISLAND_IDLE_REM;
  return {
    width: Math.round(spec.width * rem),
    height: Math.round(spec.height * rem),
    borderRadius: Math.round(spec.radius * rem),
  };
}

function syncIslandGeometryImmediately() {
  if (!dom.islandPill) return;
  const size = getIslandTargetPx(isIslandExpanded);
  dom.islandPill.style.width = `${size.width}px`;
  dom.islandPill.style.height = `${size.height}px`;
  dom.islandPill.style.borderRadius = `${size.borderRadius}px`;
}

function showAlertBanner(payload, holdMs = ALERT_HOLD_MS) {
  if (!payload || !screenAwake) return;
  activeAlertId = payload.id;
  activeAlertPayload = payload.id === POMODORO_ALERT_ID ? payload : null;
  alertUntil = performance.now() + holdMs;

  if (alertHideTimerId !== null) {
    window.clearTimeout(alertHideTimerId);
    alertHideTimerId = null;
  }

  if (dom.alertIcon) {
    dom.alertIcon.src = payload.icon_url;
    dom.alertIcon.alt = payload.name;
  }
  if (dom.alertTitle) dom.alertTitle.textContent = payload.name;
  if (dom.alertSubtitle) {
    dom.alertSubtitle.textContent = payload.subtitle || dom.defaultAlertSubtitle || "新提醒 · 等待查看";
  }
  if (dom.alertTime) dom.alertTime.textContent = lastRealClockHm || "00:00";

  // 经典灵动岛：弹簧延展回缩
  if (currentTheme === "island" && dom.islandPill) {
    dom.islandPill.style.setProperty("--island-border", hexToRgba(payload.color, 0.42));
    dom.islandPill.style.setProperty("--island-glow", hexToRgba(payload.color, 0.28));
    dom.islandPill.dataset.expanded = "true";
    dom.islandAlert?.setAttribute("aria-hidden", "false");

    const target = getIslandTargetPx(true);
    isIslandExpanded = true;
    stopIslandAnimations();

    islandAnims = [
      animate(
        dom.islandPill,
        {
          width: `${target.width}px`,
          height: `${target.height}px`,
          borderRadius: `${target.borderRadius}px`,
        },
        SPRING_EXPAND
      ),
      animate(dom.islandIdle, { opacity: 0, scale: 0.9 }, { duration: 0.16, ease: "easeOut" }),
      animate(
        dom.islandAlert,
        { opacity: [0, 1], scale: [0.94, 1], y: [4, 0] },
        { duration: 0.3, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
      ),
      animate(dom.islandGlow, { opacity: [0, 0.95, 0.48] }, { duration: 0.85, ease: "easeOut" }),
    ];

    alertHideTimerId = window.setTimeout(dismissAlert, holdMs);
    return;
  }

  // 其他主题：专属通知铭牌柔和滑入、定时后优雅隐去
  if (dom.alertBox) {
    dom.alertBox.setAttribute("aria-hidden", "false");
    dom.alertBox.classList.add("is-open");
    alertHideTimerId = window.setTimeout(dismissAlert, holdMs);
  }
}

function triggerNotificationAlert(app, holdMs = ALERT_HOLD_MS) {
  if (app) showAlertBanner({ ...app, subtitle: dom.defaultAlertSubtitle || "新提醒 · 等待查看" }, holdMs);
}

function dismissAlert(immediate = false) {
  window.clearTimeout(alertHideTimerId);
  alertHideTimerId = null;
  activeAlertId = null;
  activeAlertPayload = null;
  alertUntil = 0;
  dom.alertBox?.classList.remove("is-open");
  dom.alertBox?.setAttribute("aria-hidden", "true");
  if (!isIslandExpanded || !dom.islandPill) return;

  isIslandExpanded = false;
  dom.islandPill.dataset.expanded = "false";
  dom.islandAlert?.setAttribute("aria-hidden", "true");
  stopIslandAnimations();

  // 休眠或强制归位时直接同步复原几何与显隐，避免在隐藏场景上启动新动画
  if (immediate || !screenAwake) {
    syncIslandGeometryImmediately();
    if (dom.islandAlert) {
      dom.islandAlert.style.opacity = "0";
      dom.islandAlert.style.transform = "";
    }
    if (dom.islandGlow) dom.islandGlow.style.opacity = "0";
    if (dom.islandIdle) {
      dom.islandIdle.style.opacity = "1";
      dom.islandIdle.style.transform = "";
    }
    return;
  }

  const target = getIslandTargetPx(false);

  islandAnims = [
    animate(dom.islandAlert, { opacity: 0, scale: 0.95 }, { duration: 0.15, ease: "easeIn" }),
    animate(dom.islandGlow, { opacity: 0 }, { duration: 0.24, ease: "easeOut" }),
    animate(
      dom.islandPill,
      {
        width: `${target.width}px`,
        height: `${target.height}px`,
        borderRadius: `${target.borderRadius}px`,
      },
      SPRING_COLLAPSE
    ),
    animate(
      dom.islandIdle,
      { opacity: [0, 1], scale: [0.92, 1] },
      { duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
    ),
  ];
}

// ---------------- 底部按需通知图标区（全主题共享两段式余晖渐进熄灭） ----------------

function syncDockVisibility() {
  const hasVisible = dockNodeMap.size > 0;
  dom.dockStage?.classList.toggle("is-empty", !hasVisible);
  dom.screen?.classList.toggle("no-dock", !hasVisible);
  fitDock();
}

// 按当前主题留给图标的宽度收纳较早的未读，保留最新提醒。
function fitDock() {
  if (!dom.dockStrip || !screenAwake) return;
  const strip = dom.dockStrip;
  const slot = (currentTheme === "island" ? 4.55 : 3.22) * getRemPx();
  const capacity = Math.max(2, Math.floor(dom.dockStage.clientWidth / slot));
  // 仅统计活跃未读节点，避免正在渐灭退场的节点污染 +N 计数或导致闪烁
  const nodes = Array.from(strip.querySelectorAll(".dock-item:not(.is-extinguishing)"));
  const hidden = nodes.length > capacity ? nodes.length - capacity + 1 : 0;
  if (hidden > 0) {
    // 进入收纳态时立即清理正在退场的旧节点，防止多占槽位越界
    for (const fading of Array.from(strip.querySelectorAll(".dock-item.is-extinguishing"))) {
      const fadingId = fading.dataset.appId;
      if (fadingId) clearExtinguishTimers(fadingId);
      fading.remove();
    }
  }
  nodes.forEach((node, index) => { node.hidden = index < hidden; });
  let more = strip.querySelector(".dock-more");
  if (!hidden) {
    more?.remove();
    return;
  }
  if (!more) {
    more = document.createElement("span");
    more.className = "dock-more";
    strip.prepend(more);
  }
  more.textContent = "+" + hidden;
  more.setAttribute("aria-label", "另有 " + hidden + " 个未读应用");
}

function clearExtinguishTimers(appId) {
  stopDockAnimation(appId);
  const timers = dockExtinguishTimers.get(appId);
  if (!timers) return;
  for (const id of timers) window.clearTimeout(id);
  dockExtinguishTimers.delete(appId);
}

function createDockNode(app) {
  const item = document.createElement("div");
  item.className = "dock-item";
  item.dataset.appId = app.id;
  item.style.setProperty("--app-color", app.color);
  item.style.setProperty("--app-border", hexToRgba(app.color, 0.48));
  item.style.setProperty("--app-glow", hexToRgba(app.color, 0.24));

  const slot = document.createElement("div");
  slot.className = "dock-slot";

  const img = document.createElement("img");
  img.className = "dock-icon";
  img.src = app.icon_url;
  img.alt = app.name;
  img.loading = "eager";

  const dot = document.createElement("span");
  dot.className = "dock-dot";

  slot.appendChild(img);
  item.appendChild(slot);
  item.appendChild(dot);
  return item;
}

function renderDockApps(apps) {
  clearAllDockExtinguish();
  appsMap.clear();
  dockNodeMap.clear();
  if (dom.dockStrip) dom.dockStrip.replaceChildren();

  for (const app of apps) {
    appsMap.set(app.id, { ...app });
    if (app.unread && dom.dockStrip) {
      const node = createDockNode(app);
      dom.dockStrip.appendChild(node);
      dockNodeMap.set(app.id, node);
    }
  }
  syncDockVisibility();
}

function updateAppBadge(appId, unread, triggerIsland) {
  const app = appsMap.get(appId);
  if (!app) return;
  app.unread = Boolean(unread);

  if (!dom.dockStrip || !screenAwake) return;

  if (app.unread) {
    clearExtinguishTimers(appId);
    let node =
      dockNodeMap.get(appId) ||
      dom.dockStrip.querySelector(`.dock-item[data-app-id="${CSS.escape(appId)}"]`);

    if (!node) {
      node = createDockNode(app);
      dom.dockStrip.appendChild(node);
      dockNodeMap.set(appId, node);
      syncDockVisibility();
      dockAnims.set(
        appId,
        animate(
          node,
          { opacity: [0, 1], scale: [0.82, 1.05, 1], y: [8, 0] },
          SPRING_BADGE
        )
      );
    } else {
      dockNodeMap.set(appId, node);
      node.classList.remove("is-extinguishing", "is-collapsing");
      node.style.opacity = "";
      node.style.transform = "";
      if (node.hidden) dom.dockStrip.appendChild(node);
      syncDockVisibility();
      dockAnims.set(
        appId,
        animate(node, { opacity: 1, scale: [0.94, 1.05, 1], y: 0 }, SPRING_BADGE)
      );
    }

    if (triggerIsland && !shouldSuppressAppAlert()) {
      triggerNotificationAlert(app);
    }
    return;
  }

  if (activeAlertId === appId) dismissAlert();
  // 两段式余晖渐进熄灭 + 平滑空间收合
  const existing = dockNodeMap.get(appId);
  if (!existing) return;
  dockNodeMap.delete(appId);
  clearExtinguishTimers(appId);

  if (dom.dockStrip.querySelector(".dock-more")) {
    existing.remove();
    syncDockVisibility();
    return;
  }
  const isLastBadge = dockNodeMap.size === 0;
  existing.classList.add("is-extinguishing");

  dockAnims.set(
    appId,
    animate(
      existing,
      { opacity: 0, scale: 0.9, y: 6 },
      { delay: 0.14, duration: 0.72, ease: [0.22, 1, 0.36, 1] }
    )
  );

  const timers = [];
  if (isLastBadge) {
    timers.push(
      window.setTimeout(() => {
        if (dockNodeMap.size > 0) {
          // 最后一个图标退场途中来了新未读，平滑收合其占用宽度避免剩余图标瞬移
          existing.classList.add("is-collapsing");
        } else {
          syncDockVisibility();
        }
      }, 640)
    );
    timers.push(
      window.setTimeout(() => {
        dockExtinguishTimers.delete(appId);
        stopDockAnimation(appId);
        if (!dockNodeMap.has(appId)) existing.remove();
        fitDock();
      }, 1220)
    );
  } else {
    timers.push(
      window.setTimeout(() => existing.classList.add("is-collapsing"), 660)
    );
    timers.push(
      window.setTimeout(() => {
        dockExtinguishTimers.delete(appId);
        stopDockAnimation(appId);
        if (!dockNodeMap.has(appId)) existing.remove();
        fitDock();
      }, 1100)
    );
  }
  dockExtinguishTimers.set(appId, timers);
}

// ---------------- 统一曲目总进度驱动（纯 GPU 线性推进 + 离散元素零轮询微推） ----------------

function stopProgressAnimations() {
  if (progressFillAnim) {
    progressFillAnim.cancel();
    progressFillAnim = null;
  }
  if (progressCarrierAnim) {
    progressCarrierAnim.cancel();
    progressCarrierAnim = null;
  }
}

function syncDiscreteTrackIndicators() {
  const valid = trackPlaying && trackDurationMs > 1000;
  const posMs = currentTrackPosMs();
  const ratio = valid ? Math.max(0, Math.min(1, posMs / trackDurationMs)) : 0;

  // 1. 辉光管 VFD 30 格模拟电平灯
  if (dom.vfdSegs && dom.vfdSegs.length) {
    const lit = valid ? Math.round(ratio * dom.vfdSegs.length) : 0;
    for (let i = 0; i < dom.vfdSegs.length; i += 1) {
      dom.vfdSegs[i].classList.toggle("is-lit", i < lit);
    }
  }

  // 2. 歌剧院黑胶镀金 S 形唱臂（听歌落针 20°->39°，暂停抬起归位 2°）
  if (dom.tonearm) {
    const deg = trackPlaying ? (20 + ratio * 19).toFixed(1) : "2";
    dom.tonearm.style.transform = `rotate(${deg}deg)`;
  }

  // 3. 辉光管 VFD、徕卡光学与麦景图功放时间戳
  if (dom.trackTimeEls && dom.trackTimeEls.length) {
    let text;
    if (currentTheme === "leica") {
      text = valid ? `T ${formatMs(posMs)} / ${formatMs(trackDurationMs)}` : "T --:--";
    } else if (currentTheme === "mcintosh") {
      text = valid
        ? `OUTPUT · ${formatMs(posMs)} / ${formatMs(trackDurationMs)}`
        : trackPlaying
          ? "OUTPUT · ACTIVE"
          : "OUTPUT · STANDBY";
    } else if (currentTheme === "solari") {
      text = valid
        ? `${formatMs(posMs)} / ${formatMs(trackDurationMs)}`
        : trackPlaying
          ? "ON AIR"
          : "ON TIME";
    } else {
      text = valid ? `${formatMs(posMs)} / ${formatMs(trackDurationMs)}` : "--:--";
    }
    for (const el of dom.trackTimeEls) {
      if (el.textContent !== text) el.textContent = text;
    }
  }
}

function syncTrackProgress(playing, trackPosMs, durationMs, trackKey, syncSeq, forceResync) {
  const sameDuration = durationMs === trackDurationMs;
  trackPlaying = Boolean(playing);
  trackDurationMs =
    typeof durationMs === "number" && Number.isFinite(durationMs) && durationMs > 1000
      ? durationMs
      : 0;
  trackBasePosMs =
    typeof trackPosMs === "number" && Number.isFinite(trackPosMs) && trackPosMs > 0
      ? Math.min(trackDurationMs || trackPosMs, trackPosMs)
      : 0;
  trackSyncedAt = performance.now();

  syncDiscreteTrackIndicators();

  const validDuration = trackPlaying && trackDurationMs > 1000;
  if (!validDuration) {
    stopProgressAnimations();
    lastTrackKey = "";
    lastTrackSyncSeq = syncSeq;
    dom.trackProgress?.classList.remove("is-active");
    if (dom.progressFill) dom.progressFill.style.transform = "scaleX(0)";
    if (dom.progressCarrier) dom.progressCarrier.style.transform = "translateX(0%)";
    return;
  }

  dom.trackProgress?.classList.add("is-active");

  const sameTrack = trackKey === lastTrackKey;
  const sameSeq = syncSeq === lastTrackSyncSeq;
  if (sameTrack && sameSeq && sameDuration && !forceResync && progressFillAnim) {
    return;
  }

  lastTrackKey = trackKey;
  lastTrackSyncSeq = syncSeq;
  stopProgressAnimations();

  const startRatio = Math.max(0, Math.min(1, trackBasePosMs / trackDurationMs));
  const remainMs = Math.max(0, trackDurationMs - trackBasePosMs);

  if (remainMs <= 80 || startRatio >= 0.998) {
    if (dom.progressFill) dom.progressFill.style.transform = "scaleX(1)";
    if (dom.progressCarrier) dom.progressCarrier.style.transform = "translateX(100%)";
    return;
  }

  if (dom.progressFill) {
    const startScale = `scaleX(${startRatio.toFixed(4)})`;
    dom.progressFill.style.transform = startScale;
    progressFillAnim = dom.progressFill.animate(
      [{ transform: startScale }, { transform: "scaleX(1)" }],
      { duration: remainMs, easing: "linear", fill: "forwards" }
    );
  }

  if (dom.progressCarrier) {
    const startShift = `translateX(${(startRatio * 100).toFixed(3)}%)`;
    dom.progressCarrier.style.transform = startShift;
    progressCarrierAnim = dom.progressCarrier.animate(
      [{ transform: startShift }, { transform: "translateX(100%)" }],
      { duration: remainMs, easing: "linear", fill: "forwards" }
    );
  }
}

// ---------------- 统一单行歌词引擎（纯 CSS 柔光羽化 + 超长句平滑滚动） ----------------

function stopLyricMotion() {
  if (lyricScrollAnim) {
    lyricScrollAnim.stop();
    lyricScrollAnim = null;
  }
  if (lyricEnterAnim) {
    lyricEnterAnim.stop();
    lyricEnterAnim = null;
  }
  if (dom.lyricFill) {
    dom.lyricFill.style.animation = "none";
  }
}

function setLyricMaskPos(pctStr) {
  if (!dom.lyricFill) return;
  dom.lyricFill.style.webkitMaskPosition = `${pctStr} 0%`;
  dom.lyricFill.style.maskPosition = `${pctStr} 0%`;
}

function startLyricPlaybackMotion(durationMs, lineTotalMs = 0, lineElapsedMs = 0) {
  stopLyricMotion();
  if (!dom.lyricWrap || !dom.lyricLine || !dom.lyricFill) return;

  dom.lyricWrap.classList.remove("is-marquee");
  dom.lyricLine.style.transform = "";
  setLyricMaskPos("100%");

  if (!lastLyricShowing || !lastLyricLine) return;

  const fallbackMs = Math.max(3200, lastLyricLine.length * 220);
  const safeElapsedMs = Number.isFinite(lineElapsedMs) && lineElapsedMs > 0 ? lineElapsedMs : 0;
  const safeDurationMs = Number.isFinite(durationMs) && durationMs > 0 ? durationMs : 0;
  const safeTotalMs =
    Number.isFinite(lineTotalMs) && lineTotalMs > 400
      ? lineTotalMs
      : safeDurationMs > 400
        ? safeDurationMs + safeElapsedMs
        : fallbackMs;

  const clampedElapsedMs = Math.min(safeTotalMs, safeElapsedMs);
  const remainMs = safeDurationMs > 0 ? safeDurationMs : Math.max(0, safeTotalMs - clampedElapsedMs);
  const effectiveTotalMs = Math.max(200, clampedElapsedMs + remainMs);
  const startRatio = Math.max(0, Math.min(1, clampedElapsedMs / effectiveTotalMs));

  // 1. 柔光羽化遮罩扫亮（全版本 Android WebView Chromium 114 原生兼容）
  if (remainMs <= 80 || startRatio >= 0.995) {
    setLyricMaskPos("0%");
  } else {
    void dom.lyricFill.offsetWidth;
    const totalAnimSec = (effectiveTotalMs / 1000).toFixed(3);
    const delayStr = clampedElapsedMs > 0 ? `-${(clampedElapsedMs / 1000).toFixed(3)}s` : "0s";
    dom.lyricFill.style.animation = `lyricMaskSweep ${totalAnimSec}s linear ${delayStr} 1 forwards`;
  }

  // 2. 若本句超出可视宽度，按句内已播比例平滑水平滚出后半句
  const padFactor = dom.lyricWrap.classList.contains("is-left-stage") ? 2 : 7;
  const padPx = Math.round(getRemPx() * padFactor);
  const visibleWidth = dom.lyricWrap.clientWidth - padPx;
  const contentWidth = dom.lyricLine.scrollWidth;
  if (visibleWidth <= 0 || contentWidth <= visibleWidth) return;

  const overflowPx = Math.ceil(contentWidth - visibleWidth);
  dom.lyricWrap.classList.add("is-marquee");

  const totalSec = Math.max(1.2, safeTotalMs / 1000);
  const elapsedSec = clampedElapsedMs / 1000;
  const leadDelaySec = Math.min(0.9, totalSec * 0.18);
  const tailHoldSec = Math.min(0.6, totalSec * 0.14);
  const scrollSec = Math.max(0.8, totalSec - leadDelaySec - tailHoldSec);
  const scrollEndSec = leadDelaySec + scrollSec;

  if (elapsedSec >= scrollEndSec) {
    dom.lyricLine.style.transform = `translateX(${-overflowPx}px)`;
  } else if (elapsedSec <= leadDelaySec) {
    lyricScrollAnim = animate(
      dom.lyricLine,
      { x: [0, -overflowPx] },
      { delay: Math.max(0, leadDelaySec - elapsedSec), duration: scrollSec, ease: "linear" }
    );
  } else {
    const scrollProgress = Math.max(0, Math.min(1, (elapsedSec - leadDelaySec) / scrollSec));
    const startX = -Math.round(overflowPx * scrollProgress);
    const remainScrollSec = Math.max(0.15, scrollEndSec - elapsedSec);
    lyricScrollAnim = animate(
      dom.lyricLine,
      { x: [startX, -overflowPx] },
      { duration: remainScrollSec, ease: "linear" }
    );
  }
}

function updateLyrics(lyrics, forceResync = false) {
  latestLyrics = lyrics ? { ...lyrics } : null;
  latestLyricsAt = performance.now();
  if (!screenAwake) return;

  const playing = Boolean(lyrics && lyrics.playing);
  const instrumental = Boolean(lyrics && lyrics.instrumental);
  const line = lyrics && typeof lyrics.line === "string" ? lyrics.line.trim() : "";
  const title = lyrics && typeof lyrics.title === "string" ? lyrics.title : "";
  const artist = lyrics && typeof lyrics.artist === "string" ? lyrics.artist : "";
  const durationMs =
    lyrics && typeof lyrics.duration_ms === "number" && Number.isFinite(lyrics.duration_ms)
      ? lyrics.duration_ms
      : 0;
  const lineTotalMs =
    lyrics && typeof lyrics.line_total_ms === "number" && Number.isFinite(lyrics.line_total_ms)
      ? lyrics.line_total_ms
      : 0;
  const lineElapsedMs =
    lyrics && typeof lyrics.line_elapsed_ms === "number" && Number.isFinite(lyrics.line_elapsed_ms)
      ? lyrics.line_elapsed_ms
      : 0;
  const trackPosMs =
    lyrics && typeof lyrics.track_pos_ms === "number" && Number.isFinite(lyrics.track_pos_ms)
      ? lyrics.track_pos_ms
      : 0;
  const trackDurMs =
    lyrics && typeof lyrics.track_duration_ms === "number" && Number.isFinite(lyrics.track_duration_ms)
      ? lyrics.track_duration_ms
      : 0;
  const syncSeq =
    lyrics && typeof lyrics.sync_seq === "number" && Number.isFinite(lyrics.sync_seq)
      ? lyrics.sync_seq
      : 0;

  const shouldShowLine = playing && line.length > 0;
  const shouldShowPlaque = playing && !shouldShowLine && instrumental;

  const musicFlag = playing ? "true" : "false";
  if (dom.screen) {
    dom.screen.dataset.music = musicFlag;
    dom.screen.dataset.instrumental = shouldShowPlaque ? "true" : "false";
  }
  if (dom.islandPill) dom.islandPill.dataset.music = musicFlag;

  if (dom.sfPlateLabel) {
    dom.sfPlateLabel.textContent = shouldShowPlaque ? "TRACK · INSTRUMENTAL" : "TRACK · LYRIC FLAP";
  }
  if (dom.vfdLabel) {
    dom.vfdLabel.textContent = shouldShowPlaque ? "VFD · INSTRUMENTAL" : "VFD · LINE MONITOR";
  }
  if (shouldShowPlaque) {
    const displayTitle = title.trim() || "INSTRUMENTAL";
    const displayArtist = artist.trim();
    if (dom.instrumentalTitle && dom.instrumentalTitle.textContent !== displayTitle) {
      dom.instrumentalTitle.textContent = displayTitle;
    }
    if (dom.instrumentalArtist && dom.instrumentalArtist.textContent !== displayArtist) {
      dom.instrumentalArtist.textContent = displayArtist;
    }
  }

  const trackKey = title + "|" + artist;
  const trackChanged = lastLyricTrackKey !== trackKey;
  syncTrackProgress(playing, trackPosMs, trackDurMs, trackKey, syncSeq, forceResync);

  if (!shouldShowLine) {
    lastLyricShowing = false;
    lastLineStart = null;
    lastLyricLine = "";
    if (!playing) lastLyricTrackKey = "";
    lastLyricDurationMs = 0;
    lastLyricTotalMs = 0;
    lastLyricElapsedMs = 0;
    lastLyricSyncedAt = 0;
    lastLyricSyncSeq = syncSeq;
    stopLyricMotion();

    if (dom.lyricBase) dom.lyricBase.textContent = "";
    if (dom.lyricFill) dom.lyricFill.textContent = "";
    if (currentTheme === "island") {
      if (shouldShowPlaque) {
        dom.lyricStage?.classList.remove("is-collapsed");
        dom.screen?.classList.remove("no-lyrics");
      } else {
        dom.lyricStage?.classList.add("is-collapsed");
        dom.screen?.classList.add("no-lyrics");
      }
    }
    return;
  }

  if (currentTheme === "island") {
    dom.lyricStage?.classList.remove("is-collapsed");
    dom.screen?.classList.remove("no-lyrics");
  }

  lastLyricShowing = true;
  lastLyricTrackKey = trackKey;
  const start = lyrics.line_start_ms ?? null;
  const lineChanged = line !== lastLyricLine || start !== lastLineStart || trackChanged;
  lastLineStart = start;
  const seqChanged = syncSeq !== lastLyricSyncSeq;

  if (lineChanged || seqChanged || forceResync) {
    lastLyricLine = line;
    lastLyricDurationMs = durationMs;
    lastLyricTotalMs = lineTotalMs;
    lastLyricElapsedMs = lineElapsedMs;
    lastLyricSyncedAt = performance.now();
    lastLyricSyncSeq = syncSeq;

    stopLyricMotion();
    if (dom.lyricBase) dom.lyricBase.textContent = line;
    if (dom.lyricFill) dom.lyricFill.textContent = line;
    startLyricPlaybackMotion(durationMs, lineTotalMs, lineElapsedMs);

    if (lineChanged && dom.lyricWrap) {
      lyricEnterAnim = animate(
        dom.lyricWrap,
        { opacity: [0, 1], y: [12, 0] },
        { duration: 0.42, ease: [0.22, 1, 0.36, 1] }
      );
    }
  }
}

// ---------------- WebSocket 事件驱动通道 ----------------

function clearWsHeartbeat() {
  if (wsHeartbeatTimerId !== null) {
    window.clearTimeout(wsHeartbeatTimerId);
    wsHeartbeatTimerId = null;
  }
}

function resetWsHeartbeat(socket) {
  clearWsHeartbeat();
  wsHeartbeatTimerId = window.setTimeout(() => {
    if (wsSocket === socket && socket.readyState === WebSocket.OPEN) {
      socket.close();
    }
  }, WS_HEARTBEAT_TIMEOUT_MS);
}

let sleepVeilEl = null;

function setScreenAwake(awake) {
  if (screenAwake === awake) return;
  screenAwake = awake;
  document.body.classList.toggle("is-sleeping", !awake);
  window.clearTimeout(clockTimer);
  clockTimer = null;
  if (!awake) {
    if (pendingTheme) {
      // 休眠前立刻完成待切主题并落盘，避免熄屏期间悬空定时器操作 DOM
      window.clearTimeout(themeTimer);
      const next = pendingTheme;
      pendingTheme = null;
      mountThemeImmediately(next);
      themeStageEl.classList.remove("is-switching");
    }
    dismissAlert(true);
    clearAllDockExtinguish();
    stopLyricMotion();
    stopProgressAnimations();
    stopPomodoroProgressAnim();
  } else {
    if (currentTheme === "lange") syncLangeClockHands(themeStageEl);
    renderDockApps(Array.from(appsMap.values()));
    updateLyrics(buildLiveLyricsFromCache(), true);
    renderPomodoroChrome();
    tickClock(true);
    flushPendingPomodoroAlert();
  }
  if (!sleepVeilEl) {
    sleepVeilEl = document.createElement("div");
    sleepVeilEl.className = "screen-sleep-veil";
    sleepVeilEl.setAttribute("aria-hidden", "true");
    document.body.appendChild(sleepVeilEl);
  }
  sleepVeilEl.classList.toggle("is-sleeping", !awake);
  if (window.DsbBridge && typeof window.DsbBridge.onScreenPower === "function") {
    try {
      window.DsbBridge.onScreenPower(Boolean(awake));
    } catch {
      // 忽略原生桥未实现时的异常
    }
  }
}

function isDuplicateCrossChannelBadge(appId, unread, triggerIsland, source) {
  const now = performance.now();
  const prev = recentBadges.get(appId);
  const nextUnread = Boolean(unread);
  const nextTrigger = Boolean(triggerIsland);
  if (
    prev &&
    prev.source !== source &&
    prev.unread === nextUnread &&
    prev.trigger === nextTrigger &&
    now - prev.at < CROSS_CHANNEL_DEDUP_MS
  ) {
    // 单条跨通道广播副本最多去重一次，消耗令牌以免误拦紧随其后的同通道新提醒
    recentBadges.delete(appId);
    return true;
  }
  recentBadges.set(appId, { unread: nextUnread, trigger: nextTrigger, source, at: now });
  return false;
}

function handleServerMessage(raw, source = "ws") {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }

  if (!msg || typeof msg !== "object") return;
  switch (msg.type) {
    case "ping":
      break;
    case "screen_power":
      setScreenAwake(Boolean(msg.awake));
      break;
    case "init_state": {
      if (source === "ws" && wsSocket && window.DsbBridge?.onUsbConnection) {
        window.DsbBridge.onUsbConnection(true);
      }
      if (Array.isArray(msg.apps)) {
        appsMap.clear();
        for (const app of msg.apps) appsMap.set(app.id, { ...app });
      }
      latestLyrics = msg.lyrics ? { ...msg.lyrics } : null;
      latestLyricsAt = performance.now();
      if (activeAlertId && activeAlertId !== POMODORO_ALERT_ID && !appsMap.get(activeAlertId)?.unread) dismissAlert();
      const targetTheme = normalizeThemeId(msg.theme || currentTheme);
      if (msg.theme && targetTheme === currentTheme) {
        // 即使服务端主题与初始回退一致，也将规范 ID 落盘清洗可能损坏的离线缓存
        persistTheme(targetTheme);
      }
      if (msg.awake === false) setScreenAwake(false);
      const nextPomo = normalizePomodoro(msg.pomodoro ?? null);
      // 唤醒前先同步最新番茄快照，避免 setScreenAwake(true) 误补弹已过期的锁屏提醒
      const waking = !screenAwake && msg.awake === true;
      if (waking) {
        pomodoroState = nextPomo;
        pomodoroSyncedAt = performance.now();
        syncAlertSeqCursor(nextPomo, true);
      }
      switchThemeGracefully(targetTheme);
      if (waking) setScreenAwake(true);
      if (!pendingTheme && screenAwake && !waking) {
        renderDockApps(Array.from(appsMap.values()));
        updateLyrics(msg.lyrics || null, true);
      }
      applyPomodoroState(nextPomo, { fromInit: true });
      break;
    }
    case "pomodoro_update":
      applyPomodoroState(msg.pomodoro ?? null);
      break;
    case "theme_update":
      if (msg.theme) {
        const targetTheme = normalizeThemeId(msg.theme);
        if (targetTheme === currentTheme) persistTheme(targetTheme);
        switchThemeGracefully(targetTheme);
      }
      break;
    case "app_badge":
      if (isDuplicateCrossChannelBadge(msg.app_id, msg.unread, msg.trigger_island, source)) {
        break;
      }
      updateAppBadge(msg.app_id, msg.unread, Boolean(msg.trigger_island));
      break;
    case "lyric_update":
      updateLyrics(msg, false);
      break;
    default:
      break;
  }
}

function connectWebSocket() {
  if (bluetoothActive) return;
  if (wsReconnectTimerId !== null) {
    window.clearTimeout(wsReconnectTimerId);
    wsReconnectTimerId = null;
  }
  if (
    wsSocket &&
    (wsSocket.readyState === WebSocket.OPEN || wsSocket.readyState === WebSocket.CONNECTING)
  ) {
    return;
  }

  const protocol = location.protocol === "https:" ? "wss:" : "ws:";
  const host = location.host || "127.0.0.1:8765";
  const wsUrl = window.DsbBridge ? "ws://127.0.0.1:8765/ws?client=usb" : `${protocol}//${host}/ws`;

  let socket;
  try {
    socket = new WebSocket(wsUrl);
  } catch {
    scheduleReconnect();
    return;
  }
  wsSocket = socket;

  socket.addEventListener("open", () => {
    if (wsSocket !== socket) return;
    wsReconnectDelay = 1500;
    resetWsHeartbeat(socket);
  });

  socket.addEventListener("message", (event) => {
    if (wsSocket !== socket) return;
    resetWsHeartbeat(socket);
    handleServerMessage(event.data, "ws");
  });

  socket.addEventListener("close", () => {
    if (wsSocket !== socket) return;
    clearWsHeartbeat();
    wsSocket = null;
    window.DsbBridge?.onUsbConnection?.(false);
    scheduleReconnect();
  });

  socket.addEventListener("error", () => {
    if (wsSocket !== socket) return;
    socket.close();
  });
}

function scheduleReconnect() {
  if (bluetoothActive || wsReconnectTimerId !== null) return;
  const delay = wsReconnectDelay;
  wsReconnectDelay = Math.min(5000, Math.round(wsReconnectDelay * 1.5));
  wsReconnectTimerId = window.setTimeout(() => {
    wsReconnectTimerId = null;
    connectWebSocket();
  }, delay);
}

// ---------------- 初始化入口 ----------------

function bootstrap() {
  for (const app of FALLBACK_APPS) {
    appsMap.set(app.id, { ...app });
  }
  const preview = !window.DsbBridge && window.parent !== window && new URLSearchParams(location.search).has("preview");
  mountThemeImmediately(initialTheme());
  tickClock();

  window.addEventListener("resize", () => {
    if (!screenAwake) return;
    syncIslandGeometryImmediately();
    fitDock();
    if (lastLyricShowing && lastLyricLine) {
      const deltaMs =
        lastLyricSyncedAt > 0 ? Math.max(0, Math.round(performance.now() - lastLyricSyncedAt)) : 0;
      startLyricPlaybackMotion(
        Math.max(0, lastLyricDurationMs - deltaMs),
        lastLyricTotalMs,
        lastLyricElapsedMs + deltaMs
      );
    }
  });

  reduceMotion.addEventListener("change", () => {
    if (currentTheme === "lange") syncLangeClockHands(themeStageEl);
    syncPomodoroProgressAnim();
  });

  if (preview) {
    // 管理台预览使用同一套渲染器和本地样例，不接入真实通知通道。
    window.addEventListener("message", ({ origin, source, data }) => {
      if (origin !== location.origin || source !== window.parent || data?.type !== "preview") return;
      setScreenAwake(data.visible !== false);
      if (!screenAwake) return;
      dismissAlert();
      if (normalizeThemeId(data.theme) !== currentTheme) mountThemeImmediately(data.theme);
      applyPomodoroState(
        data.mode === "pomodoro"
          ? {
              active: true, status: "running", phase: "focus", next_phase: "short_break",
              cycle: 1, total_cycles: 4, remaining_ms: 1475000, total_ms: 1500000, label: "深度专注",
            }
          : null,
        { preview: true }
      );
      renderDockApps(FALLBACK_APPS);
      const playing = data.mode === "lyrics" || data.mode === "music";
      updateLyrics({
        playing, instrumental: data.mode === "music", title: "星河入梦", artist: "夜航乐团",
        line: data.mode === "lyrics" ? "灯火越过山海，落在你窗前" : "",
        duration_ms: 9000, line_total_ms: 9000, track_duration_ms: 240000, track_pos_ms: 89000,
      }, true);
      if (data.mode === "alert") updateAppBadge("wechat", true, true);
    });
    return;
  }

  // 手机解锁亮屏或 WebView 回到前台时，立刻校对时钟与机械指针并请求实时快照
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (screenAwake) {
      if (currentTheme === "lange") {
        syncLangeClockHands(themeStageEl);
      }
      window.clearTimeout(clockTimer);
      tickClock();
    }
    if (window.DsbBridge && (bluetoothActive || !window.DsbBridge.onUsbConnection)) {
      try {
        window.DsbBridge.requestSync();
      } catch {
        // 蓝牙暂未连接时静默等待自动重连
      }
      return;
    }
    if (wsSocket && wsSocket.readyState === WebSocket.OPEN) {
      try {
        wsSocket.send("sync");
      } catch {
        wsSocket.close();
      }
    } else {
      wsReconnectDelay = 1500;
      connectWebSocket();
    }
  });

  // 蓝牙优先，短暂断开后允许新版手机壳尝试 USB 回环通道。任一时刻只接收一路数据。
  if (window.DsbBridge) {
    window.__dsbBluetooth = (connected) => {
      bluetoothActive = Boolean(connected);
      if (!bluetoothActive) {
        if (window.DsbBridge.onUsbConnection && !wsSocket) scheduleReconnect();
        return;
      }
      window.clearTimeout(wsReconnectTimerId);
      wsReconnectTimerId = null;
      wsReconnectDelay = 1500;
      clearWsHeartbeat();
      const previous = wsSocket;
      wsSocket = null;
      previous?.close();
      window.DsbBridge.onUsbConnection?.(false);
    };
    window.__dsbOnMessage = (payload) => {
      if (window.DsbBridge.onUsbConnection && !bluetoothActive) return;
      if (typeof payload === "string") {
        handleServerMessage(payload, "bt");
      }
    };
    if (typeof window.DsbBridge.onWebReady === "function") {
      try {
        window.DsbBridge.onWebReady();
      } catch {
        // 忽略桥接初始化异常
      }
    }
  } else {
    connectWebSocket();
  }
}

bootstrap();
