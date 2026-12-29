// 副屏艺术主题模板生成器，按需仅挂载当前主题

export const VALID_THEME_IDS = [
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

export function normalizeThemeId(raw) {
  const id = typeof raw === "string" ? raw.trim().toLowerCase() : "";
  return VALID_THEME_IDS.includes(id) ? id : "island";
}

// ---------------- 预计算精密矢量几何（仅执行一次，零运行时开销） ----------------

const LANGE_TICKS = (() => {
  let out = "";
  for (let i = 0; i < 60; i += 1) {
    const rad = ((i * 6 - 90) * Math.PI) / 180;
    const major = i % 5 === 0;
    const r1 = major ? 92 : 97;
    const x1 = (120 + r1 * Math.cos(rad)).toFixed(1);
    const y1 = (120 + r1 * Math.sin(rad)).toFixed(1);
    const x2 = (120 + 104 * Math.cos(rad)).toFixed(1);
    const y2 = (120 + 104 * Math.sin(rad)).toFixed(1);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${
      major ? "#ffe7b2" : "rgba(255,226,182,0.86)"
    }" stroke-width="${major ? "2.5" : "0.85"}" stroke-linecap="round"/>`;
  }
  return out;
})();

const LEICA_TICKS = (() => {
  let out = "";
  for (let i = 0; i <= 40; i += 1) {
    const x = 10 + i * 10;
    const major = i % 10 === 0;
    const mid = i % 5 === 0 && !major;
    const h = major ? 11 : mid ? 7 : 4;
    out += `<line x1="${x}" y1="${14 - h}" x2="${x}" y2="14" stroke="${
      major ? "rgba(244,244,244,0.7)" : "rgba(191,193,194,0.3)"
    }" stroke-width="${major ? "1.2" : "0.8"}"/>`;
  }
  return out;
})();

const VINYL_GROOVES = (() => {
  let out = "";
  for (let r = 42; r <= 96; r += 3.8) {
    out += `<circle cx="122" cy="130" r="${r.toFixed(
      1
    )}" fill="none" stroke="rgba(255,235,205,0.075)" stroke-width="0.65"/>`;
  }
  return out;
})();

const VINYL_STROBE_DOTS = (() => {
  let out = "";
  for (let i = 0; i < 60; i += 1) {
    const rad = (i * 6 * Math.PI) / 180;
    const x = (122 + 104.2 * Math.cos(rad)).toFixed(1);
    const y = (130 + 104.2 * Math.sin(rad)).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="${i % 5 === 0 ? "1.25" : "0.8"}" fill="${
      i % 5 === 0 ? "#F4DB9C" : "rgba(217,179,108,0.55)"
    }"/>`;
  }
  return out;
})();

const MC_VU_TICKS = (() => {
  let out = "";
  // 从 -46° 到 +46° 共 21 格精密对数刻度，右侧 +16° 以上进入 0~+3dB 鲜红警示区
  for (let i = 0; i <= 20; i += 1) {
    const deg = -46 + i * 4.6;
    const rad = ((deg - 90) * Math.PI) / 180;
    const isRed = deg >= 16;
    const major = i % 4 === 0 || i === 15 || i === 20;
    const rOuter = 104;
    const rInner = major ? 91 : 96;
    const x1 = (110 + rInner * Math.cos(rad)).toFixed(1);
    const y1 = (146 + rInner * Math.sin(rad)).toFixed(1);
    const x2 = (110 + rOuter * Math.cos(rad)).toFixed(1);
    const y2 = (146 + rOuter * Math.sin(rad)).toFixed(1);
    out += `<line x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}" stroke="${
      isRed ? "#FF4238" : "#F2FAFF"
    }" stroke-width="${major ? "1.6" : "0.9"}" stroke-linecap="round"/>`;
  }
  const labels = [
    { deg: -44, txt: "-40", red: false },
    { deg: -26, txt: "-20", red: false },
    { deg: -8, txt: "-10", red: false },
    { deg: 6, txt: "-5", red: false },
    { deg: 20, txt: "0", red: true },
    { deg: 42, txt: "+3", red: true },
  ];
  for (const item of labels) {
    const rad = ((item.deg - 90) * Math.PI) / 180;
    const x = (110 + 79 * Math.cos(rad)).toFixed(1);
    const y = (146 + 79 * Math.sin(rad) + 3).toFixed(1);
    out += `<text x="${x}" y="${y}" text-anchor="middle" font-size="9.5" font-weight="600" fill="${
      item.red ? "#FF5248" : "#EAF6FF"
    }" font-family="ui-monospace, Consolas, monospace">${item.txt}</text>`;
  }
  return out;
})();

const MC_KNOB_TICKS = (() => {
  let out = "";
  for (let i = 0; i < 11; i += 1) {
    const rad = ((-135 + i * 27 - 90) * Math.PI) / 180;
    const x = (34 + 29 * Math.cos(rad)).toFixed(1);
    const y = (34 + 29 * Math.sin(rad)).toFixed(1);
    out += `<circle cx="${x}" cy="${y}" r="1.15" fill="rgba(210,224,236,0.52)"/>`;
  }
  return out;
})();

/** 各主题共用的单行歌词与纯音乐曲名铭牌 */
function lyricSlotHTML(extraClass = "") {
  return `
    <div class="lyric-slot-shell ${extraClass}" data-lyric-shell>
      <div class="lyric-line-wrap ${extraClass}" data-lyric-wrap>
        <p class="lyric-line" data-lyric-line>
          <span class="lyric-base" data-lyric-base></span>
          <span class="lyric-fill" data-lyric-fill aria-hidden="true"></span>
        </p>
      </div>
      <div class="instrumental-plaque ${extraClass}" data-instrumental-plaque aria-hidden="true">
        <div class="instrumental-title" data-instrumental-title></div>
        <div class="instrumental-artist" data-instrumental-artist></div>
      </div>
    </div>`;
}

/** 复用的通用底部按需未读通知 Dock */
function dockHTML(extraClass = "") {
  return `
    <section class="dock-stage is-empty ${extraClass}" data-dock-stage aria-label="通知常驻状态">
      <div class="dock-strip" data-dock-strip></div>
    </section>`;
}

/** 21 套主题通用顶部 2px 进度线与极简番茄钟状态微标（idle 态隐藏零占用） */
function pomodoroHudHTML() {
  return `<div class="pomo-hud" data-pomo-hud aria-hidden="true"><div class="pomo-bar"><div class="pomo-bar-fill" data-pomo-fill></div></div><div class="pomo-pill" data-pomo-pill><span class="pomo-dot" aria-hidden="true"></span><span class="pomo-text" data-pomo-text></span></div></div>`;
}

// 环绕灵动岛的两颗伴星沿倾斜的椭圆轨道运行。
function eclipseScene() {
  return `<div class="eclipse-track" aria-hidden="true">
    <div class="eclipse-orbit"><i></i><i></i></div>
  </div>`;
}

// 玻璃示波窗内两条周期不同的波形在刻度下向左流动。
function tubeScope() {
  return `<svg viewBox="0 0 800 58" class="tube-scope" aria-hidden="true">
    <defs>
      <pattern id="phosphor" width="200" height="58" patternUnits="userSpaceOnUse">
        <path d="M0 29Q9 29 15 24T28 29T40 29L50 29L58 20L63 42L71 6L78 50L86 19L93 34L99 29Q106 29 115 21T133 29T152 29T174 29T189 29H200"
          fill="none" stroke="#ffaa58" stroke-width="1.5" stroke-linejoin="round"/>
      </pattern>
    </defs>
    <path d="M0 10H800M0 48H800" stroke="#ffae65" stroke-width="5" stroke-dasharray="1 9" opacity=".3"/>
    <path d="M0 29H800" stroke="#fd9730" stroke-dasharray="2 3" opacity=".25"/>
    <g fill="url(#phosphor)">
      <rect class="scope-line" width="1000" height="58"/>
      <rect class="scope-line echo" width="1000" height="58"/>
    </g>
  </svg>`;
}

// 车站翻页牌上方的电车独立于翻页组件，不占用歌词空间。
function stationExpress() {
  return `<svg viewBox="0 0 800 40" preserveAspectRatio="none" class="sf-express" aria-hidden="true">
    <defs>
      <linearGradient id="aluminium" x2="0" y2="1">
        <stop stop-color="#c8c7be"/><stop offset=".35" stop-color="#94999e"/><stop offset=".8" stop-color="#dedacc"/><stop offset="1" stop-color="#676664"/>
      </linearGradient>
      <g id="carriage">
        <rect x="2" y="15" width="98" height="17" rx="2" fill="url(#aluminium)"/>
        <path d="M2 18h98v7H2Z" fill="#202731"/>
        <path d="M14 21.5h75" stroke="#ffd490" stroke-width="4" stroke-dasharray="7 3"/>
        <path d="M2 27h98" stroke="#e65222" stroke-width="2.5"/>
        <path d="M7 17v14M95 17v14" stroke="#56585a" stroke-width="3"/>
        <path d="M9 33h15m53 0h15" stroke="#444851" stroke-width="4"/>
      </g>
      <g id="driver-cab">
        <path d="M0 31V15H68Q80 15 88 22L100 29V32H0Z" fill="url(#aluminium)"/>
        <path d="M0 18H55V25H0ZM69 18H80L88 24H76Z" fill="#1d2630"/>
        <path d="M3 21h50" stroke="#ffda99" stroke-width="4" stroke-dasharray="7 3"/>
        <path d="M0 27H69L90 30H100" stroke="#f2581f" stroke-width="2.5" fill="none"/>
        <path d="M11 33h14m40 0h15" stroke="#41464a" stroke-width="4"/>
      </g>
    </defs>
    <path stroke="#858c95" opacity=".38" d="M0 5H800M0 36H800"/>
    <path stroke="#e4652c" stroke-dasharray="2 38" stroke-width="2" d="M0 38H800"/>
    <g class="platform-train">
      <use href="#driver-cab" transform="translate(100 0) scale(-1 1)"/>
      <use href="#carriage" x="100"/><use href="#carriage" x="201"/><use href="#carriage" x="302"/>
      <use href="#driver-cab" x="404"/>
      <path d="M114 15l12-6-7-4h12m219 10 12-6-7-4h12" stroke="#a39a8c" fill="none"/>
      <path d="M500 28h6" stroke="#fff5cf" stroke-width="2"/>
      <path d="M504 27l57-6v13l-57-4Z" fill="#ffeab2" opacity=".12"/>
      <circle cx="4" cy="28" r="1.5" fill="#ff3d14"/>
    </g>
  </svg>`;
}

