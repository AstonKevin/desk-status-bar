import { animate } from "motion";
import "./style.css";

// ---------------- 动效参数（对齐 DESIGN.md） ----------------

const SPRING_EXPAND = { type: "spring", stiffness: 360, damping: 28, mass: 0.9 };
const SPRING_COLLAPSE = { type: "spring", stiffness: 320, damping: 32, mass: 0.95 };
const SPRING_BADGE = { type: "spring", stiffness: 420, damping: 30, mass: 0.8 };
const ISLAND_HOLD_MS = 3200;

// 灵动岛几何尺寸（单位 rem，1rem = 1600x720 设计稿中的 16px）
const ISLAND_IDLE_REM = { width: 17.5, height: 5.5, radius: 2.75 };
const ISLAND_EXPANDED_REM = { width: 35, height: 7.25, radius: 3.625 };

// 离线默认占位列表（后端未连上前仍保持干净结构）
const FALLBACK_APPS = [
  { id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: false },
  { id: "qq", name: "QQ", icon_url: "/icons/qq.svg", color: "#12B7F5", unread: false },
  { id: "antigravity", name: "Antigravity", icon_url: "/icons/antigravity.svg", color: "#3186FF", unread: false },
  { id: "gemini", name: "Gemini", icon_url: "/icons/gemini.svg", color: "#4285F4", unread: false },
  { id: "claude", name: "Claude", icon_url: "/icons/claude.svg", color: "#D97757", unread: false },
  { id: "openai", name: "OpenAI", icon_url: "/icons/openai.svg", color: "#E5E5EA", unread: false },
];

// ---------------- DOM 引用 ----------------

const screenEl = document.getElementById("screen");
const islandPillEl = document.getElementById("island-pill");
const islandGlowEl = document.getElementById("island-glow");
const islandIdleEl = document.getElementById("island-idle");
const islandAlertEl = document.getElementById("island-alert");
const clockHmEl = document.getElementById("clock-hm");
const clockSecEl = document.getElementById("clock-sec");
const alertIconEl = document.getElementById("alert-icon");
const alertTitleEl = document.getElementById("alert-title");
const alertSubtitleEl = document.getElementById("alert-subtitle");
const alertTimeEl = document.getElementById("alert-time");
const lyricStageEl = document.getElementById("lyric-stage");
const lyricWrapEl = document.querySelector(".lyric-line-wrap");
const lyricLineEl = document.getElementById("lyric-line");
const lyricBaseEl = document.getElementById("lyric-base");
const lyricFillEl = document.getElementById("lyric-fill");
const dockStageEl = document.querySelector(".dock-stage");
const dockStripEl = document.getElementById("dock-strip");

// ---------------- 运行状态 ----------------

const appsMap = new Map();
const dockNodeMap = new Map();

let isIslandExpanded = false;
let collapseTimerId = null;
let lastHmText = "";
let lastSecText = "";
let lastLyricLine = "";
let lastLyricPlaying = false;
let lastLyricDurationMs = 0;
let lyricTransitionSeq = 0;
let lyricScrollAnim = null;
let lyricSweepAnim = null;
let wsReconnectDelay = 1500;

// ---------------- 工具函数 ----------------

/** 获取当前根元素 1rem 对应的实际 CSS 像素值 */
function getRemPx() {
  const value = parseFloat(getComputedStyle(document.documentElement).fontSize);
  return Number.isFinite(value) && value > 0 ? value : 16;
}

/** 将 #RRGGBB 颜色转换为 rgba()，避免旧版 Android WebView 不支持 color-mix */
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

/** 精确到秒边界的轻量数字时钟（不空转、仅在字符变化时写 DOM） */
function tickClock() {
  const now = new Date();
  const hh = String(now.getHours()).padStart(2, "0");
  const mm = String(now.getMinutes()).padStart(2, "0");
  const ss = String(now.getSeconds()).padStart(2, "0");
  const hm = `${hh}:${mm}`;
  const sec = `:${ss}`;

  if (hm !== lastHmText) {
    lastHmText = hm;
    clockHmEl.textContent = hm;
    alertTimeEl.textContent = hm;
  }
  if (sec !== lastSecText) {
    lastSecText = sec;
    clockSecEl.textContent = sec;
  }

  const nextDelay = Math.max(120, 1000 - now.getMilliseconds() + 8);
  window.setTimeout(tickClock, nextDelay);
}

