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
      major ? "#D4AE5E" : "rgba(212,174,94,0.36)"
    }" stroke-width="${major ? "1.8" : "0.9"}" stroke-linecap="round"/>`;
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

const DECO_RAYS = (() => {
  let out = "";
  for (let i = 0; i < 24; i += 1) {
    const rad = (i * 15 * Math.PI) / 180;
    const x2 = (800 + 820 * Math.cos(rad)).toFixed(1);
    const y2 = (360 + 820 * Math.sin(rad)).toFixed(1);
    const major = i % 2 === 0;
    out += `<line x1="800" y1="360" x2="${x2}" y2="${y2}" stroke="#E4C06F" stroke-width="${
      major ? "1.3" : "0.7"
    }" opacity="${major ? "0.22" : "0.1"}"/>`;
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

/** 单支物理光学级 IN-18 真空辉光电子管 SVG（含幽灵阴极叠层与拉丝黄铜法兰） */
function buildIN18Tube(slotAttr, uid, small = false) {
  return `
    <div class="in18-wrap">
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
      ${VINYL_STROBE_DOTS}
      <!-- 12 寸立体沟槽黑胶唱片 -->
      <g class="opera-vinyl-spin">
        <circle cx="122" cy="130" r="100" fill="#08080A" stroke="rgba(255,235,205,0.16)" stroke-width="0.9" />
        ${VINYL_GROOVES}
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

/** 朗格精密月相表盘 SVG（三针由纯 CSS keyframes + 精准负 delay 驱动，0 JS 轮询） */
function buildLangeDialSVG() {
  return `
    <svg viewBox="0 0 240 240" class="lange-dial-svg">
      <defs>
        <radialGradient id="ldial" cx="45%" cy="38%" r="62%">
          <stop offset="0%" stop-color="#11362c" />
          <stop offset="60%" stop-color="#071b16" />
          <stop offset="100%" stop-color="#030a08" />
        </radialGradient>
        <linearGradient id="lbezel" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stop-color="#e7ca84" />
          <stop offset="45%" stop-color="#9e7830" />
          <stop offset="100%" stop-color="#533d15" />
        </linearGradient>
        <clipPath id="lmoon">
          <path d="M84 166 A36 36 0 0 1 156 166 A20 20 0 0 0 134 168 A20 20 0 0 0 106 168 A20 20 0 0 0 84 166 Z" />
        </clipPath>
      </defs>
      <circle cx="120" cy="120" r="115" fill="none" stroke="url(#lbezel)" stroke-width="2.4" />
      <circle cx="120" cy="120" r="111" fill="url(#ldial)" stroke="rgba(198,155,60,0.22)" stroke-width="0.8" />
      <circle cx="120" cy="120" r="88" fill="none" stroke="rgba(198,155,60,0.14)" stroke-width="0.7" />
      <circle cx="120" cy="120" r="64" fill="none" stroke="rgba(198,155,60,0.08)" stroke-width="0.6" />
      ${LANGE_TICKS}
      <text x="120" y="45" text-anchor="middle" font-size="11" fill="#E3C787" class="clock-serif-text" letter-spacing="1">XII</text>
      <text x="197" y="124" text-anchor="middle" font-size="10" fill="#C69B3C" class="clock-serif-text">III</text>
      <text x="43" y="124" text-anchor="middle" font-size="10" fill="#C69B3C" class="clock-serif-text">IX</text>
      <g clip-path="url(#lmoon)">
        <rect x="80" y="128" width="80" height="48" fill="#091933" />
        <circle cx="101" cy="146" r="1.1" fill="#f3dca0" />
        <circle cx="137" cy="144" r="1" fill="#f3dca0" />
        <circle cx="144" cy="155" r="0.9" fill="#d8e3f5" />
        <circle cx="95" cy="156" r="0.8" fill="#d8e3f5" />
        <circle cx="120" cy="150" r="11" fill="#e5bf67" />
        <circle cx="125" cy="147" r="9.5" fill="#091933" />
      </g>
      <path d="M84 166 A36 36 0 0 1 156 166" fill="none" stroke="rgba(212,174,94,0.52)" stroke-width="1" />
      <g class="lange-hand lange-hand-h" data-lange-hand="h">
        <polygon points="120,62 123.5,120 120,130 116.5,120" fill="#F4EADE" stroke="#9e7830" stroke-width="0.6"/>
      </g>
      <g class="lange-hand lange-hand-m" data-lange-hand="m">
        <polygon points="120,38 122.6,120 120,134 117.4,120" fill="#F4EADE" stroke="#9e7830" stroke-width="0.5"/>
      </g>
      <g class="lange-hand lange-hand-s" data-lange-hand="s">
        <line x1="120" y1="142" x2="120" y2="30" stroke="#C69B3C" stroke-width="1.2" stroke-linecap="round"/>
        <circle cx="120" cy="136" r="2.2" fill="#C69B3C"/>
      </g>
      <circle cx="120" cy="120" r="4.2" fill="#C69B3C" stroke="#071b16" stroke-width="1.2"/>
      <circle cx="120" cy="120" r="1.4" fill="#FFF3D2"/>
    </svg>`;
}

// 近景鱼群与气泡独立于水下远景缓慢移动。
function whaleScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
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
    <circle cx="237" cy="16.5" r="2.1" fill="#fffbc9"/>
  </svg>`;
}

// 外壳、磁带和玻璃分层，转动时只有两枚齿轮需要重绘。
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
      ${[245,555].map((x,i)=>`<g transform="translate(${x} 175)">
        <circle r="${i ? 113 : 144}" fill="url(#winding)"/>
        <g fill="none" stroke="#e8b180" stroke-width=".55" opacity=".16">
          ${Array.from({length:i?23:33},(_,n)=>`<circle r="${44+n*3}"/>`).join("")}
        </g>
        <g class="hub"><use href="#reel"/></g>
      </g>`).join("")}
      <rect x="193" y="128" width="414" height="94" fill="url(#glass)"/>
      <path fill="#fff" opacity=".045" d="M320 127h61l-52 96h-61zm70 0h12l-52 96h-12zM553 127h19l-52 96h-19z"/>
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
    <path class="drizzle" fill="url(#drizzle)" opacity=".27" d="M0-149H800V360H0Z"/>
    <g class="puddles" stroke="#c9f6ff" fill="none" stroke-width=".85">
      <ellipse cx="78" cy="323" rx="26" ry="3.4"/><ellipse cx="608" cy="304" rx="18" ry="2.6"/>
      <ellipse cx="735" cy="341" rx="28" ry="3.8"/><ellipse cx="298" cy="333" rx="20" ry="2.5"/>
    </g>
  </svg>`;
}

// 邮戳中间留出时分，翼形信封与飞艇上的徽记呼应。
function airmailScene() {
  return `<svg viewBox="0 0 800 360" aria-hidden="true">
    <path class="brass-glint" fill="#ffffe3" d="M308 67l1.6 7.4L317 76l-7.4 1.6L308 85l-1.6-7.4L299 76l7.4-1.6Z"/>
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

function panorama(id) {
  if (id === "whale") return whaleScene();
  if (id === "mesa") return mesaScene();
  if (id === "tape") return cassetteScene();
  if (id === "rainshop") return rainshopScene();
  if (id === "airmail") return airmailScene();
  return `<div class="starlight" aria-hidden="true"><i></i><i></i><i></i></div>`;
}

function voyageTheme(id) {
  return `<main class="screen theme-${id} voyage no-dock" data-theme="${id}" data-music="false">
    <div class="scene">
      ${panorama(id)}
      <time class="voyage-clock" aria-label="当前时间">
        <span data-clock-hh></span><i>:</i><span data-clock-mm></span>
        <small><span data-clock-s0></span><span data-clock-s1></span></small>
      </time>
      <div class="g-rail" data-track-progress>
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
    </div>
  </main>`;
}

/** 按主题 ID 返回该主题完整的自包含 HTML 骨架 */
export function buildThemeMarkup(themeId) {
  const id = normalizeThemeId(themeId);

  if (["whale", "mesa", "tape", "orbit", "rainshop", "airmail"].includes(id)) return voyageTheme(id);

  // 0. 经典高定灵动岛（保留完整弹簧灵动岛与月光环绕流光切角，平滑无跳变过渡）
  if (id === "island") {
    return `
      <main class="screen theme-island no-lyrics no-dock" data-theme="island" data-music="false">
        <div class="ambient-stage" aria-hidden="true"></div>
        <section class="island-stage" aria-label="状态灵动岛">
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
      </main>`;
  }

  // 1. 朗格萨克森天文月相表盘（同一机械表盘无缝缩放：静默大日历座钟 ↔ 听歌乐章）
  if (id === "lange") {
    return `
      <main class="screen theme-lange no-dock" data-theme="lange" data-music="false">
        <div class="lange-glow" aria-hidden="true"></div>

        <aside class="theme-alert lange-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>新提醒 · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="lange-body">
          <div class="lange-dial-col">${buildLangeDialSVG()}</div>
          <div class="lange-right-col">
            <div class="lange-top-row">
              <div class="lange-bigdate">
                <span class="lange-cell" data-clock-d0>0</span>
                <span class="lange-cell" data-clock-d1>0</span>
                <span class="lange-colon colon-pulse">:</span>
                <span class="lange-cell" data-clock-d2>0</span>
                <span class="lange-cell" data-clock-d3>0</span>
                <span class="lange-sec" data-clock-ss>:00</span>
              </div>
              <span class="lange-status-tag" data-status-tag>GLASHÜTTE</span>
            </div>

            <div class="lange-mid-stack">
              <div class="lange-silent-sub">GLASHÜTTE · I/SA</div>
              <div class="lange-music-pane">
                ${lyricSlotHTML("is-left-stage")}
                <div class="g-rail lange-rail" data-track-progress>
                  <div class="g-rail-fill lange-rail-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="lange-diamond"></span>
                  </div>
                </div>
              </div>
            </div>

            ${dockHTML("dock-right")}
          </div>
        </div>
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
      </main>`;
  }

  // 3. 宋代马远边角夜山手卷（静默殿堂大字 + 静观夜月朱印 ↔ 听歌左上题跋 + 听雪夜月）
  if (id === "song") {
    return `
      <main class="screen theme-song no-dock" data-theme="song" data-music="false">
        <svg class="art-bg-svg" viewBox="0 0 1600 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <radialGradient id="smoon" cx="74%" cy="22%" r="36%">
              <stop offset="0%" stop-color="#f2e7cf" stop-opacity="0.19" />
              <stop offset="35%" stop-color="#96a6ad" stop-opacity="0.08" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0" />
            </radialGradient>
            <linearGradient id="sm1" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#353d44" stop-opacity="0.46" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="sm2" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#22282e" stop-opacity="0.68" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0" />
            </linearGradient>
            <linearGradient id="sm3" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#13171b" stop-opacity="0.88" />
              <stop offset="100%" stop-color="#040506" stop-opacity="0.1" />
            </linearGradient>
          </defs>
          <rect width="1600" height="720" fill="url(#smoon)" class="song-mist" />
          <circle cx="1184" cy="158" r="24" fill="#efe4cc" opacity="0.24" />
          <circle cx="1184" cy="158" r="14" fill="#f7efdd" opacity="0.48" />
          <path d="M-20 460 C 120 390, 210 270, 310 250 C 400 232, 460 330, 590 365 C 740 405, 860 320, 990 335 C 1120 350, 1240 430, 1620 395 L1620 720 L-20 720 Z" fill="url(#sm1)" />
          <path d="M0 445 Q 340 405, 690 450 T 1420 420 L1600 440 L1600 520 L0 520 Z" fill="rgba(218,224,226,0.035)" class="song-mist" />
          <path d="M-20 555 C 190 465, 340 500, 520 460 C 710 418, 880 485, 1110 465 C 1320 446, 1460 510, 1620 485 L1620 720 L-20 720 Z" fill="url(#sm2)" />
          <path d="M-20 645 C 240 570, 480 635, 790 610 C 1090 585, 1340 620, 1620 575 L1620 720 L-20 720 Z" fill="url(#sm3)" />
          <path d="M235 282 C 272 256, 302 248, 336 258 C 378 272, 412 310, 462 332" fill="none" stroke="rgba(216,195,154,0.22)" stroke-width="1.3" stroke-linecap="round" />
          <g stroke-linecap="round" fill="none">
            <path d="M1610 88 C 1525 120, 1465 162, 1388 182 C 1332 196, 1295 180, 1252 204" stroke="#22262a" stroke-width="5.5" />
            <path d="M1486 146 C 1458 112, 1435 90, 1396 76" stroke="#1e2226" stroke-width="3.2" />
            <path d="M1412 175 C 1385 206, 1362 232, 1326 244" stroke="#1b1f23" stroke-width="2.6" />
            <path d="M1532 118 C 1502 152, 1482 192, 1455 215" stroke="#181c20" stroke-width="2.4" />
            <circle cx="1392" cy="74" r="3.6" fill="#e8ddc4" opacity="0.68" />
            <circle cx="1434" cy="96" r="2.8" fill="#e8ddc4" opacity="0.52" />
            <circle cx="1324" cy="244" r="3.4" fill="#e8ddc4" opacity="0.62" />
            <circle cx="1254" cy="203" r="3.8" fill="#c94f43" opacity="0.72" />
            <circle cx="1364" cy="186" r="2.6" fill="#e8ddc4" opacity="0.55" />
            <circle cx="1454" cy="216" r="3" fill="#e8ddc4" opacity="0.48" />
          </g>
        </svg>

        <aside class="theme-alert song-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>素笺已至 · 待阅</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="dual-stage">
          <div class="mode-silent song-silent-center">
            <div class="hero-clock song-hero-clock">
              <span data-clock-hh>00</span><span class="colon-pulse song-colon">:</span><span data-clock-mm>00</span>
              <span class="hero-sec" data-clock-ss>:00</span>
            </div>
            <div class="song-seal is-big"><span>夜</span><span>静</span><span>月</span><span>观</span></div>
          </div>

          <div class="mode-music song-music-layout">
            <div class="song-top-mark">
              <div class="song-top-clock">
                <span data-clock-hh>00</span><span class="colon-pulse song-colon">:</span><span data-clock-mm>00</span>
                <span class="mini-sec" data-clock-ss>:00</span>
              </div>
              <div class="song-seal"><span>夜</span><span>听</span><span>月</span><span>雪</span></div>
            </div>
            <div class="center-lyric-block">
              ${lyricSlotHTML()}
              <div class="g-rail song-rail" data-track-progress>
                <div class="g-rail-fill song-rail-fill" data-progress-fill></div>
                <div class="g-cursor-carrier" data-progress-carrier>
                  <span class="song-cinnabar-dot"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${dockHTML("dock-right")}
      </main>`;
  }

  // 4. 徕卡 M11 旁轴光学亮线取景器（静默中央冷铂金大字 ↔ 听歌顶部测光红针 + 35mm 电影字幕）
  if (id === "leica") {
    return `
      <main class="screen theme-leica no-dock" data-theme="leica" data-music="false">
        <div class="leica-coat" aria-hidden="true"></div>
        <div class="leica-frame" aria-hidden="true">
          <span class="lc tl"></span><span class="lc tr"></span>
          <span class="lc bl"></span><span class="lc br"></span>
        </div>
        <svg class="leica-cross" viewBox="0 0 24 24" aria-hidden="true">
          <line x1="12" y1="2" x2="12" y2="8" stroke="#F4F4F4" stroke-width="0.9"/>
          <line x1="12" y1="16" x2="12" y2="22" stroke="#F4F4F4" stroke-width="0.9"/>
          <line x1="2" y1="12" x2="8" y2="12" stroke="#F4F4F4" stroke-width="0.9"/>
          <line x1="16" y1="12" x2="22" y2="12" stroke="#F4F4F4" stroke-width="0.9"/>
        </svg>

        <aside class="theme-alert leica-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>ALERT · UNREAD</div>
          </div>
          <span class="leica-red-dot"></span>
        </aside>

        <div class="dual-stage">
          <div class="mode-silent leica-silent-layout">
            <div class="leica-topbar">
              <span class="leica-code">LEICA M · CHRONOGRAPH</span>
              <span class="leica-code"><span class="leica-red-dot is-dim"></span> STANDBY</span>
            </div>
            <div class="hero-clock leica-hero-clock">
              <span data-clock-hh>00</span><span class="colon-pulse leica-colon">:</span><span data-clock-mm>00</span>
              <span class="hero-sec" data-clock-ss>:00</span>
            </div>
            <div class="leica-foot"><span>OPTICAL · SILENT</span><span>20:9</span></div>
          </div>

          <div class="mode-music leica-music-layout">
            <div class="leica-topbar">
              <div class="leica-mini-clock">
                <span data-clock-hh>00</span><span class="colon-pulse leica-colon-soft">:</span><span data-clock-mm>00</span>
                <span class="mini-sec" data-clock-ss>:00</span>
              </div>
              <div class="leica-meter" data-track-progress>
                <svg viewBox="0 0 420 26" class="leica-meter-svg">
                  <line x1="10" y1="14" x2="410" y2="14" stroke="rgba(191,193,194,0.22)" stroke-width="1"/>
                  ${LEICA_TICKS}
                </svg>
                <div class="leica-meter-track">
                  <div class="leica-meter-fill" data-progress-fill></div>
                  <div class="g-cursor-carrier" data-progress-carrier>
                    <span class="leica-needle"></span>
                  </div>
                </div>
              </div>
              <span class="leica-code"><span class="leica-red-dot"></span> M · 50mm</span>
            </div>

            <div class="center-lyric-block">${lyricSlotHTML()}</div>

            <div class="leica-foot">
              <span data-track-time>T 00:00</span>
              <span>20:9</span>
            </div>
          </div>
        </div>

        ${dockHTML("dock-leica")}
      </main>`;
  }

  // 5. 巴黎 1925 · 盖茨比黑金阶梯浮雕座钟（克莱斯勒阶梯金翼 + 翡翠冠冕 + 黄金慢摆）
  if (id === "deco") {
    return `
      <main class="screen theme-deco no-dock" data-theme="deco" data-music="false">
        <svg class="art-bg-svg" viewBox="0 0 1600 720" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <defs>
            <linearGradient id="dg" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#FAE5A6" />
              <stop offset="48%" stop-color="#C89B40" />
              <stop offset="100%" stop-color="#6A4D18" />
            </linearGradient>
            <linearGradient id="dwing" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stop-color="#192438" />
              <stop offset="50%" stop-color="#0B1322" />
              <stop offset="100%" stop-color="#060A12" />
            </linearGradient>
            <linearGradient id="dem1" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stop-color="#6CE8BC" />
              <stop offset="48%" stop-color="#128A62" />
              <stop offset="100%" stop-color="#063827" />
            </linearGradient>
            <radialGradient id="dpend" cx="38%" cy="35%" r="62%">
              <stop offset="0%" stop-color="#FFF3CA" />
              <stop offset="52%" stop-color="#D4A64A" />
              <stop offset="100%" stop-color="#6E4E16" />
            </radialGradient>
          </defs>
          <!-- 放射太阳神金芒 -->
          <g class="deco-rays">${DECO_RAYS}</g>
          <!-- 左右对称 4 级克莱斯勒阶梯浮雕金翼柱廊 -->
          <g>
            <!-- 左翼实体柱廊 -->
            <polygon points="36,84 114,84 114,636 36,636" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.6"/>
            <polygon points="114,124 184,124 184,596 114,596" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.4"/>
            <polygon points="184,168 242,168 242,552 184,552" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.2"/>
            <g stroke="#E4C06F" stroke-width="0.9" opacity="0.45">
              <line x1="58" y1="102" x2="58" y2="618"/><line x1="76" y1="102" x2="76" y2="618"/><line x1="94" y1="102" x2="94" y2="618"/>
              <line x1="136" y1="142" x2="136" y2="578"/><line x1="160" y1="142" x2="160" y2="578"/>
              <line x1="206" y1="186" x2="206" y2="534"/><line x1="224" y1="186" x2="224" y2="534"/>
            </g>
            <!-- 右翼实体柱廊（镜像） -->
            <polygon points="1486,84 1564,84 1564,636 1486,636" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.6"/>
            <polygon points="1416,124 1486,124 1486,596 1416,596" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.4"/>
            <polygon points="1358,168 1416,168 1416,552 1358,552" fill="url(#dwing)" stroke="url(#dg)" stroke-width="1.2"/>
            <g stroke="#E4C06F" stroke-width="0.9" opacity="0.45">
              <line x1="1506" y1="102" x2="1506" y2="618"/><line x1="1524" y1="102" x2="1524" y2="618"/><line x1="1542" y1="102" x2="1542" y2="618"/>
              <line x1="1440" y1="142" x2="1440" y2="578"/><line x1="1464" y1="142" x2="1464" y2="578"/>
              <line x1="1376" y1="186" x2="1376" y2="534"/><line x1="1394" y1="186" x2="1394" y2="534"/>
            </g>
          </g>
          <!-- 顶部克莱斯勒阶梯金冠与中央立体切面祖母绿翡翠 -->
          <g>
            <polygon points="560,72 640,42 720,42 764,18 836,18 880,42 960,42 1040,72 1010,88 590,88"
              fill="#0A1526" stroke="url(#dg)" stroke-width="1.6"/>
            <path d="M620,76 L720,52 L880,52 L980,76" fill="none" stroke="#E4C06F" stroke-width="0.9" opacity="0.65"/>
            <polygon points="800,24 824,52 800,80 776,52" fill="url(#dem1)" stroke="#FAE5A6" stroke-width="1.3"/>
            <polygon points="800,32 814,52 800,52" fill="rgba(220,255,242,0.52)"/>
          </g>
          <!-- 外轮廓阶梯装饰金框 -->
          <path d="M74 34 L1526 34 L1526 60 L1564 60 L1564 660 L1526 660 L1526 686 L74 686 L74 660 L36 660 L36 60 L74 60 Z"
            fill="none" stroke="url(#dg)" stroke-width="1.5" opacity="0.62"/>
          <!-- 底部阶梯台座与黄金机械慢摆窗口 -->
          <path d="M260,664 L668,664 A132,120 0 0 1 932,664 L1340,664 L1312,686 L288,686 Z"
            fill="#08111F" stroke="url(#dg)" stroke-width="1.4"/>
          <path d="M684,664 A116,104 0 0 1 916,664" fill="rgba(4,9,18,0.88)" stroke="rgba(228,192,111,0.5)" stroke-width="1.2"/>
          <!-- 真实慢摆黄金机械钟摆（纯 GPU transform 摆动，摆杆使用纯色避免垂直线渐变退化） -->
          <g class="deco-pendulum">
            <line x1="800" y1="440" x2="800" y2="612" stroke="#E4C06F" stroke-width="3.2" stroke-linecap="round" />
            <line x1="799" y1="440" x2="799" y2="612" stroke="#FFF3CA" stroke-width="1" opacity="0.65" />
            <circle cx="800" cy="624" r="24" fill="url(#dpend)" stroke="#FFF2C6" stroke-width="1.4" />
            <circle cx="800" cy="624" r="15" fill="none" stroke="#5A3F10" stroke-width="1.1" />
            <polygon points="800,614 808,624 800,634 792,624" fill="url(#dem1)" stroke="#FAE5A6" stroke-width="0.7" />
          </g>
        </svg>

        <aside class="theme-alert deco-alert" data-alert-box aria-hidden="true">
          <img class="t-alert-icon" data-alert-icon src="" alt="" />
          <div class="t-alert-copy">
            <div class="t-alert-title" data-alert-title></div>
            <div class="t-alert-sub" data-alert-subtitle>NEW DISPATCH · 等待查看</div>
          </div>
          <span class="t-alert-time" data-alert-time>00:00</span>
        </aside>

        <div class="dual-stage">
          <div class="mode-silent deco-silent-center">
            <div class="deco-shrine">
              <div class="deco-shrine-tag">PARIS · EXPOSITION MCMXXV</div>
              <div class="hero-clock deco-hero-clock">
                <span data-clock-hh>00</span><span class="colon-pulse deco-colon">:</span><span data-clock-mm>00</span>
                <span class="hero-sec" data-clock-ss>:00</span>
              </div>
            </div>
          </div>

          <div class="mode-music deco-music-layout">
            <div class="deco-crown">
              <span data-clock-hh>00</span><span class="colon-pulse deco-colon">:</span><span data-clock-mm>00</span>
              <span class="mini-sec" data-clock-ss>:00</span>
            </div>
            <div class="center-lyric-block">
              ${lyricSlotHTML()}
              <div class="g-rail deco-rail" data-track-progress>
                <div class="g-rail-fill deco-rail-fill" data-progress-fill></div>
                <div class="g-cursor-carrier" data-progress-carrier>
                  <span class="deco-diamond"></span>
                </div>
              </div>
            </div>
          </div>
        </div>

        ${dockHTML("dock-padded")}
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
          <div class="mc-dock-center">${dockHTML()}</div>
          ${buildMcKnob("GAIN", 34, "mkr")}
        </div>
      </div>

      <div class="mc-bezel-bottom" aria-hidden="true">
        <span class="mc-screw"></span>
        <span class="mc-spec">AUTOFORMER · 200W + 200W · 2Ω 4Ω 8Ω</span>
        <span class="mc-screw"></span>
      </div>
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