/** 单支物理光学级 IN-18 真空辉光电子管 SVG（含幽灵阴极叠层与拉丝黄铜法兰） */
function buildIN18Tube(slotAttr, uid, small = false) {
  return `
    <div class="in18-wrap ${small ? "is-sec-tube" : ""}">
      <svg viewBox="0 0 80 176" class="in18-svg ${small ? "is-small" : ""}">
        <defs>
          <linearGradient id="gl_${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="rgba(255,255,255,0.16)" />
            <stop offset="14%" stop-color="rgba(255,255,255,0.03)" />
            <stop offset="84%" stop-color="rgba(255,255,255,0.02)" />
            <stop offset="96%" stop-color="rgba(255,220,180,0.13)" />
            <stop offset="100%" stop-color="rgba(255,255,255,0.04)" />
          </linearGradient>
          <radialGradient id="pl_${uid}" cx="50%" cy="54%" r="48%">
            <stop offset="0%" stop-color="rgba(255,148,48,0.34)" />
            <stop offset="52%" stop-color="rgba(232,76,18,0.12)" />
            <stop offset="100%" stop-color="rgba(0,0,0,0)" />
          </radialGradient>
          <linearGradient id="br_${uid}" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stop-color="#352417" />
            <stop offset="28%" stop-color="#9e7445" />
            <stop offset="52%" stop-color="#d4a76c" />
            <stop offset="76%" stop-color="#7c5732" />
            <stop offset="100%" stop-color="#2b1d12" />
          </linearGradient>
          <pattern id="ms_${uid}" width="6" height="6" patternUnits="userSpaceOnUse">
            <path d="M0 3 L3 0 L6 3 L3 6 Z" fill="none" stroke="rgba(255,172,102,0.11)" stroke-width="0.55" />
          </pattern>
        </defs>
        <path d="M35 12 Q40 2 45 12 Z" fill="rgba(255,230,200,0.14)" stroke="rgba(255,200,150,0.28)" stroke-width="0.9"/>
        <path d="M12 42 C12 20, 24 12, 40 12 C56 12, 68 20, 68 42 L68 142 L12 142 Z"
          fill="#0a0605" stroke="rgba(255,174,104,0.26)" stroke-width="1.2"/>
        <ellipse cx="40" cy="84" rx="25" ry="44" fill="url(#pl_${uid})"/>
        <line x1="18" y1="36" x2="18" y2="140" stroke="rgba(160,120,90,0.25)" stroke-width="1"/>
        <line x1="62" y1="36" x2="62" y2="140" stroke="rgba(160,120,90,0.25)" stroke-width="1"/>
        <text x="40" y="106" text-anchor="middle" font-size="68" class="in18-ghost">8</text>
        <text x="41" y="104" text-anchor="middle" font-size="66" class="in18-ghost" opacity="0.62">3</text>
        <text x="40" y="106" text-anchor="middle" font-size="68" class="in18-glow" ${slotAttr}>0</text>
        <g class="ions" fill="#ffdbae">
          <circle cx="24" cy="131" r="1.4"/><circle cx="58" cy="92" r="1"/><circle cx="54" cy="113" r=".85"/>
          <circle cx="27" cy="110" r=".8"/><circle cx="50" cy="133" r="1.3"/><circle cx="21" cy="87" r="1"/>
        </g>
        <rect x="14" y="34" width="52" height="104" fill="url(#ms_${uid})"/>
        <path d="M12 42 C12 20, 24 12, 40 12 C56 12, 68 20, 68 42 L68 142 L12 142 Z" fill="url(#gl_${uid})"/>
        <path d="M19 38 C19 26, 25 20, 31 18" fill="none" stroke="rgba(255,255,255,0.28)" stroke-width="1.8" stroke-linecap="round"/>
        <rect x="8" y="142" width="64" height="10" rx="2.5" fill="url(#br_${uid})" stroke="rgba(235,190,128,0.45)" stroke-width="0.9"/>
        <rect x="14" y="152" width="52" height="12" rx="2" fill="#171210" stroke="rgba(255,176,108,0.18)" stroke-width="0.9"/>
        <g fill="#7d6148">
          <rect x="21" y="164" width="2.5" height="9" rx="1"/><rect x="31" y="164" width="2.5" height="9" rx="1"/>
          <rect x="46" y="164" width="2.5" height="9" rx="1"/><rect x="56" y="164" width="2.5" height="9" rx="1"/>
        </g>
      </svg>
    </div>`;
}

/** 麦景图经典湖蓝背光模拟指针 VU 表头 SVG */
function buildMcVuMeter(side, uid) {
  const chLabel = side === "l" ? "LEFT · WATTS" : "RIGHT · WATTS";
  return `
    <div class="mc-meter-box">
      <svg viewBox="0 0 220 140" class="mc-meter-svg">
        <defs>
          <radialGradient id="mcbl_${uid}" cx="50%" cy="62%" r="64%">
            <stop offset="0%" stop-color="#22B8FF" />
            <stop offset="46%" stop-color="#0572E2" />
            <stop offset="82%" stop-color="#003A8C" />
            <stop offset="100%" stop-color="#001D4F" />
          </radialGradient>
          <linearGradient id="mcfr_${uid}" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0%" stop-color="#5B6775" />
            <stop offset="45%" stop-color="#1E242B" />
            <stop offset="100%" stop-color="#485360" />
          </linearGradient>
          <clipPath id="mccl_${uid}">
            <rect x="8" y="8" width="204" height="124" rx="8" />
          </clipPath>
        </defs>
        <rect x="2" y="2" width="216" height="136" rx="11" fill="#0A0D12" stroke="url(#mcfr_${uid})" stroke-width="2.4" />
        <g clip-path="url(#mccl_${uid})">
          <rect x="8" y="8" width="204" height="124" fill="url(#mcbl_${uid})" />
          <!-- 顶部表罩暗影 -->
          <rect x="8" y="8" width="204" height="22" fill="rgba(0,12,38,0.44)" />
          <!-- 双弧对数标尺 -->
          <path d="M35 76 A104 104 0 0 1 185 76" fill="none" stroke="rgba(236,248,255,0.52)" stroke-width="1.2" />
          <path d="M139 46 A104 104 0 0 1 185 76" fill="none" stroke="#FF4238" stroke-width="2.4" />
          <path d="M48 88 A86 86 0 0 1 172 88" fill="none" stroke="rgba(180,224,255,0.3)" stroke-width="0.9" />
          ${MC_VU_TICKS}
          <text x="110" y="34" text-anchor="middle" font-size="8.2" fill="rgba(230,246,255,0.88)" letter-spacing="1.6" font-family="ui-monospace, Consolas, monospace">DECIBELS</text>
          <text x="110" y="102" text-anchor="middle" font-size="7.6" fill="rgba(216,240,255,0.75)" letter-spacing="1.5" font-family="ui-monospace, Consolas, monospace">${chLabel}</text>
          <!-- 精密指针 -->
          <g class="mc-needle mc-needle-${side}">
            <line x1="110" y1="146" x2="110" y2="38" stroke="rgba(0,14,38,0.45)" stroke-width="3.2" stroke-linecap="round" transform="translate(2,1)" />
            <line x1="110" y1="146" x2="110" y2="40" stroke="#F8FCFF" stroke-width="1.9" stroke-linecap="round" />
            <line x1="110" y1="54" x2="110" y2="38" stroke="#FF453A" stroke-width="2.2" stroke-linecap="round" />
          </g>
          <!-- 底部圆弧轴承护罩 -->
          <path d="M74 132 A38 38 0 0 1 146 132 Z" fill="#0A0E14" stroke="rgba(140,180,220,0.4)" stroke-width="1" />
          <circle cx="110" cy="128" r="4.5" fill="#7C8A98" stroke="#182028" stroke-width="1.2" />
          <!-- 玻璃斜切反光带 -->
          <polygon points="8,8 88,8 42,132 8,132" fill="rgba(255,255,255,0.08)" />
          <polygon points="104,8 122,8 76,132 58,132" fill="rgba(255,255,255,0.035)" />
        </g>
        <rect x="8" y="8" width="204" height="124" rx="8" fill="none" stroke="rgba(160,215,255,0.34)" stroke-width="1" />
      </svg>
    </div>`;
}

/** 麦景图铝合金滚花实体旋钮 SVG */
function buildMcKnob(label, pointerDeg, uid) {
  return `
    <div class="mc-knob-unit">
      <svg viewBox="0 0 68 68" class="mc-knob-svg">
        <defs>
          <linearGradient id="mckn_${uid}" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stop-color="#D4DCE6" />
            <stop offset="48%" stop-color="#6B7785" />
            <stop offset="100%" stop-color="#222830" />
          </linearGradient>
        </defs>
        ${MC_KNOB_TICKS}
        <circle cx="34" cy="34" r="22" fill="#0B0E12" stroke="url(#mckn_${uid})" stroke-width="3.2" />
        <circle cx="34" cy="34" r="16.5" fill="#14181F" stroke="rgba(255,255,255,0.12)" stroke-width="0.9" />
        <circle cx="34" cy="34" r="10.5" fill="url(#mckn_${uid})" opacity="0.9" />
        <g transform="rotate(${pointerDeg} 34 34)">
          <line x1="34" y1="15" x2="34" y2="23" stroke="#18D86B" stroke-width="2.2" stroke-linecap="round" />
        </g>
      </svg>
      <span class="mc-knob-label">${label}</span>
    </div>`;
}

/** 意大利 Solari 1966 机械翻页卡片（4 层物理叶片结构，支持真实 3D 重力下翻与镀铬铰链） */
function buildSolariFlapCard(slotKey, extraClass = "") {
  return `
    <div class="sf-slot ${extraClass}">
      <div class="sf-card" data-sf-slot="${slotKey}" data-val="0">
        <div class="sf-half sf-top"><span class="sf-glyph" data-sf-top>0</span></div>
        <div class="sf-half sf-bot"><span class="sf-glyph" data-sf-bot>0</span></div>
        <div class="sf-half sf-flip-top" aria-hidden="true"><span class="sf-glyph" data-sf-ftop>0</span></div>
        <div class="sf-half sf-flip-bot" aria-hidden="true"><span class="sf-glyph" data-sf-fbot>0</span></div>
        <span class="sf-seam" aria-hidden="true"></span>
        <span class="sf-hinge sf-hinge-l" aria-hidden="true"></span>
        <span class="sf-hinge sf-hinge-r" aria-hidden="true"></span>
      </div>
    </div>`;
}

/** 维也纳发烧级实体黑胶唱机 SVG（常驻左侧，静默优雅泊车、听歌落针实转） */
function buildOperaTurntableSVG() {
  return `
    <svg viewBox="0 0 280 260" class="opera-vinyl-svg">
      <defs>
        <linearGradient id="oppl" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#2C1118" />
          <stop offset="48%" stop-color="#17070B" />
          <stop offset="100%" stop-color="#0B0305" />
        </linearGradient>
        <linearGradient id="opgd" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#F6DF9F" />
          <stop offset="50%" stop-color="#C69A4B" />
          <stop offset="100%" stop-color="#6E4F1D" />
        </linearGradient>
        <linearGradient id="vsh" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="rgba(255,235,205,0.2)" />
          <stop offset="28%" stop-color="rgba(255,235,205,0)" />
          <stop offset="72%" stop-color="rgba(255,235,205,0)" />
          <stop offset="100%" stop-color="rgba(255,220,175,0.16)" />
        </linearGradient>
        <radialGradient id="vlb" cx="45%" cy="38%" r="58%">
          <stop offset="0%" stop-color="#9A1F3B" />
          <stop offset="65%" stop-color="#580C1E" />
          <stop offset="100%" stop-color="#2D040D" />
        </radialGradient>
      </defs>
      <!-- 胡桃木黑金厚实唱机机座（Plinth） -->
      <rect x="6" y="10" width="268" height="240" rx="18" fill="url(#oppl)" stroke="url(#opgd)" stroke-width="1.8" />
      <rect x="13" y="17" width="254" height="226" rx="13" fill="none" stroke="rgba(217,179,108,0.22)" stroke-width="0.8" />
      <!-- 四角铜钉 -->
      <g fill="#C89E52" opacity="0.72">
        <circle cx="22" cy="26" r="2.2"/><circle cx="258" cy="26" r="2.2"/>
        <circle cx="22" cy="234" r="2.2"/><circle cx="258" cy="234" r="2.2"/>
      </g>
      <!-- 左下复古频闪测速灯珠与右下 33/45 拨档 -->
      <rect x="20" y="218" width="22" height="12" rx="4" fill="#120608" stroke="rgba(217,179,108,0.45)" stroke-width="0.9" />
      <circle cx="31" cy="224" r="3.4" class="opera-strobe-dot" />
      <rect x="218" y="216" width="38" height="15" rx="3" fill="#120608" stroke="rgba(217,179,108,0.4)" stroke-width="0.9" />
      <text x="237" y="226" text-anchor="middle" font-size="7.2" fill="#D9B36C" letter-spacing="0.8" font-family="ui-monospace, Consolas, monospace">33⅓</text>
      <!-- 铝镁频闪转盘基圈 -->
      <circle cx="122" cy="130" r="108" fill="#1A1210" stroke="url(#opgd)" stroke-width="2" />
      <g class="opera-strobe-ring">${VINYL_STROBE_DOTS}</g>
      <!-- 12 寸立体沟槽黑胶唱片 -->
      <g class="opera-vinyl-spin">
        <circle cx="122" cy="130" r="100" fill="#08080A" stroke="rgba(255,235,205,0.16)" stroke-width="0.9" />
        ${VINYL_GROOVES}
        <path d="M51 104a76 76 0 0 1 22-31m-32 45a82 82 0 0 1 43-61m92 106a63 63 0 0 1-27 24" stroke="#fff0c8" opacity=".2" fill="none"/>
        <path d="M77 58a85 85 0 0 1 86 0m-29 124a53 53 0 0 1-32-3" stroke="#b39a85" stroke-dasharray="1 3" fill="none"/>
        <!-- 勃艮第天鹅绒金边中心标 -->
        <circle cx="122" cy="130" r="35" fill="url(#vlb)" stroke="#DFBA70" stroke-width="1.4" />
        <circle cx="122" cy="130" r="28" fill="none" stroke="rgba(248,239,224,0.34)" stroke-width="0.7" stroke-dasharray="3 2.5" />
        <path d="M101 119 A24 24 0 0 1 143 119" fill="none" stroke="#F5E1B6" stroke-width="1.1" />
        <text x="122" y="151" text-anchor="middle" font-size="5.6" fill="#F5E1B6" letter-spacing="0.8" class="clock-serif-text">WIENER · 33⅓</text>
      </g>
      <!-- 固定镜面高光带（不随唱片转动） -->
      <circle cx="122" cy="130" r="100" fill="url(#vsh)" pointer-events="none" />
      <!-- 中央拉丝黄铜唱片压镇（Record Weight） -->
      <circle cx="122" cy="130" r="11" fill="url(#opgd)" stroke="#24130A" stroke-width="1.2" />
      <circle cx="122" cy="130" r="5.5" fill="#1B0E0A" stroke="#F6E2AE" stroke-width="0.9" />
      <circle cx="122" cy="130" r="2" fill="#FFF3D2" />
      <!-- 右侧金属唱臂托架 -->
      <path d="M236 140 L254 140 L254 148 L244 148" fill="none" stroke="rgba(217,179,108,0.52)" stroke-width="1.6" stroke-linecap="round" />
      <!-- 镀金 S 形唱臂与配重锤（静默泊于臂托，听歌摆动落针） -->
      <g class="opera-tonearm" data-tonearm style="transform: rotate(2deg);">
        <circle cx="234" cy="48" r="17" fill="#1A110C" stroke="url(#opgd)" stroke-width="2" />
        <circle cx="234" cy="48" r="9.5" fill="#2B1C12" stroke="#E8C987" stroke-width="1" />
        <circle cx="234" cy="48" r="4" fill="#F4DB9C" />
        <!-- 后部滚花配重锤 -->
        <rect x="227" y="18" width="14" height="15" rx="2.5" fill="url(#opgd)" stroke="#2D1C0C" stroke-width="0.9" />
        <line x1="227" y1="23" x2="241" y2="23" stroke="rgba(45,28,12,0.55)" stroke-width="0.9" />
        <line x1="227" y1="28" x2="241" y2="28" stroke="rgba(45,28,12,0.55)" stroke-width="0.9" />
        <!-- 镀金 S 形臂管 -->
        <path d="M234 59 L234 124 C234 152, 222 172, 206 189" fill="none" stroke="#E8C985" stroke-width="3.4" stroke-linecap="round" />
        <path d="M233 59 L233 124 C233 151, 221 171, 205 188" fill="none" stroke="rgba(255,248,225,0.45)" stroke-width="1" stroke-linecap="round" />
        <!-- 碳纤维唱头壳与唱针 -->
        <g transform="translate(204 191) rotate(36)">
          <rect x="-6" y="-8" width="12" height="22" rx="2" fill="#1A1514" stroke="#E8C987" stroke-width="1.1" />
          <line x1="-2" y1="14" x2="-2" y2="18" stroke="#F6DF9F" stroke-width="1.3" />
        </g>
      </g>
    </svg>`;
}