// ---------------- 灵动岛弹簧动效控制 ----------------

function getIslandTargetPx(expanded) {
  const rem = getRemPx();
  const spec = expanded ? ISLAND_EXPANDED_REM : ISLAND_IDLE_REM;
  return {
    width: Math.round(spec.width * rem),
    height: Math.round(spec.height * rem),
    borderRadius: Math.round(spec.radius * rem),
  };
}

/** 视口尺寸变更时静默对齐胶囊几何尺寸，避免横竖屏切换错位 */
function syncIslandGeometryImmediately() {
  const size = getIslandTargetPx(isIslandExpanded);
  islandPillEl.style.width = `${size.width}px`;
  islandPillEl.style.height = `${size.height}px`;
  islandPillEl.style.borderRadius = `${size.borderRadius}px`;
}

/** 触发展开灵动岛，展示提醒后自动弹簧回缩（无声、无震动） */
function triggerDynamicIsland(app) {
  if (!app) return;

  if (collapseTimerId !== null) {
    window.clearTimeout(collapseTimerId);
    collapseTimerId = null;
  }

  // 更新提醒内容与克制主题微光色
  alertIconEl.src = app.icon_url;
  alertIconEl.alt = app.name;
  alertTitleEl.textContent = app.name;
  alertSubtitleEl.textContent = "新提醒 · 等待查看";
  alertTimeEl.textContent = lastHmText || "00:00";

  islandPillEl.style.setProperty("--island-border", hexToRgba(app.color, 0.42));
  islandPillEl.style.setProperty("--island-glow", hexToRgba(app.color, 0.28));
  islandPillEl.dataset.expanded = "true";
  islandAlertEl.setAttribute("aria-hidden", "false");

  const target = getIslandTargetPx(true);
  isIslandExpanded = true;

  // 胶囊主体弹簧延展
  animate(
    islandPillEl,
    {
      width: `${target.width}px`,
      height: `${target.height}px`,
      borderRadius: `${target.borderRadius}px`,
    },
    SPRING_EXPAND
  );

  // 静默时间淡出，提醒内容浮现
  animate(islandIdleEl, { opacity: 0, scale: 0.9 }, { duration: 0.16, ease: "easeOut" });
  animate(
    islandAlertEl,
    { opacity: [0, 1], scale: [0.94, 1], y: [4, 0] },
    { duration: 0.3, delay: 0.06, ease: [0.22, 1, 0.36, 1] }
  );

  // 胶囊边缘克制微光呼吸一次
  animate(islandGlowEl, { opacity: [0, 0.95, 0.48] }, { duration: 0.85, ease: "easeOut" });

  collapseTimerId = window.setTimeout(collapseDynamicIsland, ISLAND_HOLD_MS);
}

/** 平滑回缩灵动岛至常驻时间胶囊 */
function collapseDynamicIsland() {
  collapseTimerId = null;
  if (!isIslandExpanded) return;

  isIslandExpanded = false;
  islandPillEl.dataset.expanded = "false";
  islandAlertEl.setAttribute("aria-hidden", "true");

  const target = getIslandTargetPx(false);

  animate(islandAlertEl, { opacity: 0, scale: 0.95 }, { duration: 0.15, ease: "easeIn" });
  animate(islandGlowEl, { opacity: 0 }, { duration: 0.24, ease: "easeOut" });

  animate(
    islandPillEl,
    {
      width: `${target.width}px`,
      height: `${target.height}px`,
      borderRadius: `${target.borderRadius}px`,
    },
    SPRING_COLLAPSE
  );

  animate(
    islandIdleEl,
    { opacity: [0, 1], scale: [0.92, 1] },
    { duration: 0.28, delay: 0.08, ease: [0.22, 1, 0.36, 1] }
  );
}

// ---------------- 底部按需通知图标区 ----------------

