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
const WS_HEARTBEAT_TIMEOUT_MS = 45000;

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

const themeStageEl = document.getElementById("theme-stage");
let dom = {};

// ---------------- 全局事实状态（跨主题切换零丢失） ----------------

const appsMap = new Map();
const dockNodeMap = new Map();
const dockExtinguishTimers = new Map();

let currentTheme = "island";
let themeSwitchSeq = 0;
let isMounted = false;

let isIslandExpanded = false;
let alertHideTimerId = null;

let lastClockHh = "";
let lastClockMm = "";
let lastClockSs = "";

let latestLyrics = null;
let latestLyricsAt = 0;

let lastLyricLine = "";
let lastLyricShowing = false;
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

// ---------------- 主题挂载与电影级交叉幕暗切换 ----------------

function queryThemeDom() {
  const screen = themeStageEl.querySelector(".screen");
  dom = {
    screen,
    islandPill: themeStageEl.querySelector("#island-pill"),
    islandGlow: themeStageEl.querySelector("#island-glow"),
    islandIdle: themeStageEl.querySelector("#island-idle"),
    islandAlert: themeStageEl.querySelector("#island-alert"),
    alertBox: themeStageEl.querySelector("[data-alert-box]"),
    alertIcon: themeStageEl.querySelector("[data-alert-icon]"),
    alertTitle: themeStageEl.querySelector("[data-alert-title]"),
    alertSubtitle: themeStageEl.querySelector("[data-alert-subtitle]"),
    alertTime: themeStageEl.querySelector("[data-alert-time]"),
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

function cleanupCurrentThemeResources() {
  stopLyricMotion();
  stopProgressAnimations();
  if (alertHideTimerId !== null) {
    window.clearTimeout(alertHideTimerId);
    alertHideTimerId = null;
  }
  isIslandExpanded = false;
  for (const appId of dockExtinguishTimers.keys()) {
    clearExtinguishTimers(appId);
  }
  dockNodeMap.clear();
  lastLyricLine = "";
  lastLyricShowing = false;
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

function mountThemeImmediately(themeId) {
  currentTheme = normalizeThemeId(themeId);
  cleanupCurrentThemeResources();

  themeStageEl.innerHTML = buildThemeMarkup(currentTheme);
  queryThemeDom();

  if (currentTheme === "island") {
    syncIslandGeometryImmediately();
  }
  if (currentTheme === "lange") {
    syncLangeClockHands(themeStageEl);
  }

  // 强制同步当前时钟、未读图标与实时歌词进度
  applyClockToDom(true);
  renderDockApps(Array.from(appsMap.values()));
  updateLyrics(buildLiveLyricsFromCache(), true);
  isMounted = true;
}

/** 优雅交叉幕暗换肤：旧皮肤先柔和沉入纯黑释放 DOM/显存，再如显影般切入新皮肤 */
function switchThemeGracefully(nextThemeId) {
  const target = normalizeThemeId(nextThemeId);
  if (isMounted && target === currentTheme) return;

  if (!isMounted) {
    mountThemeImmediately(target);
    return;
  }

  themeSwitchSeq += 1;
  const mySeq = themeSwitchSeq;
  themeStageEl.classList.add("is-switching");

  window.setTimeout(() => {
    if (mySeq !== themeSwitchSeq) return;
    mountThemeImmediately(target);
    // 强制重排确保新皮肤从淡隐态平滑浮现
    void themeStageEl.offsetWidth;
    themeStageEl.classList.remove("is-switching");
  }, 370);
}

// ---------------- 轻量精准数字时钟（每秒按需刷文本，顺带更新离散型进度元素） ----------------

function applyClockToDom(force = false) {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const hm = `${hh}:${mm}`;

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

  if (currentTheme === "solari") {
    updateSolariDigits(
      themeStageEl,
      { d0: hh[0], d1: hh[1], d2: mm[0], d3: mm[1], s0: ss[0], s1: ss[1] },
      force
    );
  }

  // 顺带以 0 额外定时器的开销微推离散型进度（VFD 30 格灯珠、黑胶唱臂角度、时间读数）
  syncDiscreteTrackIndicators();
}

function tickClock() {
  applyClockToDom(false);
  const now = new Date();
  const nextDelay = Math.max(120, 1000 - now.getMilliseconds() + 8);
  window.setTimeout(tickClock, nextDelay);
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

function triggerNotificationAlert(app) {
  if (!app) return;

  if (alertHideTimerId !== null) {
    window.clearTimeout(alertHideTimerId);
    alertHideTimerId = null;
  }

  if (dom.alertIcon) {
    dom.alertIcon.src = app.icon_url;
    dom.alertIcon.alt = app.name;
  }
  if (dom.alertTitle) dom.alertTitle.textContent = app.name;
  if (dom.alertTime) dom.alertTime.textContent = `${lastClockHh || "00"}:${lastClockMm || "00"}`;

  // 经典灵动岛：弹簧延展回缩
  if (currentTheme === "island" && dom.islandPill) {
    if (dom.alertSubtitle) dom.alertSubtitle.textContent = "新提醒 · 等待查看";
    dom.islandPill.style.setProperty("--island-border", hexToRgba(app.color, 0.42));
    dom.islandPill.style.setProperty("--island-glow", hexToRgba(app.color, 0.28));
    dom.islandPill.dataset.expanded = "true";
    dom.islandAlert?.setAttribute("aria-hidden", "false");

    const target = getIslandTargetPx(true);
    isIslandExpanded = true;

    animate(
      dom.islandPill,
      {
        width: `${target.width}px`,
        height: `${target.height}px`,
        borderRadius: `${target.borderRadius}px`,
      },
      SPRING_EXPAND
    );
    animate(dom.islandIdle, { opacity: 0, scale: 0.9 }, { duration: 0.16, ease: "easeOut" });
    animate(
      dom.islandAlert,
      { opacity: [0, 1], scale: [0.94, 1], y: [4, 0] },
      { duration: 0.3, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
    );
    animate(dom.islandGlow, { opacity: [0, 0.95, 0.48] }, { duration: 0.85, ease: "easeOut" });

    alertHideTimerId = window.setTimeout(collapseDynamicIsland, ALERT_HOLD_MS);
    return;
  }

  // 其他 8 套高定主题：专属通知铭牌柔和滑入、3.2s 后优雅隐去
  if (dom.alertBox) {
    dom.alertBox.setAttribute("aria-hidden", "false");
    dom.alertBox.classList.add("is-open");
    alertHideTimerId = window.setTimeout(() => {
      alertHideTimerId = null;
      if (dom.alertBox) {
        dom.alertBox.classList.remove("is-open");
        dom.alertBox.setAttribute("aria-hidden", "true");
      }
    }, ALERT_HOLD_MS);
  }
}

function collapseDynamicIsland() {
  alertHideTimerId = null;
  if (!isIslandExpanded || !dom.islandPill) return;

  isIslandExpanded = false;
  dom.islandPill.dataset.expanded = "false";
  dom.islandAlert?.setAttribute("aria-hidden", "true");

  const target = getIslandTargetPx(false);

  animate(dom.islandAlert, { opacity: 0, scale: 0.95 }, { duration: 0.15, ease: "easeIn" });
  animate(dom.islandGlow, { opacity: 0 }, { duration: 0.24, ease: "easeOut" });
  animate(
    dom.islandPill,
    {
      width: `${target.width}px`,
      height: `${target.height}px`,
      borderRadius: `${target.borderRadius}px`,
    },
    SPRING_COLLAPSE
  );
  animate(
    dom.islandIdle,
    { opacity: [0, 1], scale: [0.92, 1] },
    { duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
  );
}

// ---------------- 底部按需通知图标区（全主题共享两段式余晖渐进熄灭） ----------------

function syncDockVisibility() {
  const hasVisible = dockNodeMap.size > 0;
  dom.dockStage?.classList.toggle("is-empty", !hasVisible);
  dom.screen?.classList.toggle("no-dock", !hasVisible);
}

function clearExtinguishTimers(appId) {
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
  for (const appId of dockExtinguishTimers.keys()) {
    clearExtinguishTimers(appId);
  }
  appsMap.clear();
  dockNodeMap.clear();
  if (dom.dockStrip) dom.dockStrip.innerHTML = "";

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

  if (!dom.dockStrip) return;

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
      animate(
        node,
        { opacity: [0, 1], scale: [0.82, 1.05, 1], y: [8, 0] },
        SPRING_BADGE
      );
    } else {
      dockNodeMap.set(appId, node);
      node.classList.remove("is-extinguishing", "is-collapsing");
      syncDockVisibility();
      animate(node, { opacity: 1, scale: [0.94, 1.05, 1], y: 0 }, SPRING_BADGE);
    }

    if (triggerIsland) {
      triggerNotificationAlert(app);
    }
    return;
  }

  // 两段式余晖渐进熄灭 + 平滑空间收合
  const existing = dockNodeMap.get(appId);
  if (!existing) return;
  dockNodeMap.delete(appId);
  clearExtinguishTimers(appId);

  const isLastBadge = dockNodeMap.size === 0;
  existing.classList.add("is-extinguishing");

  animate(
    existing,
    { opacity: 0, scale: 0.9, y: 6 },
    { delay: 0.14, duration: 0.72, ease: [0.22, 1, 0.36, 1] }
  );

  const timers = [];
  if (isLastBadge) {
    timers.push(window.setTimeout(syncDockVisibility, 640));
    timers.push(
      window.setTimeout(() => {
        dockExtinguishTimers.delete(appId);
        if (!dockNodeMap.has(appId)) existing.remove();
      }, 1220)
    );
  } else {
    timers.push(
      window.setTimeout(() => existing.classList.add("is-collapsing"), 660)
    );
    timers.push(
      window.setTimeout(() => {
        dockExtinguishTimers.delete(appId);
        if (!dockNodeMap.has(appId)) existing.remove();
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
  if (sameTrack && sameSeq && !forceResync && progressFillAnim) {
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

  syncTrackProgress(playing, trackPosMs, trackDurMs, `${title}|${artist}`, syncSeq, forceResync);

  if (!shouldShowLine) {
    lastLyricShowing = false;
    lastLyricLine = "";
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
  const lineChanged = line !== lastLyricLine;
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
      animate(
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

function handleServerMessage(raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }

  switch (msg.type) {
    case "ping":
      break;
    case "screen_power":
      setScreenAwake(Boolean(msg.awake));
      break;
    case "init_state":
      if (Array.isArray(msg.apps)) {
        appsMap.clear();
        for (const app of msg.apps) appsMap.set(app.id, { ...app });
      }
      latestLyrics = msg.lyrics ? { ...msg.lyrics } : null;
      latestLyricsAt = performance.now();
      if (msg.theme && normalizeThemeId(msg.theme) !== currentTheme) {
        switchThemeGracefully(msg.theme);
      } else {
        if (!isMounted) {
          mountThemeImmediately(msg.theme || currentTheme);
        } else {
          renderDockApps(Array.from(appsMap.values()));
          updateLyrics(msg.lyrics || null, true);
        }
      }
      break;
    case "theme_update":
      if (msg.theme) {
        switchThemeGracefully(msg.theme);
      }
      break;
    case "app_badge":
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
  const wsUrl = `${protocol}//${host}/ws`;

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
    handleServerMessage(event.data);
  });

  socket.addEventListener("close", () => {
    if (wsSocket !== socket) return;
    clearWsHeartbeat();
    wsSocket = null;
    scheduleReconnect();
  });

  socket.addEventListener("error", () => {
    if (wsSocket !== socket) return;
    socket.close();
  });
}

function scheduleReconnect() {
  if (wsReconnectTimerId !== null) return;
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
  mountThemeImmediately("island");
  tickClock();

  window.addEventListener("resize", () => {
    syncIslandGeometryImmediately();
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

  // 手机解锁亮屏或 WebView 回到前台时，立刻校对机械指针并请求实时快照
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState !== "visible") return;
    if (currentTheme === "lange") {
      syncLangeClockHands(themeStageEl);
    }
    if (window.DsbBridge && typeof window.DsbBridge.requestSync === "function") {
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

  // 检测 Android 蓝牙原生桥：存在时通过原生通道收发，不再发起本地 WebSocket
  if (window.DsbBridge) {
    window.__dsbOnMessage = (payload) => {
      if (typeof payload === "string") {
        handleServerMessage(payload);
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