// 指针以星盘中央为轴，角度仍由原有时钟同步。
function buildLangeDialSVG() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="cab-lacquer" x2="0" y2="1">
        <stop stop-color="#f87f48"/><stop offset=".5" stop-color="#b03527"/><stop offset="1" stop-color="#631720"/>
      </linearGradient>
      <g id="cable-cabin">
        <path d="M-6 1.4 6-1.4M2 0-4 7v5" stroke="#071425" stroke-width="2" fill="none"/>
        <path d="M-13 14Q-11 10 0 10T13 14L15 30 9 35H-10L-15 30Z" fill="url(#cab-lacquer)" stroke="#081224"/>
        <path d="M-12 16H11L13 26H-13Z" fill="#ffcd7e" stroke="#522d2a" stroke-width="1.5"/>
        <path d="M-15 28H15M-10 12H9" stroke="#ffdfae"/>
        <path d="M-7 15v12m9-12v12m5-12 1 12M-9 34h17" stroke="#282030" stroke-width="1.5"/>
        <path d="M-11 27v-4q2-7 4 0v4m5 0v-5q2-6 4 0v5" fill="#63382e"/>
      </g>
      <pattern id="alpine-flakes" width="142" height="106" patternUnits="userSpaceOnUse" fill="#deedff">
        <circle cx="6" cy="12" r=".8"/><circle cx="85" cy="52" r="1.2"/><circle cx="129" cy="27" r=".9"/>
        <circle cx="42" cy="69" r="1.15"/><circle cx="103" cy="90" r=".75"/><circle cx="40" cy="26" r=".65"/>
      </pattern>
    </defs>
    <clipPath id="ski-slope"><path d="M167 3H800V360H167V335A166 166 0 0 0 167 3Z"/></clipPath>
    <g class="ski-lift" clip-path="url(#ski-slope)">
      <path stroke="#070c1f" stroke-width="1.4" d="M288 248 810 130M288 254 810 136"/>
      <path stroke="#e7f3ff" opacity=".45" stroke-width=".65" d="M288 247 810 129"/>
      <g class="lift-up"><use href="#cable-cabin"/></g>
      <g class="lift-down"><use href="#cable-cabin" transform="scale(.78)"/></g>
    </g>
    <path class="alpine-snow" fill="url(#alpine-flakes)" opacity=".57" d="M295-106H970V360H295Z"/>
  </svg>
  <svg viewBox="0 0 240 240" class="lange-dial-svg" aria-hidden="true">
    <defs>
      <linearGradient id="polish">
        <stop stop-color="#be7541"/><stop offset=".48" stop-color="#fff4d9"/>
        <stop offset=".5" stop-color="#e39c62"/><stop offset="1" stop-color="#8b502e"/>
      </linearGradient>
    </defs>
    <circle cx="120" cy="120" r="106" fill="none" stroke="#e9c58f" stroke-width=".55"/>
    ${LANGE_TICKS}
    <g font-family="Georgia,serif" font-size="13" text-anchor="middle" fill="#ffe4b7" stroke="#08112c" stroke-width="1.8" paint-order="stroke">
      <text x="120" y="46">XII</text><text x="198" y="125">III</text><text x="42" y="125">IX</text>
    </g>
    <g stroke="#20131c" stroke-width=".8" fill="url(#polish)">
      <g class="lange-hand" data-lange-hand="h">
        <path d="M120 51l4.6 17-2.2 55-2.4 11-2.4-11-2.2-55Z"/>
        <path fill="#ffefcf" stroke="none" d="M120 60l2.3 9-2.3 39-2.3-39Z"/>
      </g>
      <g class="lange-hand" data-lange-hand="m">
        <path d="M120 25l3.4 16-1.7 87-1.7 9-1.7-9-1.7-87Z"/>
        <path stroke="#fff5d7" d="M120 38v64"/>
      </g>
    </g>
    <g class="lange-hand" data-lange-hand="s" stroke="#ffb170" fill="none">
      <path d="M120 16v126m0 7v4"/>
      <circle cx="120" cy="145.5" r="3.5" stroke-width="1.6"/>
    </g>
    <circle cx="120" cy="120" r="5" fill="url(#polish)" stroke="#301820"/>
    <circle cx="120" cy="120" r="2.2" fill="#0c1a34" stroke="#f7c797"/>
  </svg>`;
}

function riverScene() {
  return `<div class="river-inscription" aria-hidden="true">山水有清音</div>
    <svg class="river-light" viewBox="0 0 800 360" aria-hidden="true">
      <defs>
        <g id="silk-crane">
          <path d="M3 2 32 10M5 2 30 12" fill="none" stroke="#59452f" stroke-width=".8"/>
          <path d="M2 0Q-7 1-19-6L-27-5-23-8Q-19-10-11-5L0-3Z" fill="#283434"/>
          <path d="M-18-7Q-7-2 3-3L14 2Q0 6-7 0Z" fill="#fffae5" stroke="#ae896a" stroke-width=".6"/>
          <path d="M-22-8h4" stroke="#b72d19" stroke-width="2"/>
          <g class="crane-wing">
            <path d="M-5 1Q0-12 12-15L28-28 25-20 29-23 24-15 27-17 20-9 22-9Q13 0 3 1Z" fill="#fffae9" stroke="#bd9b76" stroke-width=".55"/>
            <path d="M1 1Q10-4 14-10l-2 6 7-3-4 4 5-1-5 3 4 1-9 2Z" fill="#353538"/>
            <path d="M8-8 24-21M12-8 23-16M14-6 21-11" stroke="#bd9673" stroke-width=".6"/>
          </g>
        </g>
        <g id="reed-boat">
          <path d="M-31-6Q0-2 32-6L24 0H-22Z" fill="#80502e" stroke="#49331d"/>
          <path d="M-25-3H27" stroke="#d69750"/>
          <path d="M-20-6Q-18-19-13-19H3Q9-19 10-5Z" fill="#c78c46" stroke="#815526" stroke-width=".8"/>
          <path d="M0-5Q1-16 5-17 9-13 9-5Z" fill="#503720"/>
          <path d="m-17-7 4-11m1 11 4-11m1 11 4-11m1 11 4-11" stroke="#926337" stroke-width=".7"/>
          <path d="M12-5Q10-11 17-16L20-14 21-10 26-9 24-7Z" fill="#f5edd4" stroke="#74523a" stroke-width=".8"/>
          <circle cx="18" cy="-18" r="2.6" fill="#533829"/>
          <path d="M12-19 17-23 24-19Z" fill="#80572a"/>
          <path d="M21-9Q38-22 56-23L55 1" fill="none" stroke="#796039" stroke-width=".65"/>
        </g>
      </defs>
      <g class="crane-flight">
        <use href="#silk-crane"/><use href="#silk-crane" transform="translate(60 12) scale(.76)"/>
      </g>
      <g class="boat-passage">
        <g class="gentle-boat">
          <use href="#reed-boat"/>
          <use href="#reed-boat" transform="translate(0 3) scale(1 -.52)" opacity=".28"/>
        </g>
        <path d="M-65 4H-5m-45 3H-9M15 3h23m-61 7h30" fill="none" stroke="#ffe6a5" stroke-width="1.1"/>
      </g>
      <path class="silk-falls" stroke="#fffae0" fill="none" stroke-width="1.4" stroke-dasharray="7 14 3 13" d="M100 202q9 10 6 36t-6 32M110 207q9 17-2 50M120 298l16 24"/>
      <g class="ripples" stroke="#fff0a6" stroke-linecap="round" fill="none">
        <path d="M260 314h11m7 0h3m-42 18h9m26 4h21m9 0h4m154-33h33m9 0h5M503 323h9m-5 13h19m-66 8h15"/>
        <path d="M300 301h7m5 0h18m-40 20h11m17 21h23m79-31h21m5 0h7m-10 18h12m46-16h13m-93 37h26"/>
      </g>
    </svg>`;
}

function viewfinderScene() {
  return `<div class="asphalt" aria-hidden="true"></div>
  <div class="road-posts" aria-hidden="true"></div>
  <div class="coupe" aria-hidden="true">
    <div class="coachwork">
      <svg viewBox="0 0 336 112">
        <path fill="#202328" opacity=".83" d="M166 39q-2-5 1-6l4 1 10 2 6-2v-2l-2-.5-.5-2.5-1.2-.4 1.7-3q.6-6 6-5.7 7 1 4 9l-1.3 3q3.5 2 5.5 7Z"/>
        <path d="m165 32 5 8m15-14 4-.3m-3 8 4 1" fill="none" stroke="#0b0e13" stroke-width="1.2"/>
        <path fill="#cbd9e3" opacity=".19" d="m158 38 23-19h15l-15 10Zm38-1 18-15-3 9Z"/>
      </svg>
      <i class="spokes"></i><i class="spokes rear"></i>
    </div>
  </div>
  <svg class="finder" viewBox="0 0 800 360" aria-hidden="true" fill="none">
    <path stroke="#1c1d1e" d="M26 51V25H52M398 25h4M748 25h26v26M400 25v7"/>
    <path stroke="#fff" d="M26 309v26h26M748 335h26v-26M400 328v7"/>
    <path stroke="#fff" opacity=".85" d="M396 180h8m-4-4v8"/>
    <circle cx="52" cy="49" r="5.2" fill="#cf251f"/>
  </svg>
  <div class="film-stock" aria-hidden="true">M &nbsp; / &nbsp; 50 mm</div>
  <div class="film-time" data-track-time></div>`;
}

function lighthouseScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="lantern-ray">
        <stop stop-color="#fff8d6" stop-opacity="0"/><stop offset=".72" stop-color="#ffe1ad" stop-opacity=".26"/>
        <stop offset="1" stop-color="#fff3cc" stop-opacity=".85"/>
      </linearGradient>
      <radialGradient id="lantern-glow">
        <stop stop-color="#fffde6"/><stop offset=".19" stop-color="#ffcf7b" stop-opacity=".7"/>
        <stop offset="1" stop-color="#ffb151" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <path class="lantern-ray" d="M686 80 328 154 347 233 686 84Z" fill="url(#lantern-ray)"/>
    <g class="lantern-glow">
      <circle cx="686" cy="82" r="26" fill="url(#lantern-glow)"/>
      <path fill="#fff7cf" d="m686 68 1.1 13 23 1-23 1-1.1 13-1.1-13-23-1 23-1Z"/>
    </g>
    <g class="moon-wake" fill="none" stroke="#fff7d2" stroke-linecap="round">
      <path d="M448 234h21m9 1h8m-55 8h14m7 2h23m-65 12h12m9 0h26m6-2h18m-46 15h18m15 5h13m-81 4h17m28 8h17m4-1h18"/>
      <path d="M462 240h20m-53 12h6m15-3h16m-48 19h18m26-3h20m-50 17h36m-16 13h14m7 4h20m-99 7h12m27-2h23m-29 16h18m6-3h39m-75 21h24m8 2h17"/>
    </g>
    <g class="coaster">
      <g class="sailboat">
        <path d="M-27 3Q0 1 26 3L12 5H-20Z" fill="#d6ecf3" opacity=".54"/>
        <path d="M-3-34V0M-18-2-3-30 16-3" stroke="#172c43" stroke-width=".65" fill="none"/>
        <path d="M-4-29Q-6-17-16-4L-4-5ZM-1-33Q2-18 14-6L-1-4Z" fill="#faebca"/>
        <path d="M-1-33Q2-18 14-6L9-5Q0-17-1-33ZM-5-23-6-5-11-5Z" fill="#d9b797"/>
        <path d="m0-16 6-.5m-6 6 10-1m-18-1h4m-5 10-2-4m8 4h9l1 2" stroke="#745845" stroke-width=".5" fill="none"/>
        <path d="M-3-34l-9 2 9 1Z" fill="#ec6839"/>
        <path d="M-19-3Q-4-1 20-3L15 2H-13Z" fill="#0c1e35" stroke="#f7d8a9" stroke-width=".5"/>
        <path d="M-9 6H8m-14 3H4m-11 3h11m-8 4h5m-9-3h-4m5 1h2M-25 5h-9m-4 1h-5" stroke="#fce8c5" opacity=".48"/>
      </g>
    </g>
  </svg>`;
}