function syncDockVisibility() {
  const hasVisible = dockStripEl.childElementCount > 0;
  dockStageEl.classList.toggle("is-empty", !hasVisible);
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
  appsMap.clear();
  dockNodeMap.clear();
  dockStripEl.innerHTML = "";

  for (const app of apps) {
    appsMap.set(app.id, { ...app });
    // 常规模式无通知时不展示任何常驻槽位，仅渲染当前处于未读状态的应用
    if (app.unread) {
      const node = createDockNode(app);
      dockStripEl.appendChild(node);
      dockNodeMap.set(app.id, node);
    }
  }

  syncDockVisibility();
}

function updateAppBadge(appId, unread, triggerIsland) {
  const app = appsMap.get(appId);
  if (!app) return;

  app.unread = Boolean(unread);

  if (app.unread) {
    let node = dockNodeMap.get(appId);
    if (!node) {
      node = createDockNode(app);
      dockStripEl.appendChild(node);
      dockNodeMap.set(appId, node);
      syncDockVisibility();
      animate(
        node,
        { opacity: [0, 1], scale: [0.82, 1.05, 1], y: [8, 0] },
        SPRING_BADGE
      );
    } else {
      animate(node, { scale: [0.95, 1.05, 1] }, SPRING_BADGE);
    }

    if (triggerIsland) {
      triggerDynamicIsland(app);
    }
    return;
  }

  // 切回软件窗口熄灭时，平滑淡出并从底部区域移除
  const existing = dockNodeMap.get(appId);
  if (!existing) return;
  dockNodeMap.delete(appId);

  const exitAnim = animate(
    existing,
    { opacity: 0, scale: 0.85, y: 6 },
    { duration: 0.22, ease: "easeIn" }
  );
  exitAnim.finished.then(() => {
    existing.remove();
    syncDockVisibility();
  });
}

// ---------------- QQ 音乐单行当前歌词 ----------------

function stopLyricMotion() {
  if (lyricScrollAnim) {
    lyricScrollAnim.stop();
    lyricScrollAnim = null;
  }
  if (lyricSweepAnim) {
    lyricSweepAnim.stop();
    lyricSweepAnim = null;
  }
}

/** 驱动单行歌词双色向右扫描进度，并在超长句时同步平滑滚动露出后半句 */
function startLyricPlaybackMotion(durationMs) {
  stopLyricMotion();
  lyricWrapEl.classList.remove("is-marquee");
  lyricLineEl.style.transform = "";
  lyricFillEl.style.clipPath = "inset(0 100% 0 0)";

  if (!lastLyricPlaying || !lastLyricLine) return;

  const fallbackMs = Math.max(3200, lastLyricLine.length * 220);
  const totalSec = Math.max(1.2, (durationMs > 400 ? durationMs : fallbackMs) / 1000);

  // 1. 双色进度推进：已唱部分由左向右平滑扫亮为暖香槟月白
  lyricSweepAnim = animate(
    lyricFillEl,
    { clipPath: ["inset(0 100% 0 0)", "inset(0 0% 0 0)"] },
    {
      duration: totalSec,
      ease: "linear",
    }
  );

  // 2. 若本句超出可视宽度，在扫描推进过程中同步平滑滚出后半句，让焦点保持在视野舒适区
  const padPx = Math.round(getRemPx() * 7);
  const visibleWidth = lyricWrapEl.clientWidth - padPx;
  const contentWidth = lyricLineEl.scrollWidth;
  if (visibleWidth <= 0 || contentWidth <= visibleWidth) {
    return;
  }

  const overflowPx = Math.ceil(contentWidth - visibleWidth);
  lyricWrapEl.classList.add("is-marquee");

  const leadDelaySec = Math.min(0.9, totalSec * 0.18);
  const tailHoldSec = Math.min(0.6, totalSec * 0.14);
  const scrollSec = Math.max(1.0, totalSec - leadDelaySec - tailHoldSec);

  lyricScrollAnim = animate(
    lyricLineEl,
    { x: [0, -overflowPx] },
    {
      delay: leadDelaySec,
      duration: scrollSec,
      ease: "linear",
    }
  );
}

