(() => {
  const PRESET_COLORS = [
    "#07C160",
    "#12B7F5",
    "#3186FF",
    "#4285F4",
    "#D97757",
    "#E5E5EA",
    "#FF9F0A",
    "#FF453A",
  ];

  // 与后端 VALID_THEMES 和副屏 web-display/src/themes.js 对齐的主题目录
  const DISPLAY_THEMES = [
    {
      id: "island",
      cat: "经典",
      name: "高定灵动岛",
      desc: "月光环绕流光切角 · 阳极金属胶囊与底部极细进度丝",
      colors: ["#141416", "#F5E6C8", "#5C677D"],
    },
    {
      id: "lange",
      cat: "典藏 01",
      name: "雪岭星盘",
      desc: "雪峰月夜 · 星图玫瑰金表盘 · 机械扫秒与湖畔灯火",
      colors: ["#06132A", "#DE9D69", "#FFEDCF"],
    },
    {
      id: "nixie",
      cat: "典藏 02",
      name: "IN-18 真空辉光电子管",
      desc: "幽灵阴极叠层 · 玻璃熔封高光 · 复古 VFD 功放歌词窗",
      colors: ["#1A0D06", "#FF8A2B", "#FFE7C2"],
    },
    {
      id: "song",
      cat: "典藏 03",
      name: "青绿江山",
      desc: "石青叠嶂 · 绢本江景与归舟 · 墨笔时刻和朱印秒数",
      colors: ["#163A39", "#A7341E", "#F4D5A0"],
    },
    {
      id: "leica",
      cat: "典藏 04",
      name: "银盐公路",
      desc: "湖岸跟拍 · 朱红跑车与湿路倒影 · 测光式进度尺",
      colors: ["#1A1A1A", "#D52218", "#D4D5D5"],
    },
    {
      id: "deco",
      cat: "器物 05",
      name: "月下潮汐",
      desc: "靛蓝海岸版画 · 灯塔扫光与银色月路 · 随浪轻摇的帆船",
      colors: ["#102846", "#FFCE91", "#FFF5D9"],
    },
    {
      id: "solari",
      cat: "器物 06",
      name: "Solari 1966 机械翻页钟",
      desc: "MoMA 馆藏工业设计 · 碳黑叶片铰链 · 3D 重力物理下翻",
      colors: ["#1A1C20", "#F25C19", "#F4F1EA"],
    },
    {
      id: "opera",
      cat: "器物 07",
      name: "歌剧院黑胶发烧沙龙",
      desc: "勃艮第天鹅绒帷幕 · 常驻 12 寸实体黑胶 · 镀金唱臂落针",
      colors: ["#4A0D1C", "#D9B36C", "#FAF0E0"],
    },
    {
      id: "mcintosh",
      cat: "器物 08",
      name: "麦景图 Hi-Fi 蓝眼功放",
      desc: "经典湖蓝双指针 VU 表头 · 黑玻翠绿铭文 · 实体铝合金旋钮",
      colors: ["#0678E8", "#18D86B", "#0A0D12"],
    },
    {
      id: "whale",
      cat: "漫游 01",
      name: "鲸歌",
      desc: "潜入一束海光，看座头鲸与鱼群从时钟旁游过",
      colors: ["#041923", "#168A99", "#ABF2E5"],
    },
    {
      id: "mesa",
      cat: "漫游 02",
      name: "赤砂列车",
      desc: "落日穿过峡谷，一首歌的时间刚好驶过整座桥",
      colors: ["#381522", "#E45032", "#FFD18B"],
    },
    {
      id: "tape",
      cat: "漫游 03",
      name: "磁带 B 面",
      desc: "把时间印在复古磁带上，播放时双轴同步转动",
      colors: ["#19191B", "#F1DDA8", "#FF6028"],
    },
    {
      id: "orbit",
      cat: "漫游 04",
      name: "环星",
      desc: "斜穿星环的冰月与纵向时标，听见遥远的行星",
      colors: ["#120D20", "#BC99E0", "#F9CEAC"],
    },
    {
      id: "rainshop",
      cat: "漫游 05",
      name: "雨夜便利店",
      desc: "像素霓虹点亮店招，听雨落在深夜的街角",
      colors: ["#101938", "#70F7ED", "#FF8058"],
    },
    {
      id: "airmail",
      cat: "漫游 06",
      name: "云端邮航",
      desc: "飞艇掠过浮岛，红色邮机沿着一首歌的航线飞行",
      colors: ["#236584", "#E75836", "#FFF3D1"],
    },
    {
      id: "windmill",
      cat: "光景 01",
      name: "风起花田",
      desc: "风帆转过红顶磨坊，燕群越过山谷和花田",
      colors: ["#155783", "#F5D179", "#FFF9E8"],
    },
    {
      id: "changan",
      cat: "光景 02",
      name: "雪夜赤狐",
      desc: "极光映亮雪原，白尾尖的赤狐踏雪奔向林间小屋",
      colors: ["#071C49", "#E96828", "#ACF2EE"],
    },
    {
      id: "orchid",
      cat: "光景 03",
      name: "兰夜蝶影",
      desc: "墨绿温室与金线花饰，蓝闪蝶在兰花间舒展双翅",
      colors: ["#052920", "#21C3EA", "#E4BF79"],
    },
    {
      id: "lunar",
      cat: "光景 04",
      name: "月面巡航",
      desc: "蓝色地球悬在月岭上，探测车碾过银灰色月壤",
      colors: ["#141517", "#F58336", "#C8DAEB"],
    },
    {
      id: "nightline",
      cat: "光景 05",
      name: "霓虹夜班",
      desc: "悬浮出租车穿行于紫色天际线，尾焰掠过高架",
      colors: ["#19133D", "#FFBE28", "#61F7FF"],
    },
    {
      id: "pinball",
      cat: "光景 06",
      name: "摇滚弹珠",
      desc: "老虎台面、点阵时钟，银球撞亮一圈复古靶灯",
      colors: ["#122A38", "#E74222", "#FFC363"],
    },
  ];

  // ---------------- DOM 引用 ----------------
  const adbDot = document.getElementById("adb-dot");
  const adbText = document.getElementById("adb-text");
  const adbMeta = document.getElementById("adb-meta");
  const lyricDot = document.getElementById("lyric-dot");
  const lyricText = document.getElementById("lyric-text");
  const lyricMeta = document.getElementById("lyric-meta");
  const wsClientsEl = document.getElementById("ws-clients");
  const serverPortEl = document.getElementById("server-port");
  const chkAutostart = document.getElementById("chk-autostart");
  const themeGridEl = document.getElementById("theme-grid");
  const themeCurrentLabel = document.getElementById("theme-current-label");

  const scannerPanel = document.getElementById("scanner-panel");
  const scannerFilter = document.getElementById("scanner-filter");
  const scannerList = document.getElementById("scanner-list");

  const editorPanel = document.getElementById("editor-panel");
  const editorTitle = document.getElementById("editor-title");
  const appForm = document.getElementById("app-form");
  const appListEl = document.getElementById("app-list");
  const toastEl = document.getElementById("toast");

  const fName = document.getElementById("f-name");
  const fId = document.getElementById("f-id");
  const fIconUrl = document.getElementById("f-icon-url");
  const fIconPreview = document.getElementById("f-icon-preview");
  const fIconPreviewBox = document.getElementById("f-icon-preview-box");
  const fIconUpload = document.getElementById("f-icon-upload");
  const fExePath = document.getElementById("f-exe-path");
  const fColor = document.getElementById("f-color");
  const fColorHex = document.getElementById("f-color-hex");
  const fProcesses = document.getElementById("f-processes");
  const fTitles = document.getElementById("f-titles");
  const fNotifyKw = document.getElementById("f-notify-kw");
  const fChFlash = document.getElementById("f-ch-flash");
  const fChToast = document.getElementById("f-ch-toast");
  const fChWebhook = document.getElementById("f-ch-webhook");
  const fEnabled = document.getElementById("f-enabled");

  // 番茄钟 DOM 引用
  const pomoCard = document.getElementById("pomo-card");
  const pomoPhaseText = document.getElementById("pomo-phase-text");
  const pomoCycleDots = document.getElementById("pomo-cycle-dots");
  const pomoTimerEl = document.getElementById("pomo-timer");
  const pomoLabelInput = document.getElementById("pomo-label-input");
  const btnPomoPrimary = document.getElementById("btn-pomo-primary");
  const btnPomoSkip = document.getElementById("btn-pomo-skip");
  const btnPomoReset = document.getElementById("btn-pomo-reset");
  const pomoProgressFill = document.getElementById("pomo-progress-fill");
  const pomoTodayCount = document.getElementById("pomo-today-count");
  const pomoTodayMinutes = document.getElementById("pomo-today-minutes");
  const pomoCfgSummary = document.getElementById("pomo-cfg-summary");
  const btnPomoSettings = document.getElementById("btn-pomo-settings");
  const pomoSettingsForm = document.getElementById("pomo-settings");
  const pomoCfgFocus = document.getElementById("pomo-cfg-focus");
  const pomoCfgShort = document.getElementById("pomo-cfg-short");
  const pomoCfgLong = document.getElementById("pomo-cfg-long");
  const pomoCfgCycles = document.getElementById("pomo-cfg-cycles");
  const pomoSettingsHint = document.getElementById("pomo-settings-hint");
  const btnPomoSaveConfig = document.getElementById("btn-pomo-save-config");

  const DEFAULT_POMO_CONFIG = {
    focus_minutes: 25,
    short_break_minutes: 5,
    long_break_minutes: 15,
    cycles_before_long_break: 4,
  };

  // ---------------- 状态 ----------------
  let apps = [];
  let runningWindows = [];
  let editingId = null;
  let currentTheme = "island";
  let toastTimer = null;
  let statusRequest = 0;
  let themeRevision = 0;
  let lyricRevision = 0;
  let pomoRevision = 0;
  let pomoActionSeq = 0;
  let appsRequest = 0;
  let themeSaving = false;
  let requestedTheme = null;
  let readOnly = false;
  let editorSession = 0;
  let iconRequest = 0;
  let previewTheme = DISPLAY_THEMES[0];
  let viewerInSight = true;
  let previewMode = "idle";
  let hoverTimer = null;
  let category = "全部";

  // 番茄钟运行态与本地平滑倒计时锚点
  let pomoState = normalizePomodoro();
  let pomoAnchorMs = 0;
  let pomoAnchorAt = performance.now();
  let pomoTickTimer = null;
  let pomoActionBusy = false;
  let pomoConfigSaving = false;
  let pomoConfigDirty = false;
  let pomoLabelDirty = false;
  let pomoLabelComposing = false;
  let pomoServerLabel = "";
  let pomoInFlightLabel = null;
  const previewScreen = document.getElementById("preview-screen");
  const applyPreview = document.getElementById("btn-apply-preview");
  const saveRule = appForm.querySelector('[type="submit"]');

  // ---------------- 工具函数 ----------------
  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.classList.add("is-show");
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toastEl.classList.remove("is-show"), 2600);
  }

  async function api(url, options = {}) {
    const res = await fetch(url, options);
    const data = await res.json().catch(() => ({}));
    if (!res.ok) {
      throw new Error(data.message || `请求失败 (${res.status})`);
    }
    return data;
  }

  function splitCsv(text) {
    return String(text || "")
      .split(/[,，]/)
      .map((s) => s.trim())
      .filter(Boolean);
  }

  function slugify(str) {
    return String(str || "")
      .toLowerCase()
      .replace(/\.exe$/i, "")
      .replace(/[^a-z0-9_-]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 32);
  }

  function hexToRgba(hex, alpha) {
    const clean = String(hex || "").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(clean)) return `rgba(255,255,255,${alpha})`;
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r},${g},${b},${alpha})`;
  }

  function syncIconPreview() {
    const url = fIconUrl.value.trim();
    fIconPreview.src = /^\/icons\/[^/?#\\:]+\.(png|svg)$/i.test(url) ? url : "/icons/antigravity.svg";
    fIconPreviewBox.style.borderColor = hexToRgba(fColor.value, 0.5);
  }

  function syncColor(hex) {
    const normalized = /^#[0-9a-fA-F]{6}$/.test(hex) ? hex.toUpperCase() : "#3186FF";
    fColor.value = normalized;
    fColorHex.value = normalized;
    syncIconPreview();
  }

  // ---------------- 系统状态总览 ----------------
  function renderLyrics(lyrics = {}) {
    lyricDot.dataset.state = lyrics.playing ? "online" : "idle";
    lyricText.textContent = lyrics.playing ? lyrics.line || (lyrics.instrumental ? "纯音乐" : "正在播放") : "未在播放";
    lyricMeta.textContent = lyrics.playing
      ? [lyrics.title, lyrics.artist].filter(Boolean).join(" · ") || "QQ 音乐同步中"
      : "等待 QQ 音乐播放";
    lyricText.title = lyricText.textContent;
    lyricMeta.title = lyricMeta.textContent;
  }

  function syncTheme(id) {
    if (themeSaving || !id) return;
    const follow = previewTheme.id === currentTheme && currentTheme !== id;
    currentTheme = id;
    if (follow) previewTheme = DISPLAY_THEMES.find(item => item.id === id) || DISPLAY_THEMES[0];
    renderThemeStatus();
    if (follow) renderPreview();
  }

  async function loadStatus() {
    const request = ++statusRequest;
    const themeAtRequest = themeRevision;
    const lyricAtRequest = lyricRevision;
    const pomoAtRequest = pomoRevision;
    try {
      const data = await api("/api/system/status");
      if (request !== statusRequest) return;
      const adb = data.adb || {};
      const bt = data.bt_clients || 0;
      const usb = data.usb_clients || 0;
      wsClientsEl.textContent = String(bt + usb);
      serverPortEl.textContent = "127.0.0.1:" + (data.port || 8765) + (data.ws_clients ? " · 网页 " + data.ws_clients : "");
      chkAutostart.checked = Boolean(data.autostart);
      const warning = document.getElementById("config-warning");
      readOnly = Boolean(data.config_error);
      warning.hidden = !readOnly;
      warning.textContent = readOnly ? "配置只读，原文件已保留。请修复后重启。 " + data.config_error : "";
      for (const id of ["btn-add-app", "btn-open-scanner"]) document.getElementById(id).disabled = readOnly;
      appListEl.inert = readOnly;
      if (readOnly) {
        scannerPanel.classList.add("is-hidden");
        if (!editorPanel.classList.contains("is-hidden")) closeEditor();
      }
      renderPomodoroSettingsState();
      if (themeAtRequest === themeRevision) {
        syncTheme(data.theme);
      }
      renderThemeStatus();
      if (pomoAtRequest === pomoRevision && data.pomodoro) {
        syncPomodoro(data.pomodoro);
      }
      adbDot.dataset.state = bt + usb ? "online" : "offline";
      if (bt + usb) {
        const links = [bt && "蓝牙 " + bt + " 台", usb && "USB " + usb + " 台"].filter(Boolean);
        adbText.textContent = links.join(" · ");
        adbMeta.textContent = data.awake === false ? "副屏已休眠" : "画面同步中";
        if (adb.reverse_active && !usb) adbMeta.textContent += " · USB 可用";
      } else if (adb.reverse_active) {
        adbText.textContent = "USB 已转发 · 等待应用";
        adbMeta.textContent = (adb.device_model || "手机") + " · 点击 USB 启动应用";
      } else {
        adbText.textContent = data.bt_ready ? "蓝牙待机 · 等待手机" : "等待连接";
        adbMeta.textContent = adb.last_error || "打开手机副屏应用，或连接 USB 后重连设备";
      }
      adbMeta.title = adbMeta.textContent;
      if (lyricAtRequest === lyricRevision) renderLyrics(data.lyrics);
    } catch (err) {
      if (request === statusRequest) showToast("读取状态失败，" + err.message);
    }
  }

  // 管理台独立订阅状态变化，不占用手机或浏览器副屏的在线计数。
  function watchStatus() {
    const socket = new WebSocket((location.protocol === "https:" ? "wss://" : "ws://") + location.host + "/ws?client=admin");
    socket.onmessage = (event) => {
      let msg;
      try { msg = JSON.parse(event.data); } catch { return; }
      if (msg.type === "lyric_update") {
        lyricRevision++;
        renderLyrics(msg);
      }
      if (msg.type === "app_badge") {
        const app = apps.find(a => a.id === msg.app_id);
        if (app && app.unread !== msg.unread) {
          app.unread = msg.unread;
          renderApps();
        }
      }
      if (msg.type === "theme_update") {
        themeRevision++;
        syncTheme(msg.theme);
      }
      if (msg.type === "pomodoro_update" && msg.pomodoro) {
        pomoRevision++;
        syncPomodoro(msg.pomodoro);
      }
      if (msg.type === "init_state") {
        if (msg.pomodoro) {
          pomoRevision++;
          syncPomodoro(msg.pomodoro);
        }
        loadApps();
      }
      if (["init_state", "connections", "screen_power"].includes(msg.type)) loadStatus();
    };
    socket.onclose = () => {
      statusRequest++;
      adbDot.dataset.state = "offline";
      adbText.textContent = "管理台连接中断";
      adbMeta.textContent = "正在自动重连…";
      adbMeta.title = adbMeta.textContent;
      wsClientsEl.textContent = "—";
      window.setTimeout(watchStatus, 3000);
    };
  }

  // ---------------- 番茄钟状态同步与交互 ----------------
  function normalizeLabel(text) {
    return Array.from(String(text || "").trim()).slice(0, 40).join("");
  }

  function normalizePomodoro(raw = {}) {
    const src = raw && typeof raw === "object" ? raw : {};
    const cfgSrc = src.config && typeof src.config === "object" ? src.config : {};
    const config = {
      focus_minutes: Math.max(1, Number(cfgSrc.focus_minutes) || DEFAULT_POMO_CONFIG.focus_minutes),
      short_break_minutes: Math.max(1, Number(cfgSrc.short_break_minutes) || DEFAULT_POMO_CONFIG.short_break_minutes),
      long_break_minutes: Math.max(1, Number(cfgSrc.long_break_minutes) || DEFAULT_POMO_CONFIG.long_break_minutes),
      cycles_before_long_break: Math.max(1, Number(cfgSrc.cycles_before_long_break) || DEFAULT_POMO_CONFIG.cycles_before_long_break),
    };
    const status = ["idle", "running", "paused", "waiting"].includes(src.status) ? src.status : "idle";
    const phase = ["focus", "short_break", "long_break"].includes(src.phase) ? src.phase : "focus";
    const next_phase = ["focus", "short_break", "long_break"].includes(src.next_phase) ? src.next_phase : "short_break";
    const total_cycles = Math.max(1, Number(src.total_cycles) || config.cycles_before_long_break);
    const cycle = Math.min(total_cycles, Math.max(1, Number(src.cycle) || 1));
    const defaultTotalMs = config.focus_minutes * 60000;
    const total_ms = Math.max(0, Number(src.total_ms) || defaultTotalMs);
    const remaining_ms = status === "idle" || status === "waiting" ? 0 : Math.max(0, Number(src.remaining_ms) || 0);
    return {
      active: typeof src.active === "boolean" ? src.active : status !== "idle",
      status,
      phase,
      next_phase,
      cycle,
      total_cycles,
      remaining_ms,
      total_ms,
      label: typeof src.label === "string" ? src.label : "",
      alert_seq: Math.max(0, Number(src.alert_seq) || 0),
      today_completed: Math.max(0, Number(src.today_completed) || 0),
      today_focus_minutes: Math.max(0, Number(src.today_focus_minutes) || 0),
      config,
    };
  }

  function formatPomodoroTime(ms) {
    const totalSec = Math.max(0, Math.ceil((Number(ms) || 0) / 1000));
    const hours = Math.floor(totalSec / 3600);
    const minutes = Math.floor((totalSec % 3600) / 60);
    const seconds = totalSec % 60;
    const pad = (n) => String(n).padStart(2, "0");
    if (totalSec >= 3600) {
      return `${pad(hours)}:${pad(minutes)}:${pad(seconds)}`;
    }
    return `${pad(minutes)}:${pad(seconds)}`;
  }

  function pomoPhaseName(phase) {
    if (phase === "short_break") return "短休息";
    if (phase === "long_break") return "长休息";
    return "专注";
  }

  function pomoNextButtonText(nextPhase) {
    if (nextPhase === "short_break") return "开始短休息";
    if (nextPhase === "long_break") return "开始长休息";
    return "开始下一轮专注";
  }

  function getLiveRemainingMs() {
    if (pomoState.status === "idle") {
      return pomoState.total_ms || pomoState.config.focus_minutes * 60000;
    }
    if (pomoState.status === "waiting") return 0;
    if (pomoState.status === "paused") return pomoState.remaining_ms;
    const elapsed = Math.max(0, performance.now() - pomoAnchorAt);
    return Math.max(0, pomoAnchorMs - elapsed);
  }

  function stopPomoTicker() {
    if (pomoTickTimer) {
      clearTimeout(pomoTickTimer);
      pomoTickTimer = null;
    }
  }

  function renderPomodoroClock() {
    const liveMs = getLiveRemainingMs();
    const text = formatPomodoroTime(liveMs);
    pomoTimerEl.textContent = text;
    pomoTimerEl.classList.toggle("is-long", text.length > 5);

    let pct = 0;
    if (pomoState.status === "waiting") {
      pct = 100;
    } else if (pomoState.status !== "idle" && pomoState.total_ms > 0) {
      pct = Math.min(100, Math.max(0, ((pomoState.total_ms - liveMs) / pomoState.total_ms) * 100));
    }
    pomoProgressFill.style.width = `${pct.toFixed(2)}%`;
    return liveMs;
  }

  function schedulePomoTick() {
    stopPomoTicker();
    if (pomoState.status !== "running") return;
    const liveMs = renderPomodoroClock();
    if (liveMs <= 0) return;
    const mod = liveMs % 1000;
    const delay = (mod === 0 ? 1000 : mod) + 16;
    pomoTickTimer = setTimeout(() => {
      pomoTickTimer = null;
      schedulePomoTick();
    }, delay);
  }

  function renderPomodoroCycleDots() {
    const total = pomoState.total_cycles;
    const cycle = pomoState.cycle;
    const { status, phase } = pomoState;
    pomoCycleDots.innerHTML = "";
    pomoCycleDots.title = `每 ${total} 轮专注后进入长休息`;
    for (let i = 1; i <= total; i++) {
      const dot = document.createElement("span");
      dot.className = "pomo-cycle-dot";
      if (status !== "idle") {
        const isDone =
          phase === "long_break" ||
          (phase === "short_break" && i <= cycle) ||
          (phase === "focus" && (status === "waiting" ? i <= cycle : i < cycle));
        const isCurrent = phase === "focus" && (status === "running" || status === "paused") && i === cycle;
        if (isDone) dot.classList.add("is-done");
        if (isCurrent) dot.classList.add("is-current");
      }
      pomoCycleDots.appendChild(dot);
    }
  }

  function renderPomodoroSettingsState() {
    btnPomoSaveConfig.disabled = readOnly || pomoConfigSaving;
    btnPomoSaveConfig.textContent = readOnly ? "配置只读" : pomoConfigSaving ? "保存中…" : "保存设置";
    btnPomoSaveConfig.title = readOnly ? "配置处于只读态，请修复 config.json 后重启再保存" : "";
    for (const input of [pomoCfgFocus, pomoCfgShort, pomoCfgLong, pomoCfgCycles]) {
      input.readOnly = readOnly;
    }
    pomoSettingsHint.classList.toggle("is-warn", readOnly);
    pomoSettingsHint.textContent = readOnly
      ? "当前配置只读（config.json 异常），暂不可保存时长设置；请修复后重启。"
      : "保存后写入配置；运行中不打断当前倒计时，下阶段生效。";
  }

  function fillPomodoroConfigInputs(cfg) {
    pomoCfgFocus.value = String(cfg.focus_minutes);
    pomoCfgShort.value = String(cfg.short_break_minutes);
    pomoCfgLong.value = String(cfg.long_break_minutes);
    pomoCfgCycles.value = String(cfg.cycles_before_long_break);
  }

  function isEditingPomoConfig() {
    return [pomoCfgFocus, pomoCfgShort, pomoCfgLong, pomoCfgCycles].includes(document.activeElement);
  }

  function renderPomodoro() {
    const { status, phase, next_phase, cycle, total_cycles, config } = pomoState;
    pomoCard.dataset.status = status;
    pomoCard.dataset.phase = phase;

    // 阶段胶囊文案
    if (status === "idle") {
      pomoPhaseText.textContent = "未开启";
    } else if (status === "running") {
      const label = phase === "focus" ? "专注中" : pomoPhaseName(phase);
      pomoPhaseText.textContent = `${label} · 第 ${cycle}/${total_cycles} 轮`;
    } else if (status === "paused") {
      pomoPhaseText.textContent = `已暂停 · ${pomoPhaseName(phase)} 第 ${cycle}/${total_cycles} 轮`;
    } else {
      pomoPhaseText.textContent =
        phase === "focus"
          ? `专注完成 · 等待进入${pomoPhaseName(next_phase)}`
          : `${pomoPhaseName(phase)}结束 · 等待进入下一轮专注`;
    }

    renderPomodoroCycleDots();

    // 根据运行状态切换主操作按钮组
    if (status === "idle") {
      btnPomoPrimary.textContent = "开始专注";
      btnPomoSkip.hidden = true;
      btnPomoReset.hidden = true;
    } else if (status === "running") {
      btnPomoPrimary.textContent = "暂停";
      btnPomoSkip.hidden = false;
      btnPomoReset.hidden = false;
    } else if (status === "paused") {
      btnPomoPrimary.textContent = "继续";
      btnPomoSkip.hidden = false;
      btnPomoReset.hidden = false;
    } else {
      btnPomoPrimary.textContent = pomoNextButtonText(next_phase);
      btnPomoSkip.hidden = true;
      btnPomoReset.hidden = false;
    }

    btnPomoPrimary.disabled = pomoActionBusy;
    btnPomoSkip.disabled = pomoActionBusy;
    btnPomoReset.disabled = pomoActionBusy;

    // 今日轻量统计与配置摘要
    pomoTodayCount.textContent = String(pomoState.today_completed);
    pomoTodayMinutes.textContent = String(pomoState.today_focus_minutes);
    pomoCfgSummary.textContent = `${config.focus_minutes} / ${config.short_break_minutes} / ${config.long_break_minutes} 分 · ${config.cycles_before_long_break} 轮`;

    if (!pomoConfigDirty && !isEditingPomoConfig()) {
      fillPomodoroConfigInputs(config);
    }

    renderPomodoroSettingsState();
    renderPomodoroClock();
    schedulePomoTick();
  }

  function syncPomodoro(raw) {
    const prevActive = pomoState.active;
    const prevServerLabel = pomoServerLabel;
    pomoState = normalizePomodoro(raw);
    pomoAnchorMs = pomoState.remaining_ms;
    pomoAnchorAt = performance.now();
    pomoServerLabel = pomoState.label;

    const editingLabel = document.activeElement === pomoLabelInput || pomoLabelComposing;
    if (!editingLabel) {
      // 非编辑态同步标题；idle 下若用户已输入未提交草稿且后端未变更标题，则保留草稿
      const serverChanged = pomoServerLabel !== prevServerLabel || (prevActive && !pomoState.active);
      if (serverChanged || !pomoLabelDirty || pomoState.active) {
        pomoLabelInput.value = pomoServerLabel;
        pomoLabelDirty = false;
      }
    }
    renderPomodoro();
  }

  async function runPomodoroAction(action, extra = {}, toastMsg = "") {
    if (pomoActionBusy) return;
    pomoActionBusy = true;
    const seq = ++pomoActionSeq;
    renderPomodoro();
    try {
      const payload = { action, ...extra };
      const res = await api("/api/pomodoro/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (seq === pomoActionSeq && res.pomodoro) {
        pomoRevision++;
        if (action === "start" || action === "reset") pomoLabelDirty = false;
        syncPomodoro(res.pomodoro);
      }
      if (typeof toastMsg === "function") {
        const msg = toastMsg(res.pomodoro || pomoState);
        if (msg) showToast(msg);
      } else if (toastMsg) {
        showToast(toastMsg);
      }
    } catch (err) {
      showToast("番茄钟操作失败：" + err.message);
    } finally {
      pomoActionBusy = false;
      renderPomodoro();
    }
  }

  async function syncPomodoroLabel() {
    if (!pomoState.active) return;
    const nextLabel = normalizeLabel(pomoLabelInput.value);
    if (pomoLabelInput.value !== nextLabel) pomoLabelInput.value = nextLabel;
    if (nextLabel === pomoServerLabel || nextLabel === pomoInFlightLabel) {
      pomoLabelDirty = false;
      return;
    }
    pomoInFlightLabel = nextLabel;
    const seq = ++pomoActionSeq;
    try {
      const res = await api("/api/pomodoro/action", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action: "set_label", label: nextLabel }),
      });
      if (seq === pomoActionSeq && res.pomodoro) {
        pomoRevision++;
        if (normalizeLabel(pomoLabelInput.value) === nextLabel) {
          pomoLabelDirty = false;
        }
        syncPomodoro(res.pomodoro);
        showToast(nextLabel ? "已同步专注任务到副屏" : "已清空专注任务");
      }
    } catch (err) {
      showToast("同步任务标题失败：" + err.message);
    } finally {
      if (pomoInFlightLabel === nextLabel) pomoInFlightLabel = null;
    }
  }

  function parseIntInRange(inputEl, min, max, fieldLabel) {
    const raw = inputEl.value.trim();
    if (!/^\d+$/.test(raw)) {
      throw new Error(`${fieldLabel}需为 ${min}–${max} 的整数`);
    }
    const num = Number(raw);
    if (!Number.isInteger(num) || num < min || num > max) {
      throw new Error(`${fieldLabel}需在 ${min}–${max} 之间`);
    }
    return num;
  }

  async function submitPomodoroConfig(event) {
    event.preventDefault();
    if (readOnly) return showToast("当前配置只读，无法保存番茄钟设置");
    if (pomoConfigSaving) return;

    let payload;
    try {
      payload = {
        focus_minutes: parseIntInRange(pomoCfgFocus, 1, 180, "专注时长（分钟）"),
        short_break_minutes: parseIntInRange(pomoCfgShort, 1, 60, "短休息时长（分钟）"),
        long_break_minutes: parseIntInRange(pomoCfgLong, 1, 90, "长休息时长（分钟）"),
        cycles_before_long_break: parseIntInRange(pomoCfgCycles, 1, 12, "长休轮数"),
      };
    } catch (err) {
      return showToast(err.message);
    }

    pomoConfigSaving = true;
    renderPomodoroSettingsState();
    try {
      const res = await api("/api/pomodoro/config", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      pomoConfigDirty = false;
      if (res.pomodoro) {
        pomoRevision++;
        syncPomodoro(res.pomodoro);
      }
      showToast(pomoState.active ? "已保存番茄钟设置（下一阶段生效）" : "已保存番茄钟设置");
    } catch (err) {
      showToast("保存番茄钟设置失败：" + err.message);
    } finally {
      pomoConfigSaving = false;
      renderPomodoroSettingsState();
    }
  }

  function initPomodoro() {
    btnPomoPrimary.addEventListener("click", () => {
      if (pomoState.status === "idle") {
        const label = normalizeLabel(pomoLabelInput.value);
        pomoLabelInput.value = label;
        runPomodoroAction("start", { label }, "已开始番茄专注");
      } else if (pomoState.status === "running") {
        runPomodoroAction("pause", {}, "番茄钟已暂停");
      } else if (pomoState.status === "paused") {
        runPomodoroAction("resume", {}, "已继续番茄计时");
      } else {
        const nextMsg =
          pomoState.next_phase === "focus"
            ? "已开始下一轮专注"
            : `已开始${pomoPhaseName(pomoState.next_phase)}`;
        runPomodoroAction("next", {}, nextMsg);
      }
    });

    btnPomoSkip.addEventListener("click", () => {
      runPomodoroAction("skip", {}, (next) => `已跳过，进入${pomoPhaseName(next.phase)}`);
    });

    btnPomoReset.addEventListener("click", () => {
      runPomodoroAction("reset", {}, "已结束番茄钟，副屏恢复时钟");
    });

    pomoLabelInput.addEventListener("compositionstart", () => {
      pomoLabelComposing = true;
    });
    pomoLabelInput.addEventListener("compositionend", () => {
      pomoLabelComposing = false;
    });
    pomoLabelInput.addEventListener("input", () => {
      pomoLabelDirty = true;
    });
    pomoLabelInput.addEventListener("keydown", (e) => {
      if (e.key !== "Enter" || e.isComposing || pomoLabelComposing) return;
      e.preventDefault();
      if (pomoState.active) {
        syncPomodoroLabel();
      }
      pomoLabelInput.blur();
    });
    pomoLabelInput.addEventListener("blur", () => {
      if (pomoState.active) {
        syncPomodoroLabel();
      }
    });

    btnPomoSettings.addEventListener("click", () => {
      const opening = pomoSettingsForm.hidden;
      pomoSettingsForm.hidden = !opening;
      btnPomoSettings.setAttribute("aria-expanded", String(opening));
      btnPomoSettings.textContent = opening ? "收起设置" : "时长设置";
      if (opening && !pomoConfigDirty) {
        fillPomodoroConfigInputs(pomoState.config);
      }
    });

    for (const input of [pomoCfgFocus, pomoCfgShort, pomoCfgLong, pomoCfgCycles]) {
      input.addEventListener("input", () => {
        pomoConfigDirty = true;
      });
    }

    pomoSettingsForm.addEventListener("submit", submitPomodoroConfig);

    // 切回页面标签时立即用精准时间戳重新校准倒计时
    document.addEventListener("visibilitychange", () => {
      if (!document.hidden && pomoState.status === "running") {
        schedulePomoTick();
      }
    });

    renderPomodoro();
  }

  // ---------------- 副屏艺术主题热切换 ----------------
  function renderThemeGrid() {
    for (const item of DISPLAY_THEMES) {
      const card = document.createElement("button");
      card.type = "button";
      card.className = "theme-card";
      card.dataset.theme = item.id;
      card.title = item.desc;

      const top = document.createElement("div");
      top.className = "theme-card-top";

      const cat = document.createElement("span");
      cat.className = "theme-cat";
      cat.textContent = item.cat;

      const dots = document.createElement("span");
      dots.className = "theme-dots";
      for (const c of item.colors) {
        const d = document.createElement("span");
        d.className = "theme-dot";
        d.style.background = c;
        dots.appendChild(d);
      }

      top.appendChild(cat);
      top.appendChild(dots);

      const name = document.createElement("div");
      name.className = "theme-name";
      name.textContent = item.name;

      card.append(top, name);
      card.addEventListener("pointerenter", (event) => {
        clearTimeout(hoverTimer);
        if (event.pointerType === "mouse") hoverTimer = setTimeout(() => showPreview(item), 110);
      });
      card.addEventListener("pointerleave", () => clearTimeout(hoverTimer));
      card.addEventListener("focus", () => showPreview(item));
      card.addEventListener("click", () => {
        showPreview(item);
        selectTheme(item);
      });
      themeGridEl.appendChild(card);
    }
  }

  function renderThemeStatus() {
    const active = DISPLAY_THEMES.find(t => t.id === currentTheme) || DISPLAY_THEMES[0];
    themeCurrentLabel.textContent = "当前使用 · " + active.name;
    DISPLAY_THEMES.forEach((item, index) => {
      const card = themeGridEl.children[index];
      const selected = item.id === currentTheme;
      card.classList.toggle("is-active", selected);
      card.classList.toggle("is-preview", item.id === previewTheme.id && !selected);
      card.setAttribute("aria-pressed", String(selected));
      card.querySelector(".theme-cat").textContent = item.cat + (selected ? " · 使用中" : "");
    });
    applyPreview.disabled = readOnly || (!themeSaving && previewTheme.id === currentTheme);
    applyPreview.textContent = readOnly ? "仅预览" : applyPreview.disabled ? "使用中" : "应用主题";
  }

  function renderPreview() {
    document.getElementById("preview-name").textContent = previewTheme.name;
    document.getElementById("preview-desc").textContent = previewTheme.desc;
    previewScreen.contentWindow?.postMessage({
      type: "preview", theme: previewTheme.id, mode: previewMode, visible: viewerInSight && !document.hidden,
    }, location.origin);
  }

  function showPreview(item) {
    clearTimeout(hoverTimer);
    if (item.id === previewTheme.id) return;
    previewTheme = item;
    renderThemeStatus();
    renderPreview();
  }

  function initPreview() {
    previewScreen.addEventListener("load", renderPreview);
    document.addEventListener("visibilitychange", renderPreview);
    new IntersectionObserver(([entry]) => {
      if (viewerInSight === entry.isIntersecting) return;
      viewerInSight = entry.isIntersecting;
      renderPreview();
    }).observe(previewScreen);
    applyPreview.addEventListener("click", () => selectTheme(previewTheme));
    const groups = document.getElementById("theme-categories");
    const modes = document.getElementById("preview-modes");
    const filtered = () => DISPLAY_THEMES.filter(t => category === "全部" || t.cat.startsWith(category));
    for (const label of new Set(["全部", ...DISPLAY_THEMES.map(item => item.cat.split(" ")[0])])) {
      const button = makeBtn(label, "", () => {
        category = label;
        for (const child of groups.children) child.setAttribute("aria-pressed", String(child === button));
        const items = filtered();
        DISPLAY_THEMES.forEach((item, i) => { themeGridEl.children[i].hidden = !items.includes(item); });
        themeGridEl.scrollTop = 0;
        if (!items.includes(previewTheme)) showPreview(items[0]);
      });
      button.setAttribute("aria-pressed", String(label === category));
      groups.appendChild(button);
    }
    for (const button of modes.children) {
      button.addEventListener("click", () => {
        previewMode = button.dataset.mode;
        for (const child of modes.children) child.setAttribute("aria-pressed", String(child === button));
        renderPreview();
      });
    }
    function step(delta, focus = false) {
      const items = filtered();
      if (!items.length) return;
      const idx = items.indexOf(previewTheme);
      const next = idx < 0 ? (delta < 0 ? items.length - 1 : 0) : (idx + delta + items.length) % items.length;
      const item = items[next];
      showPreview(item);
      const card = themeGridEl.children[DISPLAY_THEMES.indexOf(item)];
      if (focus) card.focus({ preventScroll: true });
      if (card.offsetTop < themeGridEl.scrollTop) themeGridEl.scrollTop = card.offsetTop;
      if (card.offsetTop + card.offsetHeight > themeGridEl.scrollTop + themeGridEl.clientHeight) {
        themeGridEl.scrollTop = card.offsetTop + card.offsetHeight - themeGridEl.clientHeight;
      }
    }
    document.getElementById("preview-prev").addEventListener("click", () => step(-1));
    document.getElementById("preview-next").addEventListener("click", () => step(1));
    themeGridEl.addEventListener("keydown", (e) => {
      if (e.key !== "ArrowLeft" && e.key !== "ArrowRight") return;
      e.preventDefault();
      step(e.key === "ArrowLeft" ? -1 : 1, true);
    });
    renderThemeStatus();
    renderPreview();
  }

  async function selectTheme(item) {
    if (readOnly) return showToast("当前配置只读，可继续预览");
    requestedTheme = item;
    if (themeSaving) return;
    themeSaving = true;
    statusRequest++;
    while (requestedTheme) {
      const target = requestedTheme;
      requestedTheme = null;
      if (target.id === currentTheme) continue;
      try {
        const saved = await api("/api/system/theme", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ theme: target.id }),
        });
        currentTheme = saved.theme;
        if (!requestedTheme) showToast("已应用「" + target.name + "」");
      } catch (err) {
        showToast("切换失败，" + err.message);
      }
    }
    themeSaving = false;
    renderThemeStatus();
    await loadStatus();
  }

  // ---------------- 应用列表渲染 ----------------
  async function loadApps() {
    try {
      const request = ++appsRequest;
      const result = await api("/api/apps");
      if (request !== appsRequest) return;
      apps = result;
      renderApps();
    } catch (err) {
      showToast(`读取应用列表失败：${err.message}`);
    }
  }

  function renderApps() {
    appListEl.innerHTML = "";
    if (!apps.length) {
      appListEl.innerHTML = '<div class="empty-state">尚未配置通知软件，可点击上方「扫描当前窗口」添加</div>';
      return;
    }

    for (const app of apps) {
      const row = document.createElement("div");
      row.className = app.enabled ? "app-row" : "app-row is-disabled";

      const main = document.createElement("div");
      main.className = "app-main";

      const iconBox = document.createElement("div");
      iconBox.className = "app-icon-box";
      iconBox.style.setProperty("--app-border", hexToRgba(app.color, 0.45));
      const img = document.createElement("img");
      img.src = app.icon_url || "/icons/antigravity.svg";
      img.alt = app.name;
      iconBox.appendChild(img);

      const info = document.createElement("div");
      info.className = "app-info";

      const titleLine = document.createElement("div");
      titleLine.className = "app-title-line";

      const nameSpan = document.createElement("span");
      nameSpan.className = "app-name";
      nameSpan.textContent = app.name;

      const idSpan = document.createElement("span");
      idSpan.className = "app-id";
      idSpan.textContent = app.id;

      titleLine.appendChild(nameSpan);
      titleLine.appendChild(idSpan);

      if (app.unread) {
        const badge = document.createElement("span");
        badge.className = "badge-unread";
        badge.textContent = "未读点亮中";
        titleLine.appendChild(badge);
      }

      const metaLine = document.createElement("div");
      metaLine.className = "app-meta-line";

      const ch = app.channels || {};
      if (ch.taskbar_flash) metaLine.appendChild(makeTag("任务栏闪烁"));
      if (ch.win_toast) metaLine.appendChild(makeTag("系统通知"));
      if (ch.webhook) metaLine.appendChild(makeTag("Webhook"));
      if (app.process_names && app.process_names.length) {
        metaLine.appendChild(makeTag(app.process_names.join(", "), true));
      }
      if (app.title_keywords && app.title_keywords.length) {
        metaLine.appendChild(makeTag(`标题: ${app.title_keywords.join("/")}`));
      }

      info.appendChild(titleLine);
      info.appendChild(metaLine);
      main.appendChild(iconBox);
      main.appendChild(info);

      const actions = document.createElement("div");
      actions.className = "app-actions";

      // 启用热切换开关
      const toggleLabel = document.createElement("label");
      toggleLabel.className = "toggle-inline";
      toggleLabel.title = "启用或暂停该软件监听";
      const toggleInput = document.createElement("input");
      toggleInput.type = "checkbox";
      toggleInput.checked = Boolean(app.enabled);
      toggleInput.addEventListener("change", () => toggleAppEnabled(app, toggleInput.checked));
      const sw = document.createElement("span");
      sw.className = "switch";
      toggleLabel.appendChild(toggleInput);
      toggleLabel.appendChild(sw);

      const btnTest = makeBtn("测试推送", "btn btn-secondary btn-sm", () => triggerTest(app));
      btnTest.disabled = !app.enabled;

      actions.appendChild(toggleLabel);
      actions.appendChild(btnTest);

      if (app.unread) {
        actions.appendChild(makeBtn("熄灭", "btn btn-ghost btn-sm", () => clearBadge(app)));
      }

      actions.appendChild(makeBtn("编辑", "btn btn-ghost btn-sm", () => openEditor(app)));
      actions.appendChild(makeBtn("删除", "btn btn-danger btn-sm", () => deleteApp(app)));

      row.appendChild(main);
      row.appendChild(actions);
      appListEl.appendChild(row);
    }
  }

  function makeTag(text, mono = false) {
    const el = document.createElement("span");
    el.className = mono ? "tag tag-mono" : "tag";
    el.textContent = text;
    return el;
  }

  function makeBtn(label, cls, onClick) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = cls;
    btn.textContent = label;
    btn.addEventListener("click", onClick);
    return btn;
  }

  async function toggleAppEnabled(app, enabled) {
    try {
      const payload = { ...app, enabled };
      delete payload.unread;
      await api(`/api/apps/${encodeURIComponent(app.id)}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      showToast(`${app.name} 已${enabled ? "启用" : "停用"}并热生效`);
      await loadApps();
    } catch (err) {
      showToast(`切换失败：${err.message}`);
      await loadApps();
    }
  }

  async function triggerTest(app) {
    try {
      await api(`/api/apps/${encodeURIComponent(app.id)}/test`, { method: "POST" });
      showToast(`已向副屏发送「${app.name}」模拟提醒`);
      await loadApps();
    } catch (err) {
      showToast(`测试推送失败：${err.message}`);
    }
  }

  async function clearBadge(app) {
    try {
      await api(`/api/apps/${encodeURIComponent(app.id)}/clear`, { method: "POST" });
      showToast(`已熄灭「${app.name}」未读图标`);
      await loadApps();
    } catch (err) {
      showToast(`熄灭失败：${err.message}`);
    }
  }

  async function deleteApp(app) {
    if (!window.confirm(`确定删除通知软件「${app.name}」吗？`)) return;
    try {
      await api(`/api/apps/${encodeURIComponent(app.id)}`, { method: "DELETE" });
      showToast(`已删除「${app.name}」`);
      if (editingId === app.id) closeEditor();
      await loadApps();
    } catch (err) {
      showToast(`删除失败：${err.message}`);
    }
  }

  // ---------------- 一键扫描当前运行窗口 ----------------
  async function openScanner() {
    scannerPanel.classList.remove("is-hidden");
    scannerList.innerHTML = '<div class="empty-state">正在扫描桌面可见窗口…</div>';
    try {
      runningWindows = await api("/api/system/running-apps");
      renderScannerList();
    } catch (err) {
      scannerList.textContent = "扫描失败，" + err.message;
    }
  }

  function renderScannerList() {
    const keyword = scannerFilter.value.trim().toLowerCase();
    const list = runningWindows.filter(
      (item) =>
        !keyword ||
        item.process_name.toLowerCase().includes(keyword) ||
        item.title.toLowerCase().includes(keyword)
    );

    scannerList.innerHTML = "";
    if (!list.length) {
      scannerList.innerHTML = '<div class="empty-state">没有匹配的运行中窗口</div>';
      return;
    }

    for (const item of list) {
      const row = document.createElement("div");
      row.className = "scanner-row";

      const info = document.createElement("div");
      info.className = "scanner-info";

      const title = document.createElement("div");
      title.className = "scanner-title";
      title.textContent = item.title;

      const sub = document.createElement("div");
      sub.className = "scanner-sub";
      sub.textContent = `${item.is_browser ? "[浏览器/PWA] " : ""}${item.process_name} · ${item.exe_path}`;

      info.appendChild(title);
      info.appendChild(sub);

      const pickBtn = makeBtn("选用并提取图标", "btn btn-secondary btn-sm", () =>
        pickRunningApp(item)
      );

      row.appendChild(info);
      row.appendChild(pickBtn);
      scannerList.appendChild(row);
    }
  }

  async function pickRunningApp(item) {
    const shortTitle = item.title.split(/\s[-—|]\s/)[0].trim() || item.process_name.replace(/\.exe$/i, "");
    const suggestedName = item.is_browser ? shortTitle : item.process_name.replace(/\.exe$/i, "");
    const suggestedId = slugify(suggestedName) || `app-${Date.now().toString(36)}`;

    openEditor(null);
    fName.value = suggestedName;
    fId.value = suggestedId;
    fProcesses.value = item.process_name;
    fExePath.value = item.exe_path;

    if (item.is_browser) {
      fTitles.value = shortTitle;
      fNotifyKw.value = shortTitle;
      fChFlash.checked = false;
      fChToast.checked = true;
    } else {
      fTitles.value = "";
      fNotifyKw.value = suggestedName;
      fChFlash.checked = true;
      fChToast.checked = false;
    }
    fChWebhook.checked = true;
    fEnabled.checked = true;

    scannerPanel.classList.add("is-hidden");
    // 自动调用后端 ExtractIconExW 提取该程序原生图标
    await extractExeIcon(true);
  }

  // ---------------- 编辑器与图标提取/上传 ----------------
  function resetEditorRequests() {
    editorSession++;
    iconRequest++;
    saveRule.disabled = false;
    fIconUpload.value = "";
  }

  function openEditor(app) {
    resetEditorRequests();
    editorPanel.classList.remove("is-hidden");
    if (app) {
      editingId = app.id;
      editorTitle.textContent = `编辑规则 · ${app.name}`;
      fId.value = app.id;
      fId.disabled = true;
      fName.value = app.name || "";
      fIconUrl.value = app.icon_url || "";
      fExePath.value = "";
      syncColor(app.color || "#3186FF");
      fProcesses.value = (app.process_names || []).join(", ");
      fTitles.value = (app.title_keywords || []).join(", ");
      fNotifyKw.value = (app.notify_keywords || []).join(", ");
      fChFlash.checked = Boolean(app.channels && app.channels.taskbar_flash);
      fChToast.checked = Boolean(app.channels && app.channels.win_toast);
      fChWebhook.checked = Boolean(app.channels && app.channels.webhook);
      fEnabled.checked = Boolean(app.enabled);
    } else {
      editingId = null;
      editorTitle.textContent = "新增通知软件";
      fId.value = "";
      fId.disabled = false;
      fName.value = "";
      fIconUrl.value = "/icons/antigravity.svg";
      fExePath.value = "";
      syncColor("#3186FF");
      fProcesses.value = "";
      fTitles.value = "";
      fNotifyKw.value = "";
      fChFlash.checked = true;
      fChToast.checked = false;
      fChWebhook.checked = true;
      fEnabled.checked = true;
    }
    syncIconPreview();
    editorPanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
  }

  function closeEditor() {
    resetEditorRequests();
    editorPanel.classList.add("is-hidden");
    editingId = null;
  }

  async function extractExeIcon(silent = false) {
    const exePath = fExePath.value.trim();
    const id = slugify(fId.value || fName.value);
    if (!exePath || !id) {
      if (!silent) showToast("请先填写应用 ID 与 .exe 完整路径");
      return;
    }

    const request = ++iconRequest;
    saveRule.disabled = true;
    try {
      const res = await api("/api/icons/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ exe_path: exePath, id }),
      });
      if (request !== iconRequest) return;
      fIconUrl.value = res.icon_url;
      syncIconPreview();
      showToast("已自动提取 .exe 原生图标");
    } catch (err) {
      if (!silent && request === iconRequest) showToast("提取图标失败，" + err.message);
    } finally {
      if (request === iconRequest) saveRule.disabled = false;
    }
  }

  async function handleIconUpload(file) {
    if (!file) return;
    if (!/\.(png|svg)$/i.test(file.name) || !file.size || file.size > 256 * 1024) {
      fIconUpload.value = "";
      return showToast("请选择不超过 256 KB 的 PNG 或 SVG 图标");
    }
    const request = ++iconRequest;
    saveRule.disabled = true;
    const ext = file.name.toLowerCase().endsWith(".svg") ? "svg" : "png";
    const stem = slugify(fId.value || fName.value || file.name.replace(/\.[^.]+$/, "")) || "custom";
    const targetName = `${stem}.${ext}`;

    try {
      const buf = await file.arrayBuffer();
      if (request !== iconRequest) return;
      const res = await api(`/api/icons/upload/${encodeURIComponent(targetName)}`, {
        method: "POST",
        headers: { "Content-Type": "application/octet-stream" },
        body: buf,
      });
      if (request !== iconRequest) return;
      fIconUrl.value = res.icon_url;
      syncIconPreview();
      showToast("图标已预览，保存后生效");
    } catch (err) {
      if (request === iconRequest) showToast("上传图标失败，" + err.message);
    } finally {
      if (request === iconRequest) {
        saveRule.disabled = false;
        fIconUpload.value = "";
      }
    }
  }

  async function submitForm(event) {
    event.preventDefault();
    if (readOnly) return showToast("当前配置只读，无法保存");
    if (saveRule.disabled) return;
    const session = editorSession;
    const id = editingId || slugify(fId.value);
    if (!id) {
      showToast("请输入合法的应用 ID");
      return;
    }

    const cleanIconUrl = fIconUrl.value.trim().split("?")[0] || "/icons/antigravity.svg";
    const payload = {
      id,
      name: fName.value.trim(),
      enabled: fEnabled.checked,
      icon_url: cleanIconUrl,
      color: fColor.value,
      process_names: splitCsv(fProcesses.value),
      title_keywords: splitCsv(fTitles.value),
      notify_keywords: splitCsv(fNotifyKw.value),
      channels: {
        taskbar_flash: fChFlash.checked,
        win_toast: fChToast.checked,
        webhook: fChWebhook.checked,
      },
    };

    saveRule.disabled = true;
    try {
      if (editingId) {
        await api(`/api/apps/${encodeURIComponent(editingId)}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        showToast(`已保存「${payload.name}」并热更新副屏`);
      } else {
        await api("/api/apps", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        showToast(`已添加「${payload.name}」并热更新副屏`);
      }
      if (session === editorSession) closeEditor();
      await loadApps();
    } catch (err) {
      if (session === editorSession) showToast("保存失败，" + err.message);
    } finally {
      if (session === editorSession) saveRule.disabled = false;
    }
  }

  // ---------------- 事件绑定与初始化 ----------------
  function initSwatches() {
    const wrap = document.getElementById("color-swatches");
    for (const hex of PRESET_COLORS) {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "swatch";
      btn.style.background = hex;
      btn.title = hex;
      btn.addEventListener("click", () => syncColor(hex));
      wrap.appendChild(btn);
    }
  }

  document.getElementById("btn-refresh").addEventListener("click", () => {
    loadStatus();
    loadApps();
  });

  document.getElementById("btn-launch-app").addEventListener("click", async () => {
    try {
      const res = await api("/api/system/launch-app", { method: "POST" });
      await loadStatus();
      showToast(res.message || "已拉起手机副屏");
    } catch (err) {
      showToast(`拉起副屏失败：${err.message}`);
    }
  });

  document.getElementById("btn-adb-reconnect").addEventListener("click", async () => {
    showToast("正在重连蓝牙和 USB…");
    try {
      await api("/api/system/adb-reconnect", { method: "POST" });
      await loadStatus();
      showToast("已刷新蓝牙和 USB 状态");
    } catch (err) {
      showToast(`重连失败：${err.message}`);
    }
  });

  document.getElementById("btn-screen-sleep").addEventListener("click", async () => {
    try {
      const res = await api("/api/system/screen/sleep", { method: "POST" });
      showToast(res.message || "已发送熄屏指令");
    } catch (err) {
      showToast(`熄屏失败：${err.message}`);
    }
  });

  document.getElementById("btn-screen-wake").addEventListener("click", async () => {
    try {
      const res = await api("/api/system/screen/wake", { method: "POST" });
      showToast(res.message || "已发送亮屏指令");
    } catch (err) {
      showToast(`亮屏失败：${err.message}`);
    }
  });

  chkAutostart.addEventListener("change", async () => {
    try {
      const res = await api("/api/system/autostart", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ enabled: chkAutostart.checked }),
      });
      showToast(res.message);
    } catch (err) {
      showToast(`设置开机自启失败：${err.message}`);
      await loadStatus();
    }
  });

  document.getElementById("btn-open-scanner").addEventListener("click", openScanner);
  document.getElementById("btn-rescan").addEventListener("click", openScanner);
  document.getElementById("btn-close-scanner").addEventListener("click", () => {
    scannerPanel.classList.add("is-hidden");
  });
  scannerFilter.addEventListener("input", renderScannerList);

  document.getElementById("btn-add-app").addEventListener("click", () => openEditor(null));
  document.getElementById("btn-close-editor").addEventListener("click", closeEditor);
  document.getElementById("btn-extract-icon").addEventListener("click", () => extractExeIcon(false));

  fColor.addEventListener("input", () => syncColor(fColor.value));
  fColorHex.addEventListener("change", () => syncColor(fColorHex.value));
  fIconUrl.addEventListener("input", () => {
    iconRequest++;
    saveRule.disabled = false;
    syncIconPreview();
  });
  fIconUpload.addEventListener("change", (e) => handleIconUpload(e.target.files[0]));
  appForm.addEventListener("submit", submitForm);

  initSwatches();
  initPomodoro();
  renderThemeGrid();
  initPreview();
  watchStatus();
  loadStatus();
  loadApps();
})();