// 近景鱼群与气泡独立于水下远景缓慢移动。
function whaleScene() {
  return `<div class="humpback" aria-hidden="true"><i></i></div>
  <svg class="ocean-current" viewBox="0 0 800 360" aria-hidden="true">
    <path class="sunbeams" fill="#a9ffef" opacity=".09" d="M562 0 275 336 523 0ZM636 0 439 305 622 0ZM689 0 585 225 657 0Z"/>
    <defs>
      <path id="shoal" d="M0 0q5-3 11 0l4-2-1 2 1 2-4-2Q5 3 0 0" fill="#86cdd0"/>
    </defs>
    <g class="shoal">
      ${Array.from({length:15},(_,i)=>`<use href="#shoal" opacity=".${i%4+2}" transform="translate(${139+i*9} ${270+i*13%21-i*3}) rotate(-14) scale(${.42+i%4*.17})"/>`).join("")}
    </g>
    <g class="bubbles" stroke="#acf8ff" stroke-width=".55" fill="none">
      <circle cx="290" cy="203" r="2.3"/><circle cx="296" cy="191" r="1"/>
      <circle cx="284" cy="178" r="1.6"/><circle cx="294" cy="160" r=".8"/>
      <circle cx="302" cy="211" r=".85"/><circle cx="286" cy="224" r="1.2"/>
    </g>
  </svg>`;
}