function updateLyrics(lyrics) {
  const playing = Boolean(lyrics && lyrics.playing);
  const line = lyrics && typeof lyrics.line === "string" ? lyrics.line.trim() : "";
  const durationMs =
    lyrics && typeof lyrics.duration_ms === "number" && Number.isFinite(lyrics.duration_ms)
      ? lyrics.duration_ms
      : 0;

  const shouldShow = playing && line.length > 0;
  islandPillEl.dataset.music = shouldShow ? "true" : "false";

  if (!shouldShow) {
    const wasPlaying = lastLyricPlaying;
    lastLyricPlaying = false;
    lastLyricLine = "";
    lastLyricDurationMs = 0;
    stopLyricMotion();
    lyricTransitionSeq += 1;
    const hideSeq = lyricTransitionSeq;

    if (wasPlaying) {
      // 暂停或关闭音乐时先柔和淡出上收，再隐藏占位并让灵动岛回归居中
      const exitAnim = animate(
        lyricStageEl,
        { opacity: 0, y: -8 },
        { duration: 0.24, ease: "easeIn" }
      );
      exitAnim.finished.then(() => {
        if (hideSeq !== lyricTransitionSeq) return;
        lyricStageEl.classList.add("is-hidden");
        screenEl.classList.add("no-lyrics");
      });
    } else {
      lyricStageEl.classList.add("is-hidden");
      screenEl.classList.add("no-lyrics");
    }
    return;
  }

  lyricTransitionSeq += 1;

  if (!lastLyricPlaying) {
    lyricStageEl.classList.remove("is-hidden");
    screenEl.classList.remove("no-lyrics");
    animate(
      lyricStageEl,
      { opacity: [0, 1], y: [8, 0] },
      { duration: 0.35, ease: [0.22, 1, 0.36, 1] }
    );
  }
  lastLyricPlaying = true;

  if (line !== lastLyricLine) {
    lastLyricLine = line;
    lastLyricDurationMs = durationMs;
    stopLyricMotion();
    lyricBaseEl.textContent = line;
    lyricFillEl.textContent = line;
    startLyricPlaybackMotion(durationMs);
    // 切句淡入上浮作用在外层容器，与内层水平滚动及 clip-path 彻底隔离
    animate(
      lyricWrapEl,
      { opacity: [0, 1], y: [14, 0] },
      { duration: 0.36, ease: [0.22, 1, 0.36, 1] }
    );
  }
}

// ---------------- WebSocket 事件驱动通道 ----------------

function handleServerMessage(raw) {
  let msg;
  try {
    msg = JSON.parse(raw);
  } catch {
    return;
  }

  switch (msg.type) {
    case "init_state":
      if (Array.isArray(msg.apps)) {
        renderDockApps(msg.apps);
      }
      updateLyrics(msg.lyrics || null);
      break;
    case "app_badge":
      updateAppBadge(msg.app_id, msg.unread, Boolean(msg.trigger_island));
      break;
    case "lyric_update":
      updateLyrics(msg);
      break;
    default:
      break;
  }
}

function connectWebSocket() {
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

  socket.addEventListener("open", () => {
    wsReconnectDelay = 1500;
  });

  socket.addEventListener("message", (event) => {
    handleServerMessage(event.data);
  });

  socket.addEventListener("close", () => {
    scheduleReconnect();
  });

  socket.addEventListener("error", () => {
    socket.close();
  });
}

function scheduleReconnect() {
  window.setTimeout(connectWebSocket, wsReconnectDelay);
  wsReconnectDelay = Math.min(5000, Math.round(wsReconnectDelay * 1.5));
}

// ---------------- 初始化入口 ----------------

function bootstrap() {
  screenEl.classList.add("no-lyrics");
  renderDockApps(FALLBACK_APPS);
  syncIslandGeometryImmediately();
  tickClock();

  window.addEventListener("resize", () => {
    syncIslandGeometryImmediately();
    startLyricPlaybackMotion(lastLyricDurationMs);
  });
  connectWebSocket();
}

bootstrap();