// 桥面与进度轨道对齐，拱内保留峡谷和河面的反光。
function mesaScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <pattern id="arch" width="100" height="128" patternUnits="userSpaceOnUse" x="50" y="246">
        <path fill="#281525" d="M0 0H100V128H91V52a41 41 0 0 0-82 0V128H0Z"/>
        <path fill="#89312b" d="M9 128V52A41 41 0 0 1 57 12Q16 14 16 53L18 128Z"/>
        <path stroke="#5d2530" stroke-width="2" fill="none" d="M4 56a46 46 0 0 1 92 0"/>
        <path fill="#170f1c" d="M0 2H100V5H0ZM0 53H13V57H0ZM87 53H100V57H87ZM0 59H5V128H0Z"/>
        <path fill="none" stroke="#b04b2d" d="M0 53H16M0 64H8M4 86H9M0 98H6M0 6H6V46"/>
        <path stroke="#140e19" stroke-width="3" stroke-dasharray=".7 5.8" fill="none" d="M6 52a44 44 0 0 1 88 0"/>
      </pattern>
      <pattern id="ties" width="6" height="5" patternUnits="userSpaceOnUse">
        <path stroke="#241221" stroke-width="2" d="M0 0V5"/>
      </pattern>
    </defs>
    <g class="desert-balloon">
      <path d="M-5 12C-38-21 33-27 5 12Z" fill="#9c3321" stroke="#4e1c24" stroke-width="1.1"/>
      <path d="M-2 12Q-14-15-2-15L1-15Q13-15 2 12Z" fill="#ffcd77"/>
      <path d="M-5 12l3 7h4l3-7M-5 11H5" stroke="#4e1c24" fill="none"/>
      <path fill="#391725" d="M-3 16h6l-1 5h-4Z"/>
    </g>
    <path fill="url(#arch)" d="M0 246H800V360H0Z"/>
    <path fill="#1d1320" d="M0 239H800V241H0ZM0 244H800V249H0Z"/>
    <path fill="url(#ties)" d="M0 241H800V244H0Z"/>
    <path stroke="#b6472d" stroke-width=".8" d="M0 245H800"/>
    <path fill="#281525" d="M0 245l50 2 12 11 5 17 14 8 4 14 13 5 2 9 29 6 7 17 12 2 16 11 7-2 31 15H0M800 246h-53l-8 17-13 4-7 24-10 2-21 25-7-1-12 17-20 6-6 11-36 9h193"/>
    <path fill="#562033" d="M0 252l50 2 7 9-17-3-12 6 15-8ZM68 282l12 5 4 13 10 6-14-4zM800 251h-49l-8 13 13-9 5 1 2 14 3-13zM720 295l-16 20 4-13z"/>
    <path fill="#211422" d="M111 316l-17-18 15 10-8-20 13 18-2-24 7 24 12-17-7 21 16-8-15 16zM672 339l-14-15 12 7-2-18 7 14 10-24-4 24 16-6-17 18z"/>
    <path stroke="#361929" fill="none" stroke-width="1.1" d="M0 197Q79 217 163 195Q272 222 380 193Q497 222 612 194Q706 217 800 193"/>
    <path stroke="#261522" stroke-width="2.5" d="M163 191V240M380 189V240M612 190V240"/>
    <path stroke="#261522" stroke-width="1.4" d="M154 195h18m-16 5h14M371 193h18m-16 5h14M603 194h18m-16 5h14"/>
  </svg>`;
}

// 车厢和机车整体挂在已有的进度游标上。
function trainScene() {
  return `<svg class="streamliner" viewBox="0 0 244 28" aria-hidden="true">
    <defs>
      <g id="bogie" fill="#18121e">
        <rect width="16" height="3" rx="1"/><circle cx="3" cy="3" r="2.8"/><circle cx="13" cy="3" r="2.8"/>
        <path stroke="#80504a" stroke-width="2" d="M2 3h2m8 0h2"/>
      </g>
      <g id="coach">
        <use href="#bogie" x="4" y="22"/><use href="#bogie" x="60" y="22"/>
        <rect x="1" y="5" width="79" height="18" rx="2" fill="#ffe4ac" stroke="#261424" stroke-width="1.4"/>
        <path fill="#392032" d="M1 8V5l6-2h65l8 2v3ZM6 10h68v6H6Z"/>
        <path stroke="#ffe18f" stroke-width="4" stroke-dasharray="5 3" d="M9 13h63"/>
        <path fill="#b02a23" d="M1 17h79v4H1Z"/><path stroke="#72302a" d="M5 9v13M75 9v13"/>
        <path stroke="#cf8764" d="M5 5H76"/>
      </g>
    </defs>
    <path stroke="#160c1b" stroke-width="3" d="M1 22h237"/>
    <use href="#coach"/><use href="#coach" x="82"/>
    <use href="#bogie" x="169" y="22"/><use href="#bogie" x="216" y="22"/>
    <path fill="#a92321" stroke="#22121f" stroke-width="1.5" d="M165 23V6h37l6-4h12l9 10q10 1 12 7v4Z"/>
    <path fill="#ffdb93" d="M166 7h38l5-4h10l8 10 10 3-21-1-15-4h-35Zm0 8h32l16 3 25 1v2h-26l-16-3h-31Z"/>
    <path fill="#271623" d="M168 4h29v3h-29Zm40 2h5v6h-5Zm7 0h4l5 6h-9Z"/>
    <path stroke="#331921" stroke-width="5" stroke-dasharray="2 1" d="M170 11h27"/>
    <path d="M237 16 294 9V25L237 17Z" fill="#fff7b1" opacity=".26"/>
    <circle cx="237" cy="16.5" r="2.1" fill="#fffbc9"/>
  </svg>`;
}

// 将磁带卷、转轴和玻璃反光分层，以便各自运动。
function cassetteScene() {
  return `<svg class="cassette" viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="shell" x2=".32" y2="1">
        <stop stop-color="#575454"/><stop offset=".3" stop-color="#29292c"/>
        <stop offset=".78" stop-color="#171719"/><stop offset="1" stop-color="#343333"/>
      </linearGradient>
      <linearGradient id="metal" x2=".8" y2=".6">
        <stop stop-color="#494440"/><stop offset=".22" stop-color="#f9eacb"/>
        <stop offset=".5" stop-color="#948575"/><stop offset=".78" stop-color="#d9c8ab"/>
        <stop offset="1" stop-color="#544f49"/>
      </linearGradient>
      <linearGradient id="paper" x2=".92" y2=".42">
        <stop stop-color="#f7ecd0"/><stop offset=".42" stop-color="#e9dabb"/>
        <stop offset=".73" stop-color="#f1e6ce"/><stop offset="1" stop-color="#dbcaab"/>
      </linearGradient>
      <linearGradient id="glass" x2=".3" y2="1">
        <stop stop-color="#ffefd8" stop-opacity=".3"/><stop offset=".47" stop-color="#ffe9c9" stop-opacity=".04"/>
        <stop offset=".48" stop-color="#120f0f" stop-opacity=".05"/><stop offset="1" stop-color="#030205" stop-opacity=".35"/>
      </linearGradient>
      <radialGradient id="winding">
        <stop stop-color="#120f11"/><stop offset=".56" stop-color="#211817"/>
        <stop offset=".96" stop-color="#372321"/><stop offset="1" stop-color="#100e0e"/>
      </radialGradient>
      <pattern id="ribs" width="4" height="3" patternUnits="userSpaceOnUse">
        <path stroke="#ffffff1a" d="M0 .5h4"/><path stroke="#0008" d="M0 1.5h4"/>
      </pattern>
      <g id="screw">
        <circle r="7" fill="#0b0b0c" stroke="#5b5855"/>
        <circle r="5" fill="url(#metal)"/>
        <path stroke="#292423" stroke-width="1.8" d="M-3.5 0h7M0-3.5v7"/>
      </g>
      <g id="hole">
        <circle r="11" fill="#0b0a0c" stroke="#53504c"/>
        <path d="M-8 0a8 8 0 0 1 16 0" fill="none" stroke="#000" stroke-width="3"/>
        <path d="M-7 4a8 8 0 0 0 14 0" fill="none" stroke="#6d6557"/>
      </g>
      <g id="reel">
        <circle r="39" fill="#151215" stroke="#502e25" stroke-width="3"/>
        <circle r="35" fill="url(#metal)" stroke="#a5907f"/>
        <circle r="31" fill="#1b1819" stroke="#141212" stroke-width="2"/>
        <circle r="22" fill="#090809" stroke="#ddd0b7" stroke-width="4"/>
        <circle r="27" stroke="#ac9e89" stroke-dasharray="4 24.27" stroke-dashoffset="16" fill="none" stroke-width="2.5"/>
        ${Array.from({length:6}, (_,i)=>`<path transform="rotate(${i*60})" fill="#ece1c5" d="M-3-31h6l1 14-2 2h-4l-2-2zM-1-30l1 6 1-6Z" fill-rule="evenodd"/>`).join("")}
      </g>
      <clipPath id="window"><rect x="193" y="128" width="414" height="94" rx="47"/></clipPath>
    </defs>
    <rect x="62" y="12" width="676" height="336" rx="21" fill="#09090a" stroke="#514d48" stroke-width="2"/>
    <rect x="65" y="14" width="670" height="328" rx="18" fill="url(#shell)" stroke="#77716b"/>
    <rect x="71" y="21" width="658" height="315" rx="13" fill="url(#ribs)" stroke="#161619" stroke-width="2"/>
    <use href="#screw" transform="translate(83 33) rotate(24)"/><use href="#screw" transform="translate(717 33) rotate(55)"/>
    <use href="#screw" transform="translate(83 323) rotate(70)"/><use href="#screw" transform="translate(717 323) rotate(19)"/>
    <rect x="97" y="31" width="606" height="235" rx="14" fill="#0a0a0b" stroke="#565452"/>
    <rect x="101" y="35" width="598" height="227" rx="11" fill="url(#paper)" stroke="#998b76"/>
    <path fill="#f5a51b" d="M101 130H699V215H101Z"/>
    <path fill="#f76c24" d="M101 149H699V215H101Z"/>
    <path fill="#dc3c25" d="M101 168H699V215H101Z"/>
    <path fill="#9e2527" d="M101 187H699V215H101Z"/>
    <path fill="#222124" d="M101 206H699V251Q699 262 688 262H112Q101 262 101 251Z"/>
    <path stroke="#6b564b" d="M194 51H592M194 115H592"/>
    <rect x="122" y="51" width="54" height="54" rx="5" fill="#222124"/>
    <g font-family="Arial,sans-serif" font-weight="900" fill="#222124">
      <text x="135" y="93" fill="#f2e4c6" font-size="42">B</text>
      <text x="125" y="119" font-size="10" letter-spacing="6">SIDE</text>
      <text x="604" y="96" font-size="34" font-style="italic" letter-spacing="-2">C-90</text>
      <path fill="#c93723" d="M608 51h72v5h-72zm0 7h72v2h-72z"/>
      <text x="610" y="114" font-size="10" letter-spacing="1.3">NORMAL</text>
      <g fill="#f2dfbf" font-size="10" letter-spacing="1.6">
        <text x="123" y="247">STEREO</text><text x="573" y="247">TYPE I · 120μs</text>
        <path d="M122 226h53v3h-53zM625 226h52v3h-52z"/>
      </g>
    </g>
    <rect x="187" y="122" width="426" height="106" rx="53" fill="#151315" stroke="url(#metal)" stroke-width="2"/>
    <g clip-path="url(#window)">
      <rect x="193" y="128" width="414" height="94" fill="#776859"/>
      ${[245,555].map((x,i)=>`<g class="${i ? "take-up" : "supply"}" transform="translate(${x} 175)">
        <g class="tape-pack">
          <circle r="${i ? 113 : 144}" fill="url(#winding)"/>
          <g fill="none" stroke="#e8b180" stroke-width=".55" opacity=".16">
            ${Array.from({length:i?23:33},(_,n)=>`<circle r="${44+n*3}"/>`).join("")}
          </g>
        </g>
        <g class="hub"><use href="#reel"/></g>
      </g>`).join("")}
      <rect x="193" y="128" width="414" height="94" fill="url(#glass)"/>
      <path class="spool-glint" fill="#fff" opacity=".045" d="M320 127h61l-52 96h-61zm70 0h12l-52 96h-12zM553 127h19l-52 96h-19z"/>
      <path stroke="#f0e6ce" stroke-width="1.2" d="${Array.from({length:21},(_,i)=>`M${310+i*9} 171v${i%5?8:17}`).join("")}"/>
      <g fill="#ffebc8" text-anchor="middle" font-size="10" font-family="monospace">
        <text x="310" y="163">0</text><text x="400" y="163">50</text><text x="490" y="163">100</text>
      </g>
    </g>
    <rect x="193" y="128" width="414" height="94" rx="47" fill="none" stroke="#08080ac9" stroke-width="3"/>
    <path stroke="#d0bca3" opacity=".58" d="M242 225H558"/>
    <path fill="#131315" stroke="#08080a" stroke-width="3" d="M164 341l23-66h426l23 66Z"/>
    <path fill="url(#shell)" stroke="#64605a" stroke-width="1.5" d="M167 341l22-64h422l22 64Z"/>
    <path fill="url(#ribs)" d="M191 287H609L625 337H175Z"/>
    <use href="#hole" x="248" y="317"/><use href="#hole" x="552" y="317"/>
    <use href="#screw" x="400" y="293"/>
    <path d="M300 309h28v16h-28zM472 309h28v16h-28z" stroke="#615e59" fill="#0c0c0d"/>
    <path d="M186 333H614" stroke="#67635f" opacity=".5"/>
  </svg>`;
}

// 像素店招与路面水花分层，雨幕移动一个完整图案周期。
function rainshopScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <pattern id="drizzle" patternUnits="userSpaceOnUse" width="233" height="149">
        <path stroke="#d5edff" stroke-width=".7" d="M6 14v8m17 63v9m14-55v15m25 51v6m11-90v11m13 104v6m12-68v7m11-48v13m15 41v14m24-39v8m18-58v14m9 96v12m14-74v8m14-24v14m17 52v15"/>
      </pattern>
      <g id="night-walk" shape-rendering="crispEdges">
        <g fill="#15142d">
          <path class="step-front" d="M-6-22H0V-5H4V0H-6Z"/>
          <path class="step-back" d="M0-22H6V-5H10V0H0Z"/>
        </g>
        <g class="umbrella-bob">
          <path d="M0-25q22 35 45 12" stroke="#402446" stroke-width="1.6" fill="none"/>
          <path fill="#2c1831" d="M-9-42H5V-35H9V-22H13V-15H-14V-31H-9Z"/>
          <path fill="#ce5722" d="M-8-39H4V-32H7V-22H10V-17H-12V-26H-8Z"/>
          <path fill="#ffc345" d="M-5-37H4V-30H9V-25H3V-23H6V-18H-7V-24H-5Z"/>
          <path fill="#771e3c" d="M-14-35H-5V-20H-15V-33Z"/>
          <path fill="#e3544d" d="M-13-33H-8V-27H-14V-31Z"/>
          <path fill="#16152c" d="M-9-49H5V-44H9V-38H4V-35H-8Z"/>
          <path fill="#ffaf75" d="M0-45H6V-42H9V-40H5V-37H0Z"/>
          <path stroke="#4f192d" stroke-width="2" d="M8-74V-27"/>
          <path fill="#ffcf86" d="M6-31H12V-27H6Z"/>
          <path fill="#751938" d="M-25-50V-55H-22V-60H-17V-64H-10V-67H0V-70H16V-67H26V-64H33V-60H38V-55H41V-50Z"/>
          <path fill="#ed3744" d="M-23-53V-56H-20V-60H-15V-63H-8V-66H2V-68H16V-66H25V-63H31V-60H36V-55H39V-53Z"/>
          <path fill="#ff9754" d="M-9-53V-59H-6V-63H0V-66H9V-63H5V-59H3V-53Z"/>
          <path fill="#bd1c40" d="M11-67H14V-64H20V-61H24V-57H26V-53H20V-59H17V-63H11Z"/>
          <path stroke="#ffbaa0" stroke-width="2" d="M-24-53H40M-19-60H-14M24-64H30"/>
        </g>
        <g class="pup">
          <path fill="#251832" d="M33-11H49V-17H52V-14H58V-10H62V-7H55V-3H34V-7H30V-14H33Z"/>
          <path fill="#d77732" d="M37-10H49V-12H53V-8H56V-6H37ZM30-14H33V-10H30Z"/>
          <path fill="#ffe6be" d="M55-10H60V-8H55ZM45-7H53V-5H45Z"/>
          <path class="step-back" fill="#1b1229" d="M38-6h3v6h-3ZM51-6h3v6h-3Z"/>
        </g>
      </g>
    </defs>
    <g class="neon-icons" shape-rendering="crispEdges">
      <g transform="translate(208 65) scale(2)">
        <path class="steam" fill="none" stroke="#a0fff8" d="M5 5V3h1V1M9 5V2h1V0M13 5V3h1V1"/>
        <path fill="#ff8d6b" d="M2 7h15v2h4v6h-2v2h-4v2H5v-2H3v-3H2Z"/>
        <path fill="#190f32" d="M16 11h3v3h-3Z"/>
        <path fill="#fff2bc" d="M2 7h15v2H2Zm2 3h2v5H4Z"/>
        <path fill="#91fff5" d="M0 20h19v1h-2v1H2v-1H0Z"/>
      </g>
      <g transform="translate(548 64) scale(2)">
        <path fill="#ffce79" d="M12 1h3v2h-3v2h-2v7h2v2h2v2h7v2h-2v2h-3v1H8v-1H5v-2H3v-3H2V8h1V6h2V4h3V2h4Z"/>
        <path fill="#fff6b8" d="M8 4h2v1H8v2H6v3H5v5H4V8h1V6h1V5h2Z"/>
        <path class="shop-star" fill="#9ffff4" d="M18 4h1v3h3v1h-3v3h-1V8h-3V7h3ZM0 1h1v1h1v1H1v1H0V3h-1V2h1Z"/>
      </g>
    </g>
    <g class="pavement">
      <use href="#night-walk" transform="translate(0 6) scale(1 -.67)" opacity=".28"/>
      <use href="#night-walk"/>
    </g>
    <path class="drizzle" fill="url(#drizzle)" opacity=".27" d="M0-149H800V360H0Z"/>
    <g class="puddles" stroke="#c9f6ff" fill="none" stroke-width=".85">
      <ellipse cx="78" cy="323" rx="26" ry="3.4"/><ellipse cx="608" cy="304" rx="18" ry="2.6"/>
      <ellipse cx="735" cy="341" rx="28" ry="3.8"/><ellipse cx="298" cy="333" rx="20" ry="2.5"/>
    </g>
  </svg>`;
}

// 邮戳中间留出时分，翼形信封与飞艇上的徽记呼应。
function airmailScene() {
  return `<div class="zeppelin" aria-hidden="true"><i class="brass-glint"></i></div>
  <svg viewBox="0 0 800 360" aria-hidden="true">
    <circle class="beacon" cx="739.5" cy="190" r="2.7" fill="#fffbd0"/>
    <g fill="none" stroke="#164663" transform="translate(158 126)">
      <path stroke-width="2.8" d="M-88-44a98 98 0 0 1 176 0M-88 44a98 98 0 0 0 176 0"/>
      <path stroke-width="1" d="M-81-44a92 92 0 0 1 162 0M-81 44a92 92 0 0 0 162 0"/>
      <path stroke-width="3" stroke-dasharray="1.4 5.66" d="M-74-44a86 86 0 0 1 148 0M-74 44a86 86 0 0 0 148 0"/>
      <path stroke-width="1.6" d="M-123-39H123M-123 39H123"/>
      <path stroke-width="2.5" d="M-123-35H123M-123 35H123"/>
      <g transform="translate(0 -59)" stroke-width="1.6" stroke-linejoin="round">
        <path fill="#fff4ce" d="M-16-10h32v21h-32z"/>
        <path d="M-16-10 0 2 16-10M-16 11-4-1M16 11 4-1"/>
        <circle cy="1" r="3.6" fill="#df4f2c" stroke="#b3381e"/>
        <path stroke-width="2.4" d="M-44-8h24m-19 5h19m-14 5h14m-9 5h9M44-8H20m19 5H20m14 5H20m9 5h-9"/>
      </g>
      <path stroke-width="2" d="M-49 57h25m48 0h25M-43 62h19m48 0h19"/>
      <path stroke-width="1.6" stroke-linecap="round" opacity=".68" d="M80 53q14-9 29 0t30 0t30 0M77 60q14-9 29 0t30 0t30 0M74 67q14-9 29 0t30 0t30 0"/>
    </g>
  </svg>`;
}

function mailPlane() {
  return `<svg class="mail-plane" viewBox="0 0 56 28" aria-hidden="true">
    <g stroke="#263e50" stroke-linejoin="round">
      <path d="M28 18l5 6 4-6M25 6l6 11 8-11M22 6l4 10" fill="none" stroke-width="1.5"/>
      <circle cx="33" cy="24" r="2.6" fill="#1a334a"/>
      <path fill="#fff1c4" d="M26 12q3-6 6 0Z"/>
      <path fill="#df3e27" d="M3 7h5l6 7 24-4q11-1 11 6t-18 5L6 17Z"/>
      <path stroke="#ffdfa8" stroke-width="2" d="M8 15h30"/>
      <path fill="#f66c37" d="M16 4q0-2 4-2h23q3 0 4 4H16Zm1 14h25l-2 3H21Z"/>
      <path fill="#1c4a60" d="M43 11h5v9h-5z"/>
      <path class="propeller" stroke-width="2.2" stroke-linecap="round" d="M50 5v20"/>
      <circle cx="51" cy="15" r="2" fill="#f7ac43"/>
    </g>
  </svg>`;
}

// 光景 01 · 木格帆共用同一根轴，燕群从表盘上方穿过。
function windmillScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="millCloth" x2="1" y2=".4">
        <stop stop-color="#e7a865"/><stop offset=".45" stop-color="#ffefc5"/><stop offset="1" stop-color="#fff9de"/>
      </linearGradient>
      <g id="millSail" stroke="#553021" stroke-linejoin="round">
        <path fill="#76432a" d="M-3 1l1-116h4L4 1Z"/><path stroke="#edb573" d="M0-12v-103"/>
        <path fill="url(#millCloth)" d="M2-32l18-5 6-76H2Z"/>
        <path stroke="#ad4421" stroke-width="5" d="M3-106h22M3-99h21"/>
        <path fill="none" stroke-width="1.35" d="M2-32l18-5 6-76H2M6-33l2-80m5 78 4-78M-6-113h33M-6-91h30M-6-69h28M-6-47h26M-5-36v-77"/>
        <path fill="none" stroke-width=".75" d="M-6-102h31M-6-80h28M-6-58h27M-6-36h25M-3-17l23-20"/>
        <path stroke="#181b21" stroke-width="3" d="M-3-23h6m-6 5h6M-4-8h8"/>
      </g>
      <path id="swallow" d="M0 0Q-5-9-15-7Q-7-5-1 3L1 3Q5-5 14-7Q6-8 0 0M-1 2l-3 6 4-4 4 4-3-6Z"/>
    </defs>
    <g transform="translate(600.6 146.4)">
      <g class="mill-fan">
        <use href="#millSail"/><use href="#millSail" transform="rotate(90)"/>
        <use href="#millSail" transform="rotate(180)"/><use href="#millSail" transform="rotate(270)"/>
      </g>
      <circle r="9" fill="#37251c" stroke="#b7763f"/><circle r="6" fill="#b95d29" stroke="#f6c487"/>
      <circle r="3.2" fill="#412821"/><path d="M-2-1L0-2" stroke="#ffefcf"/>
    </g>
    <g class="valley-birds" fill="#18304a">
      <use href="#swallow" transform="rotate(-13)"/><use href="#swallow" transform="translate(32 13) scale(.66) rotate(7)"/>
      <use href="#swallow" transform="translate(56 -4) scale(.5) rotate(18)"/>
    </g>
  </svg>`;
}

// 光景 02 · 保留原主题编号，沿用已保存的选项。远侧两条腿稍早落地。
function snowfoxScene() {
  const legs = `
    <g class="fox-thigh">
      <path fill="currentColor" d="M-13-2Q-11-15 2-13Q16-9 12 6L6 22Q2 28-5 23L-12 10Z"/>
      <g transform="translate(0 20)"><g class="fox-shin">
        <path fill="#a43219" d="M-5-3Q1-8 6-2L3 19H-3Z"/>
        <path fill="#371e29" d="M-4 6L0 11 4 7Q2 13 3 20Q0 25-3 20Z"/>
        <g transform="translate(0 19)"><g class="fox-hock">
          <path fill="#261b2a" d="M-3-1Q0-5 3-1L2 14H-2Z"/>
          <path class="fox-toes" d="M-2 13Q-1 11 3 12Q10 13 7 16Q4 18-2 16Z"/>
        </g></g>
      </g></g>
    </g>
    <g transform="translate(59 1)"><g class="fox-fore">
      <path fill="currentColor" d="M-11-5Q0-13 10-4L5 20Q1 26-5 21L-10 7Z"/>
      <g transform="translate(0 19)"><g class="fox-paw">
        <path fill="#cb441b" d="M-5 0Q0-5 5 0L3 15H-4Z"/>
        <path fill="#281b28" d="M-5 5L-2 9 0 5 2 8 4 4Q2 17 2 26H-2Z"/>
        <path class="fox-toes front" d="M-2 25Q-1 22 3 24Q10 25 8 28Q6 30 0 29Q-3 29-2 25Z"/>
      </g></g>
    </g></g>`;
  return `<svg class="winter" viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="foxCoat" x2=".18" y2="1">
        <stop stop-color="#ffbf63"/><stop offset=".25" stop-color="#ff8122"/><stop offset=".65" stop-color="#ef4f11"/><stop offset="1" stop-color="#a92d1c"/>
      </linearGradient>
      <linearGradient id="foxBrush" x2=".22" y2=".97">
        <stop stop-color="#ffb03c"/><stop offset=".5" stop-color="#ff6718"/><stop offset="1" stop-color="#af291a"/>
      </linearGradient>
      <radialGradient id="foxAurora" cy=".52" r=".5">
        <stop stop-color="#80ffdc" stop-opacity=".7"/><stop offset="1" stop-color="#85ffd7" stop-opacity="0"/>
      </radialGradient>
      <pattern id="foxSnow" width="184" height="136" patternUnits="userSpaceOnUse" fill="#daefff">
        <circle cx="17" cy="34" r="1.25"/><circle cx="74" cy="15" r=".65"/><circle cx="128" cy="89" r=".9"/>
        <circle cx="93" cy="54" r=".8"/><circle cx="167" cy="48" r="1.45"/><circle cx="53" cy="112" r=".9"/>
      </pattern>
      <pattern id="foxDrift" width="190" height="60" patternUnits="userSpaceOnUse">
        <path fill="#dcefff" d="M17 12q30-5 61-2zm84 22q26-5 71-4zm-44 9 32-2-17 3Z"/>
        <path fill="#4765af" d="M20 26q35 4 85-1l-21 4Zm114-19 25-2-9 2Z"/>
      </pattern>
      <path id="winterStar" d="M0-6Q0 0 5 0Q0 0 0 6Q0 0-5 0Q0 0 0-6" fill="#fff3c4"/>
    </defs>
    <g class="polar-light" fill="url(#foxAurora)">
      <ellipse cx="646" cy="27" rx="95" ry="19" transform="rotate(-24 646 27)"/>
      <ellipse cx="700" cy="69" rx="82" ry="11" transform="rotate(-23 700 69)"/>
    </g>
    <g class="polar-stars"><use href="#winterStar" x="397" y="46"/><use href="#winterStar" x="488" y="106"/><use href="#winterStar" x="85" y="175"/></g>
    <path class="fox-drift" fill="url(#foxDrift)" opacity=".34" d="M0 300H1000V350H0Z"/>
    <g transform="translate(484 318) scale(1.1)">
      <g class="fox-run">
        <ellipse class="fox-shadow" cx="19" cy="1" rx="80" ry="3.6" fill="#173977" opacity=".5"/>
        <g class="fox-bound">
          <g class="fox-far">${legs}</g>
          <g class="fox-tail">
            <path fill="url(#foxBrush)" d="M5-10C-21-10-29-35-70-22L-66-25Q-85-18-98-27Q-90-11-74-5L-80-6Q-60 7-34 2L-40 6Q-17 3 2 8Z"/>
            <path fill="#fff4dc" d="M-98-27Q-85-18-70-22L-66-25L-52-25L-65-18L-57-19L-64-12L-53-11L-60-7L-48 3Q-67 2-80-6L-74-5Q-90-11-98-27Z"/>
            <path fill="#9b2b1c" opacity=".65" d="M-58-10Q-39-5-28-8L-34-6Q-13-9 0 3Q-27-3-40 0Z"/>
            <path fill="#ffb440" d="M-62-19Q-47-26-26-16L-39-18L-33-15L-47-18L-44-16Z"/>
            <path fill="#eebf9d" d="M-87-16Q-74-9-64-10L-68-8L-59-7L-65-5L-54 0Q-75-3-87-16Z"/>
          </g>
          <path fill="url(#foxCoat)" d="M-14 4Q-13-16 7-16C30-16 44-11 61-21L57-17L76-25L82 0Q79 20 58 19C30 18 29 9 7 12L-8 15Z"/>
          <path fill="#ffe7c1" d="M1 11Q15 6 34 10L30 8Q46 12 58 7L63 18Q49 22 31 15L34 17Q18 10 1 11Z"/>
          <g color="#eb5016">${legs}</g>
          <path fill="url(#foxCoat)" d="M-14-2Q-6-18 12-15L39-12L27-10L32-6Q15-11 16 1L13-3Q7 7-4 5L-1 2Z"/>
          <path fill="#ffb14e" d="M-10-9Q0-20 20-15L33-13Q9-15 4-10L6-13Z"/>
          <path fill="#c03918" d="M14 0Q27-4 41 1L34 0L41 4L26 0L31 3Z"/>
          <path fill="#ffda82" d="M-7-12L4-17L2-15L13-16L7-14L18-14L-1-13Z"/>
          <g class="fox-head">
            <path fill="#54202a" d="M81-24L91-39Q94-30 91-21Z"/>
            <path fill="url(#foxCoat)" d="M43-9L56-19L52-20L70-25Q78-30 90-26L97-19L110-15Q101-8 89-7L76 8L74 4L67 16L60 11L56 3L50 4L54-6Z"/>
            <path fill="#fff1d4" d="M60-7L72-8L68-11Q78-13 85-11L109-16Q103-7 89-6L78 5L77 1L70 16L68 11L64 15L65 5L60 7L64-2Z"/>
            <path fill="#aa321d" d="M84-25L69-23L56-14L64-15L59-9L72-17L76-13Z"/>
            <path fill="#fd8325" d="M74-17Q66-25 67-40Q77-36 85-25Z"/>
            <path fill="#351c28" d="M76-20Q69-26 67-40Q75-37 79-32L73-34L82-26Z"/>
            <path fill="#ffcd87" d="M78-23L73-33L82-26Z"/>
            <path fill="#191930" d="M86-19Q90-22 94-19Q92-13 86-19M104-16Q113-20 110-14L107-13Z"/>
            <circle cx="91" cy="-19" r="1" fill="#fff4d2"/>
            <path d="M85-22l5-1M69-5l-4 5m6-3-3 7M97-10l-9 2m8-1-5 3" stroke="#ffd593" stroke-width=".8"/>
            <path d="M95-11Q100-10 107-14" stroke="#53282c" stroke-width=".9" fill="none"/>
          </g>
        </g>
        <g class="fox-spray" fill="#e0f2ff">
          <circle cx="-30" cy="-6" r="1.5"/><circle cx="-43" cy="-13" r="1.1"/><circle cx="-24" cy="-10" r="1.2"/>
          <path d="M-42-4l17 2 19 4h-28l-18-3 14 1Z"/>
        </g>
      </g>
    </g>
    <path class="forest-flakes" fill="url(#foxSnow)" opacity=".6" d="M0-136H990V360H0Z"/>
  </svg>`;
}

// 光景 03 · 左右翅膀从同一张透明贴图取样，以身体中轴为铰点。
function orchidScene() {
  return `<div class="morpho" aria-hidden="true"></div><div class="morpho distant" aria-hidden="true"></div>
    <svg class="orchid-gilt" viewBox="0 0 800 360" aria-hidden="true">
      <defs>
        <g id="goldLeaf" stroke="#c6a15d" stroke-width=".8" fill="none">
          <path d="M0 0C-35-25-57 12-87-1S-118-2-154-6M-13-5Q-32-16-44-10C-71 3-56 7-102-5M-32-8Q-40-24-57-19Q-45-9-32-8Z"/>
          <path d="M-22-6q-4-20-15-19q2 11 15 19m-32 5q-10 12-21 7q8-6 21-7m-42-3q-4-10-15-8q8 7 15 8" fill="#b89253"/>
          <circle cx="-134" cy="-5" r="1.8" fill="#f8d877"/>
        </g>
      </defs>
      <g transform="translate(584 93)">
        <use href="#goldLeaf"/><use href="#goldLeaf" transform="scale(-1 1)"/>
        <path d="M0 1Q-14-12 0-28Q14-12 0 1Z" fill="#225959" stroke="#edc77d"/><path d="M0-22L3-12 0-3-3-12Z" fill="#afe7dc"/>
      </g>
    </svg>`;
}

// 光景 04 · 三组轮毂按轮周与行程同步，车架独立随地势俯仰。
function lunarScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <linearGradient id="roverFoil" x2=".9" y2=".3">
        <stop stop-color="#66431e"/><stop offset=".12" stop-color="#ffcb63"/><stop offset=".24" stop-color="#ae6b13"/>
        <stop offset=".4" stop-color="#fff0a7"/><stop offset=".62" stop-color="#d48021"/><stop offset=".8" stop-color="#ffc559"/><stop offset="1" stop-color="#77410f"/>
      </linearGradient>
      <g id="roverWheel">
        <circle r="14.7" fill="#09090b" stroke="#b6b5b1" stroke-width="1.5" stroke-dasharray="1 2"/>
        <circle r="11.6" stroke="#797978" stroke-width="3.5" stroke-dasharray="1 1.8"/>
        <circle r="8.5" fill="#55575a" stroke="#e0dbcc"/>
        <path d="M-8 0H8M0-8V8M-6-6 6 6M-6 6 6-6" stroke="#101013" stroke-width="2.3"/>
        <circle r="4.5" fill="url(#roverFoil)" stroke="#252422"/><circle r="2"/>
      </g>
      <path id="filmCross" d="M-6 0H6M0-6V6"/>
    </defs>
    <g fill="none" stroke="#d0d7df" opacity=".6" stroke-width=".8">
      <use href="#filmCross" x="51" y="39"/><use href="#filmCross" x="51" y="206"/>
      <use href="#filmCross" x="750" y="39"/><use href="#filmCross" x="750" y="206"/>
      <use href="#filmCross" x="470" y="39"/><use href="#filmCross" x="470" y="206"/>
      <path d="M561 39h-11v11m134-11h11v11M550 169v11h11m123 0h11v-11" stroke="#ff913b"/>
    </g>
    <g class="rover-drive"><g class="rover-gear">
      <path fill="#08080bdd" d="M15 0l27-8 91 1 79 4-26 3 34 3-95 2-29-2-37 3Z"/>
      <g class="rover-frame" stroke="#1b1a1c" stroke-linejoin="round">
        <path d="M18-28l18-14h81l22 19-12 1-19-10H41l-15 9Z" fill="#aaa9a8" stroke-width="2"/>
        <path d="M34-40h88l-9 12H37Z" fill="#141316"/>
        <path d="M31-66l80-1 13 9v24H31Z" fill="url(#roverFoil)" stroke-width="1.5"/>
        <path d="M29-65h77v7H29zm-9 6h16v19H20zm84 0h25v19h-25Z" fill="#efebe1"/>
        <path d="M40-62v26m5-26v28m27-30v28m5-27v29m22-29v28M24-56v12m4-12v12m4-12v12" stroke-width="2"/>
        <path d="M36-39l36-17-17 19 35-17 8 12m-61-8 35 11m34-16h17v4h-17Z" stroke="#fff4ce" opacity=".66" fill="none"/>
        <path d="M31-69H8v-3h101v4H31Z" fill="#ced6de"/>
        <path d="M12-72l10-12h73l10 12Z" fill="#192944" stroke="#efe6cf"/>
        <path d="M21-78h79m-70-6-6 12m17-12-3 12m15-12v12m13-12 2 12m11-12 5 12" stroke="#92a8bf" stroke-width=".8"/>
        <path d="M92-69l-4-45h5l5 45Z" fill="#d5d2c8"/>
        <path d="M81-119h26v12H81Z" fill="#f5f1e8"/><path d="M99-118h10v10H99Z" fill="#0e1011"/>
        <circle cx="105" cy="-114" r="2.5" fill="#7daccb"/><path d="M92-111l-6 17 9 8" fill="none" stroke="#735331" stroke-width="2"/>
        <path d="M49-73v-21l-12-15m12 16 9-15" fill="none" stroke="#aaa" stroke-width="2"/>
        <g class="rover-dish">
          <path d="M29-97l32-19Q59-85 29-97Z" fill="#d7dbd8"/>
          <path d="M29-97l10-20 22 1m-22-1 13 20" stroke="#d0d1ce" stroke-width="1.3" fill="none"/>
          <circle cx="39" cy="-117" r="3" fill="url(#roverFoil)"/>
        </g>
        <path d="M26-16l34-24 18 25 22-25 30 24" fill="none" stroke-width="6"/>
        <path d="M26-18l34-24 18 25 22-25 30 24" fill="none" stroke="#c4bcb1" stroke-width="2.5"/>
        <path d="M127-54q18-1 16 16l10 5-3 5-13-5-4-14h-6Z" fill="#b1aba0"/>
        <circle cx="125" cy="-46" r="2" fill="#fb7431"/>
      </g>
      ${[26,78,130].map(x => `<g transform="translate(${x} -15)"><g class="rover-wheel"><use href="#roverWheel"/></g></g>`).join("")}
    </g></g>
  </svg>`;
}

// 光景 05 · 护栏、车身和喷流分别运动。
function nightlineScene() {
  return `<div class="skyway" aria-hidden="true"></div><div class="hover-cab" aria-hidden="true"><i></i><i></i></div>
    <div class="city-streaks" aria-hidden="true"></div>`;
}

// 光景 06 · 弹珠的接触点与三只靶灯共用一个循环。
function pinballScene() {
  return `<div class="arcade-paddles" aria-hidden="true"><i></i><i></i></div>
    <svg class="arcade-glass" viewBox="0 0 800 360" aria-hidden="true">
    <defs>
      <radialGradient id="steelBall" cx=".32" cy=".24" r=".8">
        <stop stop-color="#fff"/><stop offset=".2" stop-color="#e0faff"/><stop offset=".46" stop-color="#92a6bc"/>
        <stop offset=".51" stop-color="#21334e"/><stop offset=".74" stop-color="#0b101c"/><stop offset=".94" stop-color="#fab95c"/><stop offset="1" stop-color="#6a351a"/>
      </radialGradient>
      <radialGradient id="targetLamp"><stop stop-color="#fff"/><stop offset=".35" stop-color="#ffeda1" stop-opacity=".9"/><stop offset="1" stop-color="#ff4500" stop-opacity="0"/></radialGradient>
    </defs>
    <g fill="url(#targetLamp)">
      <circle class="arcade-bumper" cx="503" cy="51" r="65"/>
      <circle class="arcade-bumper" cx="738" cy="146" r="65"/>
      <circle class="arcade-bumper" cx="448" cy="229" r="65"/>
      <g class="arcade-bulbs"><circle cx="136" cy="46" r="34"/><circle cx="328" cy="45" r="34"/><circle cx="125" cy="310" r="34"/><circle cx="286" cy="310" r="34"/></g>
    </g>
    <g class="silver-ball"><circle cx="2" cy="4" r="13" fill="#17040090"/><circle r="12" fill="url(#steelBall)" stroke="#3e3227"/>
      <path d="M-7-5q4-5 10-4l-2 3-7 3Z" fill="white"/><path d="M-9 4l4 4m11-9 4-2" stroke="#f4e5ba" stroke-width="1.4"/>
    </g>
  </svg>`;
}

function panorama(id) {
  if (id === "lange") return buildLangeDialSVG();
  if (id === "song") return riverScene();
  if (id === "leica") return viewfinderScene();
  if (id === "deco") return lighthouseScene();
  if (id === "whale") return whaleScene();
  if (id === "mesa") return mesaScene();
  if (id === "tape") return cassetteScene();
  if (id === "rainshop") return rainshopScene();
  if (id === "airmail") return airmailScene();
  if (id === "windmill") return windmillScene();
  if (id === "changan") return snowfoxScene();
  if (id === "orchid") return orchidScene();
  if (id === "lunar") return lunarScene();
  if (id === "nightline") return nightlineScene();
  if (id === "pinball") return pinballScene();
  return `<div class="starlight" aria-hidden="true"><i></i><i></i><i></i></div>
    <div class="saturn-orbit" aria-hidden="true">
      <div class="moon-path"><i></i></div><div class="moon-path ice"><i></i></div>
    </div>
    <div class="meteor" aria-hidden="true"></div>`;
}

function voyageTheme(id, sceneClass = "scene") {
  return `<main class="screen theme-${id} voyage no-dock" data-theme="${id}" data-music="false">
    <div class="${sceneClass}">
      ${panorama(id)}
      <time class="voyage-clock" aria-label="当前时间">
        <span data-clock-hh></span><i>:</i><span data-clock-mm></span>
        <small><span data-clock-s0></span><span data-clock-s1></span></small>
      </time>
      <div class="g-rail" data-track-progress>
        ${id === "leica" ? `<svg class="meter-scale" viewBox="0 0 420 26" aria-hidden="true">${LEICA_TICKS}</svg>` : ""}
        <div class="g-rail-fill" data-progress-fill></div>
        <div class="g-cursor-carrier" data-progress-carrier>
          ${id === "mesa" ? trainScene() : id === "airmail" ? mailPlane() : ""}
        </div>
      </div>
      <section class="voyage-music" data-lyric-stage>${lyricSlotHTML()}</section>
      ${dockHTML()}
      <aside class="theme-alert" data-alert-box aria-hidden="true">
        <img class="t-alert-icon" data-alert-icon alt=""/>
        <div class="t-alert-title" data-alert-title></div>
        <div class="t-alert-sub" data-alert-subtitle>新提醒 · 等待查看</div>
        <span class="t-alert-time" data-alert-time></span>
      </aside>
      ${pomodoroHudHTML()}
    </div>
  </main>`;
}

/** 按主题 ID 返回该主题完整的自包含 HTML 骨架 */
export function buildThemeMarkup(themeId) {
  const id = normalizeThemeId(themeId);
  if (["lange", "song", "leica", "deco", "whale", "mesa", "tape", "orbit", "rainshop", "airmail"].includes(id)) return voyageTheme(id);
  if (["windmill", "changan", "orchid", "lunar", "nightline", "pinball"].includes(id)) return voyageTheme(id, "scene tableau");

  // 0. 经典高定灵动岛（保留完整弹簧灵动岛与月光环绕流光切角，平滑无跳变过渡）
  if (id === "island") {
    return `
      <main class="screen theme-island no-lyrics no-dock" data-theme="island" data-music="false">
        <div class="ambient-stage" aria-hidden="true"></div>
        <section class="island-stage" aria-label="状态灵动岛">
          ${eclipseScene()}
          <div class="island-pill" id="island-pill" data-expanded="false" data-music="false">
            <div class="island-aura" aria-hidden="true"></div>
            <div class="island-rim" aria-hidden="true">
              <div class="island-rim-beam"></div>
            </div>
            <div class="island-clip">
              <div class="island-glow" id="island-glow" aria-hidden="true"></div>
              <div class="island-idle" id="island-idle">
                <time class="clock" aria-label="当前时间">
                  <span class="clock-hm" data-clock-hh>00</span><span class="clock-colon" aria-hidden="true">:</span><span class="clock-hm" data-clock-mm>00</span>
                  <span class="clock-sec" data-clock-ss>:00</span>
                </time>
              </div>
              <div class="island-alert" id="island-alert" aria-hidden="true">
                <div class="alert-icon-wrap">
                  <img class="alert-icon" data-alert-icon src="" alt="" />
                </div>
                <div class="alert-copy">
                  <div class="alert-title" data-alert-title></div>
                  <div class="alert-subtitle" data-alert-subtitle>新提醒 · 等待查看</div>
                </div>
                <span class="alert-time" data-alert-time>00:00</span>
              </div>
            </div>
          </div>
        </section>

        <section class="lyric-stage is-collapsed" data-lyric-stage aria-live="polite">
          ${lyricSlotHTML()}
        </section>

        ${dockHTML()}

        <div class="track-progress" data-track-progress aria-hidden="true">
          <div class="track-progress-fill" data-progress-fill></div>
        </div>
        ${pomodoroHudHTML()}
      </main>`;
  }

  // 2. 1974 IN-18 物理光学级真空辉光电子管（静默 6 支大管铺满 ↔ 听歌左泊 + VFD 功放窗）
  if (id === "nixie") {
    const segs = Array.from({ length: 30 }, (_, i) =>
      `<span class="vfd-seg ${i >= 25 ? "is-hot" : ""}" data-vfd-seg="${i}"></span>`
    ).join("");
    return `
      <main class="screen theme-nixie no-dock" data-theme="nixie" data-music="false">
        <div class="nixie-floor" aria-hidden="true"></div>
        ${tubeScope()}

        <aside class="theme-alert nixie-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>SIGNAL · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="nixie-stage-wrap">
          <!-- 静默大尺度 6 支辉光管列阵 -->
          <div class="mode-silent nixie-silent-rack">
            ${buildIN18Tube("data-clock-d0", "ns0")}
            ${buildIN18Tube("data-clock-d1", "ns1")}
            <div class="nixie-dots is-big"><span></span><span></span></div>
            ${buildIN18Tube("data-clock-d2", "ns2")}
            ${buildIN18Tube("data-clock-d3", "ns3")}
            <div class="nixie-gap"></div>
            ${buildIN18Tube("data-clock-s0", "ns4", true)}
            ${buildIN18Tube("data-clock-s1", "ns5", true)}
          </div>

          <!-- 音乐沉浸：4 支紧凑灯管左泊 + 复古 VFD 玻璃显像窗 -->
          <div class="mode-music nixie-music-row">
            <div class="nixie-compact-rack">
              ${buildIN18Tube("data-clock-d0", "nm0")}
              ${buildIN18Tube("data-clock-d1", "nm1")}
              <div class="nixie-dots"><span></span><span></span></div>
              ${buildIN18Tube("data-clock-d2", "nm2")}
              ${buildIN18Tube("data-clock-d3", "nm3")}
            </div>
            <div class="vfd-window">
              <div class="vfd-head">
                <span data-vfd-label>VFD · LINE MONITOR</span>
                <span class="vfd-time" data-track-time>00:00</span>
              </div>
              ${lyricSlotHTML("is-left-stage")}
              <div class="vfd-seg-row" data-vfd-row>${segs}</div>
            </div>
          </div>
        </div>

        ${dockHTML("dock-right")}
        ${pomodoroHudHTML()}
      </main>`;
  }

  // 6. 意大利 Solari di Udine 1966 机械翻页钟（MoMA 馆藏工业设计 · 真实 3D 重力物理翻页）
  if (id === "solari") {
    return `
      <main class="screen theme-solari no-dock" data-theme="solari" data-music="false">
        <header class="sf-header" aria-hidden="true">
          <div class="sf-brand-block">
            <span class="sf-orange-tag">SOLARI</span>
            <span class="sf-brand-sub">UDINE · 1966</span>
          </div>
          <div class="sf-route-strip">
            <span class="sf-route-silent">MILANO CENTRALE · LOCAL TIME</span>
            <span class="sf-route-music">AUDIO BOARD · NOW PLAYING</span>
          </div>
          <div class="sf-status-badge">
            <span class="sf-status-led"></span>
            <span class="sf-status-txt" data-track-time>ON TIME</span>
          </div>
        </header>

        <aside class="theme-alert sf-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>GATE ALERT · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="sf-board">
          ${stationExpress()}
          <div class="sf-rack">
            ${buildSolariFlapCard("d0")}
            ${buildSolariFlapCard("d1")}
            <div class="sf-colon" aria-hidden="true"><span></span><span></span></div>
            ${buildSolariFlapCard("d2")}
            ${buildSolariFlapCard("d3")}
            <div class="sf-sec-divider" aria-hidden="true"></div>
            ${buildSolariFlapCard("s0", "is-sec")}
            ${buildSolariFlapCard("s1", "is-sec")}
          </div>

          <div class="sf-lyric-plate">
            <div class="sf-plate-head">
              <span data-sf-plate-label>TRACK · LYRIC FLAP</span>
              <span class="sf-plate-tag">CIFRA 3</span>
            </div>
            ${lyricSlotHTML()}
            <div class="g-rail sf-rail" data-track-progress>
              <div class="g-rail-fill sf-rail-fill" data-progress-fill></div>
              <div class="g-cursor-carrier" data-progress-carrier>
                <span class="sf-slider-block"></span>
              </div>
            </div>
          </div>
        </div>

        <footer class="sf-footer">
          <span class="sf-rivet" aria-hidden="true"></span>
          <div class="sf-footer-center">
            <span class="sf-foot-meta">MECHANICAL SPLIT-FLAP SYSTEM · BREVETTO SOLARI</span>
            ${dockHTML()}
          </div>
          <span class="sf-rivet" aria-hidden="true"></span>
        </footer>
        ${pomodoroHudHTML()}
      </main>`;
  }

  // 7. 歌剧院勃艮第丝绒黑胶沙龙（实体 12 寸黑胶唱机常驻在场，静默泊车、听歌落针实转）
  if (id === "opera") {
    return `
      <main class="screen theme-opera no-dock" data-theme="opera" data-music="false">
        <div class="opera-curtain" aria-hidden="true"></div>
        <svg class="art-bg-svg" viewBox="0 0 1600 720" preserveAspectRatio="none" aria-hidden="true">
          <rect x="24" y="20" width="1552" height="680" rx="14" fill="none" stroke="rgba(217,179,108,0.34)" stroke-width="1.3"/>
          <rect x="36" y="32" width="1528" height="656" rx="9" fill="none" stroke="rgba(217,179,108,0.14)" stroke-width="0.8"/>
        </svg>

        <aside class="theme-alert opera-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>沙龙来笺 · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="opera-body">
          <div class="opera-turntable">${buildOperaTurntableSVG()}</div>
          <div class="opera-right">
            <div class="opera-right-top">
              <span class="opera-kicker">WIENER · SALON NOCTURNE</span>
              <span class="opera-rpm">PHONOGRAPH · 33⅓</span>
            </div>

            <div class="opera-clock-row">
              <div class="opera-main-clock">
                <span data-clock-hh>00</span><span class="colon-pulse opera-colon">:</span><span data-clock-mm>00</span>
                <span class="opera-sec" data-clock-ss>:00</span>
              </div>
            </div>

            <div class="opera-mid-stack">
              <div class="opera-silent-plaque">
                <span class="opera-plaque-line"></span>
                <span>ANALOGUE · STEREO SALON</span>
                <span class="opera-plaque-line"></span>
              </div>
              <div class="opera-music-pane">
                ${lyricSlotHTML("is-left-stage")}
                <div class="g-rail opera-rail" data-track-progress>
                  <div class="g-rail-fill opera-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="opera-dot"></span>
                  </div>
                </div>
              </div>
            </div>

            ${dockHTML("dock-right")}
          </div>
        </div>
        ${pomodoroHudHTML()}
      </main>`;
  }

  // 8. 麦景图 Hi-Fi 湖蓝双指针 VU 功放面板（双湖蓝模拟表头常驻 + 翠绿黑玻铭文 + 实体铝合金旋钮）
  return `
    <main class="screen theme-mcintosh no-dock" data-theme="mcintosh" data-music="false">
      <div class="mc-bezel-top" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-brand">McINTOSH <span class="mc-model">· MC-8765 STEREO POWER AMPLIFIER</span></span>
        <span class="mc-guard"><span class="mc-guard-led"></span>POWER GUARD</span>
        <span class="mc-screw"></span>
      </div>

      <aside class="theme-alert mc-alert" data-alert-box aria-hidden="true">
        <img class="t-alert-icon" data-alert-icon src="" alt="" />
        <div class="t-alert-copy">
          <div class="t-alert-title" data-alert-title></div>
          <div class="t-alert-sub" data-alert-subtitle>SIGNAL IN · 等待查看</div>
        </div>
        <span class="t-alert-time" data-alert-time>00:00</span>
      </aside>

      <div class="mc-chassis">
        <div class="mc-meters-row">
          ${buildMcVuMeter("l", "mcl")}
          <div class="mc-center-display">
            <div class="mc-green-clock">
              <span data-clock-hh>00</span><span class="colon-pulse mc-colon">:</span><span data-clock-mm>00</span>
              <span class="mc-sec" data-clock-ss>:00</span>
            </div>
            <div class="mc-center-meta" data-track-time>OUTPUT · STANDBY</div>
          </div>
          ${buildMcVuMeter("r", "mcr")}
        </div>

        <div class="mc-lyric-bay">
          ${lyricSlotHTML()}
          <div class="g-rail mc-rail" data-track-progress>
            <div class="g-rail-fill mc-rail-fill" data-progress-fill></div>
            <div class="g-cursor-carrier" data-progress-carrier>
              <span class="mc-rail-dot"></span>
            </div>
          </div>
        </div>

        <div class="mc-bottom-deck">
          ${buildMcKnob("INPUT", -42, "mkl")}
          <div class="mc-dock-center">
            <div class="mc-spectrum" aria-hidden="true">
              ${Array.from({length:32},(_,i)=>`<i style="animation-delay:-${(i*31%67)/23}s"></i>`).join("")}
            </div>
            ${dockHTML()}
          </div>
          ${buildMcKnob("GAIN", 34, "mkr")}
        </div>
      </div>

      <div class="mc-bezel-bottom" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-spec">AUTOFORMER · 200W + 200W · 2Ω 4Ω 8Ω</span>
        <span class="mc-screw"></span>
      </div>
      ${pomodoroHudHTML()}
    </main>`;
}

/** 用纯 CSS 精确负 animation-delay 初始化朗格机械三针，实现 0% CPU 60fps 真实扫秒 */
export function syncLangeClockHands(rootEl) {
  const hEl = rootEl.querySelector('[data-lange-hand="h"]');
  const mEl = rootEl.querySelector('[data-lange-hand="m"]');
  const sEl = rootEl.querySelector('[data-lange-hand="s"]');
  if (!hEl || !mEl || !sEl) return;

  const now = new Date();
  const secFloat = now.getSeconds() + now.getMilliseconds() / 1000;
  const minFloat = now.getMinutes() * 60 + secFloat;
  const hourFloat = (now.getHours() % 12) * 3600 + minFloat;

  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
    for (const [hand, angle] of [[sEl, Math.floor(secFloat) * 6], [mEl, minFloat / 10], [hEl, hourFloat / 120]]) {
      hand.style.animation = "none";
      hand.style.transform = "rotate(" + angle + "deg)";
    }
    return;
  }
  for (const hand of [sEl, mEl, hEl]) hand.style.transform = "";
  sEl.style.animation = `langeSweep 60s linear -${secFloat.toFixed(3)}s infinite`;
  mEl.style.animation = `langeSweep 3600s linear -${minFloat.toFixed(2)}s infinite`;
  hEl.style.animation = `langeSweep 43200s linear -${hourFloat.toFixed(2)}s infinite`;
}

/** 驱动 Solari 1966 机械翻页卡片的丝滑 3D 重力下翻（仅数字变动瞬间触发，animationend 无缝落定） */
export function updateSolariDigits(rootEl, digitsMap, immediate = false) {
  for (const [slotKey, nextVal] of Object.entries(digitsMap)) {
    const card = rootEl.querySelector(`.sf-card[data-sf-slot="${slotKey}"]`);
    if (!card) continue;

    const topEl = card.querySelector("[data-sf-top]");
    const botEl = card.querySelector("[data-sf-bot]");
    const ftopEl = card.querySelector("[data-sf-ftop]");
    const fbotEl = card.querySelector("[data-sf-fbot]");
    const flipBotLeaf = fbotEl?.parentElement;
    if (!topEl || !botEl || !ftopEl || !fbotEl || !flipBotLeaf) continue;

    const prevVal = card.dataset.val;
    if (immediate || prevVal === undefined) {
      if (card._sfCleanup) card._sfCleanup();
      card.classList.remove("is-flipping");
      card.dataset.val = nextVal;
      topEl.textContent = nextVal;
      botEl.textContent = nextVal;
      ftopEl.textContent = nextVal;
      fbotEl.textContent = nextVal;
      continue;
    }

    if (prevVal === nextVal) continue;

    // 若上一次翻页尚未落定，先将旧态安全收束避免竞态闪帧
    if (card._sfCleanup) card._sfCleanup();

    const seq = (card._sfSeq || 0) + 1;
    card._sfSeq = seq;

    card.classList.remove("is-flipping");
    card.dataset.val = nextVal;
    topEl.textContent = nextVal;
    botEl.textContent = prevVal;
    ftopEl.textContent = prevVal;
    fbotEl.textContent = nextVal;

    // 双帧内单次重排重启 CSS 关键帧，确保 3D 翻页从 0° 精准起落
    void card.offsetWidth;
    card.classList.add("is-flipping");

    const finishFlip = () => {
      if (card._sfSeq !== seq) return;
      if (card._sfCleanup) card._sfCleanup();
      botEl.textContent = nextVal;
      ftopEl.textContent = nextVal;
      card.classList.remove("is-flipping");
    };

    const onAnimEnd = (evt) => {
      if (evt.target !== flipBotLeaf) return;
      finishFlip();
    };

    flipBotLeaf.addEventListener("animationend", onAnimEnd);
    const fallbackTimer = window.setTimeout(finishFlip, 640);

    card._sfCleanup = () => {
      flipBotLeaf.removeEventListener("animationend", onAnimEnd);
      window.clearTimeout(fallbackTimer);
      card._sfCleanup = null;
    };
  }
}
