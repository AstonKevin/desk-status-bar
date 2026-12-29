// 覆盖副屏离线主题记忆、蓝牙/USB 双通道、休眠暂停与恢复、通知 +N 收纳及管理台交互边界。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import {
  buildThemeMarkup,
  normalizeThemeId,
  syncLangeClockHands,
  updateSolariDigits,
} from "../src/themes.js";

const MAIN_SOURCE = readFileSync(new URL("../src/main.js", import.meta.url), "utf8");
const ADMIN_SOURCE = readFileSync(new URL("../../web-admin/admin.js", import.meta.url), "utf8");

// ---------------- 轻量 DOM 与时钟仿真环境 ----------------

class FakeClassList {
  constructor(el) {
    this.el = el;
    this.set = new Set();
  }
  _syncFromAttr(val) {
    this.set = new Set(String(val || "").trim().split(/\s+/).filter(Boolean));
  }
  add(...names) {
    for (const n of names) if (n) this.set.add(n);
    this.el._attrs.set("class", [...this.set].join(" "));
  }
  remove(...names) {
    for (const n of names) this.set.delete(n);
    this.el._attrs.set("class", [...this.set].join(" "));
  }
  contains(name) {
    return this.set.has(name);
  }
  toggle(name, force) {
    const on = force === undefined ? !this.set.has(name) : Boolean(force);
    if (on) this.add(name);
    else this.remove(name);
    return on;
  }
}

function camelToKebab(key) {
  return key.replace(/[A-Z]/g, (m) => "-" + m.toLowerCase());
}

class FakeElement {
  constructor(tag, env) {
    this.tagName = tag.toUpperCase();
    this._env = env;
    this._attrs = new Map();
    this.children = [];
    this.parentNode = null;
    this.classList = new FakeClassList(this);
    this.hidden = false;
    this.disabled = false;
    this.checked = false;
    this.inert = false;
    this.value = "";
    this.title = "";
    this.textContent = "";
    this.scrollTop = 0;
    this.offsetTop = 0;
    this.offsetHeight = 60;
    this._clientWidth = null;
    this._scrollWidth = null;
    this._listeners = new Map();
    this._styleProps = new Map();
    this.style = new Proxy(
      {
        setProperty: (k, v) => this._styleProps.set(k, String(v)),
        getPropertyValue: (k) => this._styleProps.get(k) || "",
      },
      {
        get: (target, prop) => (prop in target ? target[prop] : this._styleProps.get(prop) || ""),
        set: (target, prop, val) => {
          this._styleProps.set(prop, String(val));
          return true;
        },
      }
    );
    this.dataset = new Proxy(
      {},
      {
        get: (_, prop) => this._attrs.get("data-" + camelToKebab(String(prop))),
        set: (_, prop, val) => {
          this._attrs.set("data-" + camelToKebab(String(prop)), String(val));
          return true;
        },
      }
    );
  }

  get parentElement() {
    return this.parentNode;
  }
  get id() {
    return this._attrs.get("id") || "";
  }
  set id(val) {
    this._attrs.set("id", String(val));
  }
  get className() {
    return this._attrs.get("class") || "";
  }
  set className(val) {
    this._attrs.set("class", String(val));
    this.classList._syncFromAttr(val);
  }
  get offsetWidth() {
    return this.clientWidth;
  }
  get clientWidth() {
    if (this._clientWidth !== null) return this._clientWidth;
    if (this._env?.getElementWidth) return this._env.getElementWidth(this);
    return 696;
  }
  set clientWidth(val) {
    this._clientWidth = val;
  }
  get clientHeight() {
    return 360;
  }
  get scrollWidth() {
    if (this._scrollWidth !== null) return this._scrollWidth;
    if (this._env?.getScrollWidth) return this._env.getScrollWidth(this);
    return this.textContent.length * 36;
  }
  set scrollWidth(val) {
    this._scrollWidth = val;
  }

  setAttribute(name, value) {
    this._attrs.set(name, String(value));
    if (name === "class") this.classList._syncFromAttr(value);
  }
  getAttribute(name) {
    return this._attrs.has(name) ? this._attrs.get(name) : null;
  }
  hasAttribute(name) {
    return this._attrs.has(name);
  }

  appendChild(child) {
    if (child.parentNode) child.remove();
    child.parentNode = this;
    this.children.push(child);
    return child;
  }
  append(...nodes) {
    for (const node of nodes) this.appendChild(node);
  }
  prepend(child) {
    if (child.parentNode) child.remove();
    child.parentNode = this;
    this.children.unshift(child);
  }
  remove() {
    if (!this.parentNode) return;
    const idx = this.parentNode.children.indexOf(this);
    if (idx >= 0) this.parentNode.children.splice(idx, 1);
    this.parentNode = null;
  }
  replaceChildren(...nodes) {
    for (const child of this.children) child.parentNode = null;
    this.children = [];
    for (const node of nodes) this.appendChild(node);
  }
  set innerHTML(html) {
    this.replaceChildren();
    if (!html) return;
    parseHtmlInto(this, String(html), this._env);
  }
  addEventListener(type, fn) {
    if (!this._listeners.has(type)) this._listeners.set(type, []);
    this._listeners.get(type).push(fn);
  }
  dispatchEvent(type, event = {}) {
    const evt = {
      type,
      target: this,
      preventDefault() {},
      ...event,
    };
    for (const fn of this._listeners.get(type) || []) fn(evt);
  }
  click() {
    if (this.disabled) return;
    this.dispatchEvent("click");
  }
  focus() {
    this._env.focusedElement = this;
    this.dispatchEvent("focus");
  }
  blur() {
    if (this._env.focusedElement === this) this._env.focusedElement = null;
    this.dispatchEvent("blur");
  }
  scrollIntoView() {}

  animate(keyframes, options) {
    const handle = {
      type: "waapi",
      el: this,
      keyframes,
      options,
      active: true,
      cancel() {
        this.active = false;
      },
    };
    this._env.activeAnims.push(handle);
    return handle;
  }

  _matchesSimple(selector) {
    const s = selector.trim();
    const notMatch = s.match(/^(.*):not\(([^)]+)\)$/);
    if (notMatch) {
      return (!notMatch[1] || this._matchesSimple(notMatch[1])) && !this._matchesSimple(notMatch[2]);
    }
    let rest = s;
    const attrs = [];
    rest = rest.replace(/\[([^\]=]+)(?:="([^"]*)")?\]/g, (_, k, v) => {
      attrs.push([k.trim(), v]);
      return "";
    });
    const parts = rest.match(/([#.][^#.]+|[^#.]+)/g) || [];
    for (const part of parts) {
      if (part.startsWith("#")) {
        if (this.id !== part.slice(1)) return false;
      } else if (part.startsWith(".")) {
        if (!this.classList.contains(part.slice(1))) return false;
      } else if (this.tagName !== part.toUpperCase()) {
        return false;
      }
    }
    for (const [key, val] of attrs) {
      if (val === undefined) {
        if (!this.hasAttribute(key)) return false;
      } else if (this.getAttribute(key) !== val) {
        return false;
      }
    }
    return true;
  }

  querySelectorAll(selector) {
    const out = [];
    const walk = (node) => {
      for (const child of node.children) {
        if (child._matchesSimple(selector)) out.push(child);
        walk(child);
      }
    };
    walk(this);
    return out;
  }

  querySelector(selector) {
    return this.querySelectorAll(selector)[0] || null;
  }
}

const VOID_TAGS = new Set(["img", "input", "br", "hr", "meta", "link", "circle", "line", "path", "rect", "polygon", "stop", "use"]);

function parseHtmlInto(root, html, env) {
  const stack = [root];
  const tokenRe = /<!--[\s\S]*?-->|<\/([a-zA-Z0-9-]+)\s*>|<([a-zA-Z0-9-]+)([^>]*?)(\/?)>/g;
  let match;
  while ((match = tokenRe.exec(html))) {
    if (match[1]) {
      const closeTag = match[1].toUpperCase();
      while (stack.length > 1 && stack[stack.length - 1].tagName !== closeTag) {
        stack.pop();
      }
      if (stack.length > 1) stack.pop();
      continue;
    }
    if (!match[2]) continue;
    const tag = match[2];
    const attrStr = match[3] || "";
    const selfClose = Boolean(match[4]) || VOID_TAGS.has(tag.toLowerCase());
    const el = new FakeElement(tag, env);
    const attrRe = /([a-zA-Z0-9_:-]+)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'=<>`]+)))?/g;
    let a;
    while ((a = attrRe.exec(attrStr))) {
      const key = a[1];
      const val = a[2] ?? a[3] ?? a[4] ?? "";
      el.setAttribute(key, val);
    }
    stack[stack.length - 1].appendChild(el);
    if (!selfClose) stack.push(el);
  }
}

function createFakeTimers() {
  let now = 1000;
  let nextId = 1;
  const tasks = new Map();

  const setTimeoutFn = (fn, delay = 0) => {
    const id = nextId++;
    tasks.set(id, { id, fn, at: now + Math.max(0, Number(delay) || 0) });
    return id;
  };
  const clearTimeoutFn = (id) => {
    tasks.delete(id);
  };
  const advance = (ms) => {
    const target = now + ms;
    for (;;) {
      let earliest = null;
      for (const task of tasks.values()) {
        if (task.at <= target && (!earliest || task.at < earliest.at || (task.at === earliest.at && task.id < earliest.id))) {
          earliest = task;
        }
      }
      if (!earliest) break;
      tasks.delete(earliest.id);
      now = earliest.at;
      earliest.fn();
    }
    now = target;
  };
  return {
    now: () => now,
    setTimeout: setTimeoutFn,
    clearTimeout: clearTimeoutFn,
    advance,
    pendingCount: () => tasks.size,
  };
}

// 构造隔离的副屏前端运行沙箱，直接执行真实 web-display/src/main.js
function bootDisplay(options = {}) {
  const timers = createFakeTimers();
  const activeAnims = [];
  const wsInstances = [];
  const docListeners = new Map();
  const winListeners = new Map();

  const storageMap = new Map(Object.entries(options.storage || {}));
  const localStorage = {
    getItem(k) {
      if (options.throwStorage) throw new Error("SecurityError");
      return storageMap.has(k) ? storageMap.get(k) : null;
    },
    setItem(k, v) {
      if (options.throwStorage) throw new Error("SecurityError");
      storageMap.set(k, String(v));
    },
    removeItem(k) {
      storageMap.delete(k);
    },
  };

  const env = {
    activeAnims,
    stageWidths: {
      island: 696,
      leica: 376,
      pinball: 376,
      changan: 424,
      lange: 464,
      mcintosh: 480,
    },
    getElementWidth(el) {
      if (el.hasAttribute("data-dock-stage")) {
        const screen = themeStageEl.querySelector(".screen");
        const theme = screen?.getAttribute("data-theme") || "island";
        return env.stageWidths[theme] ?? 696;
      }
      if (el.hasAttribute("data-lyric-wrap")) return options.lyricWrapWidth ?? 600;
      return 800;
    },
    getScrollWidth(el) {
      if (el.hasAttribute("data-lyric-line")) {
        const text = el.querySelector("[data-lyric-base]")?.textContent || el.textContent;
        return text.length * 30;
      }
      return 100;
    },
  };

  const body = new FakeElement("body", env);
  const themeStageEl = new FakeElement("div", env);
  themeStageEl.id = "theme-stage";
  body.appendChild(themeStageEl);

  const document = {
    documentElement: new FakeElement("html", env),
    body,
    visibilityState: "visible",
    getElementById(id) {
      return id === "theme-stage" ? themeStageEl : null;
    },
    createElement(tag) {
      return new FakeElement(tag, env);
    },
    addEventListener(type, fn) {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
  };

  class FakeWebSocket {
    static CONNECTING = 0;
    static OPEN = 1;
    static CLOSING = 2;
    static CLOSED = 3;
    constructor(url) {
      this.url = url;
      this.readyState = FakeWebSocket.CONNECTING;
      this.sent = [];
      this.closed = false;
      this._listeners = new Map();
      wsInstances.push(this);
    }
    addEventListener(type, fn) {
      if (!this._listeners.has(type)) this._listeners.set(type, []);
      this._listeners.get(type).push(fn);
    }
    _emit(type, evt = {}) {
      for (const fn of this._listeners.get(type) || []) fn(evt);
    }
    open() {
      this.readyState = FakeWebSocket.OPEN;
      this._emit("open", {});
    }
    receive(objOrStr) {
      const data = typeof objOrStr === "string" ? objOrStr : JSON.stringify(objOrStr);
      this._emit("message", { data });
    }
    send(data) {
      this.sent.push(data);
    }
    close() {
      if (this.readyState === FakeWebSocket.CLOSED) return;
      this.closed = true;
      this.readyState = FakeWebSocket.CLOSED;
      this._emit("close", {});
    }
  }

  const fakeAnimate = (el, keyframes, opts) => {
    const handle = {
      type: "motion",
      el,
      keyframes,
      options: opts,
      active: true,
      stop() {
        this.active = false;
      },
    };
    activeAnims.push(handle);
    return handle;
  };

  const mediaListeners = [];
  const windowObj = {
    DsbBridge: options.bridge || undefined,
    parent: options.preview ? { isParent: true } : null,
    matchMedia: () => ({
      matches: Boolean(options.reduceMotion),
      addEventListener: (_, fn) => mediaListeners.push(fn),
    }),
    setTimeout: timers.setTimeout,
    clearTimeout: timers.clearTimeout,
    addEventListener(type, fn) {
      if (!winListeners.has(type)) winListeners.set(type, []);
      winListeners.get(type).push(fn);
    },
  };
  if (!options.preview) windowObj.parent = windowObj;

  const location = {
    protocol: "http:",
    host: "127.0.0.1:8765",
    origin: "http://127.0.0.1:8765",
    search: options.preview ? "?preview" : "",
  };
  const performance = { now: timers.now };
  const getComputedStyle = () => ({ fontSize: "16px" });
  const CSS = { escape: (s) => String(s) };

  // 去掉顶层静态 import，直接执行真实的 main.js 业务源码
  const bodyCode = MAIN_SOURCE.replace(/^import[\s\S]*?;\s*$/gm, "");
  const runner = new Function(
    "window",
    "document",
    "localStorage",
    "location",
    "performance",
    "WebSocket",
    "getComputedStyle",
    "CSS",
    "animate",
    "buildThemeMarkup",
    "normalizeThemeId",
    "syncLangeClockHands",
    "updateSolariDigits",
    bodyCode
  );

  const wrappedSyncLange = (root) => {
    const prev = globalThis.window;
    globalThis.window = windowObj;
    try {
      return syncLangeClockHands(root);
    } finally {
      globalThis.window = prev;
    }
  };

  runner(
    windowObj,
    document,
    localStorage,
    location,
    performance,
    FakeWebSocket,
    getComputedStyle,
    CSS,
    fakeAnimate,
    buildThemeMarkup,
    normalizeThemeId,
    wrappedSyncLange,
    updateSolariDigits
  );

  return {
    window: windowObj,
    document,
    body,
    themeStageEl,
    timers,
    storageMap,
    wsInstances,
    activeAnims,
    runningAnims: () => activeAnims.filter((a) => a.active),
    currentThemeId: () => themeStageEl.querySelector(".screen")?.getAttribute("data-theme"),
    emitWindow(type, evt) {
      for (const fn of winListeners.get(type) || []) fn(evt);
    },
    emitVisibility(state) {
      document.visibilityState = state;
      for (const fn of docListeners.get("visibilitychange") || []) fn({});
    },
  };
}

// ---------------- 1. 离线主题记忆与主题切换竞态 ----------------

test("离线主题记忆：首次启动恢复、损坏值回退、服务端覆写及非手机壳隔离", () => {
  // 1) 手机壳恢复合法缓存主题
  const restored = bootDisplay({
    bridge: { onWebReady() {}, onUsbConnection() {} },
    storage: { "dsb.theme": "changan" },
  });
  assert.equal(restored.currentThemeId(), "changan");

  // 2) 损坏存储值与存储异常均安全回退默认 island
  const broken = bootDisplay({
    bridge: { onWebReady() {}, onUsbConnection() {} },
    storage: { "dsb.theme": "unknown_corrupt_theme" },
  });
  assert.equal(broken.currentThemeId(), "island");
  // 连上电脑后收到与当前默认一致的 init_state，应顺带清洗损坏缓存为规范值
  broken.window.__dsbBluetooth(true);
  broken.window.__dsbOnMessage(JSON.stringify({ type: "init_state", theme: "island", awake: true, apps: [] }));
  assert.equal(broken.storageMap.get("dsb.theme"), "island");

  const blockedStorage = bootDisplay({
    bridge: { onWebReady() {}, onUsbConnection() {} },
    throwStorage: true,
  });
  assert.equal(blockedStorage.currentThemeId(), "island");

  // 3) 非手机壳（网页副屏）不读不写 localStorage
  const webClient = bootDisplay({ storage: { "dsb.theme": "changan" } });
  assert.equal(webClient.currentThemeId(), "island");
  webClient.wsInstances[0].open();
  webClient.wsInstances[0].receive({ type: "theme_update", theme: "song" });
  webClient.timers.advance(400);
  assert.equal(webClient.currentThemeId(), "song");
  assert.equal(webClient.storageMap.get("dsb.theme"), "changan");
});

test("主题切换防抖与竞态：快速连切 A->B->C 与快速回切 A->B->A 收敛", () => {
  const ctx = bootDisplay({
    bridge: { onWebReady() {}, onUsbConnection() {} },
    storage: { "dsb.theme": "island" },
  });
  ctx.window.__dsbBluetooth(true);

  // A -> B -> C（间隔 100ms），仅在最后一次 370ms 后挂载 C 并落盘
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "song" }));
  assert.equal(ctx.themeStageEl.classList.contains("is-switching"), true);
  ctx.timers.advance(100);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "changan" }));
  ctx.timers.advance(300);
  assert.equal(ctx.currentThemeId(), "island");
  ctx.timers.advance(100);
  assert.equal(ctx.currentThemeId(), "changan");
  assert.equal(ctx.themeStageEl.classList.contains("is-switching"), false);
  assert.equal(ctx.storageMap.get("dsb.theme"), "changan");

  // 快速回切 changan -> leica -> changan：立即取消切换且不销毁当前 DOM
  const screenBefore = ctx.themeStageEl.querySelector(".screen");
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "leica" }));
  assert.equal(ctx.themeStageEl.classList.contains("is-switching"), true);
  ctx.timers.advance(120);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "changan" }));
  assert.equal(ctx.themeStageEl.classList.contains("is-switching"), false);
  ctx.timers.advance(500);
  assert.equal(ctx.themeStageEl.querySelector(".screen"), screenBefore);
  assert.equal(ctx.currentThemeId(), "changan");
});

// ---------------- 2. 蓝牙 ↔ USB 双通道衔接 ----------------

test("双通道切换：断蓝牙转 USB、回蓝牙彻底释放 WS，以及交接窗口重复通知去重", () => {
  const usbStates = [];
  const syncCalls = [];
  const bridge = {
    onWebReady() {},
    onUsbConnection(connected) {
      usbStates.push(connected);
    },
    requestSync() {
      syncCalls.push(true);
    },
  };
  const ctx = bootDisplay({ bridge });

  // 1) 初始蓝牙断开 -> 1.5s 后自动拉起 USB WebSocket
  ctx.window.__dsbBluetooth(false);
  assert.equal(ctx.wsInstances.length, 0);
  ctx.timers.advance(1500);
  assert.equal(ctx.wsInstances.length, 1);
  assert.equal(ctx.wsInstances[0].url, "ws://127.0.0.1:8765/ws?client=usb");

  const usbWs = ctx.wsInstances[0];
  usbWs.open();
  usbWs.receive({
    type: "init_state",
    awake: true,
    theme: "island",
    apps: [{ id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: false }],
    lyrics: { playing: false },
  });
  assert.deepEqual(usbStates, [true]);

  // 2) 双通道交接并发窗口：USB 刚收到微信提醒，随即蓝牙连上并转发同一广播，应精准去重仅弹窗一次
  usbWs.receive({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true });
  const alertAnimsAfterUsb = ctx.activeAnims.filter((a) => a.el === ctx.themeStageEl.querySelector("#island-pill")).length;
  assert.equal(alertAnimsAfterUsb, 1);

  ctx.window.__dsbBluetooth(true);
  assert.equal(usbWs.closed, true);
  assert.deepEqual(usbStates, [true, false]);

  // 蓝牙在 100ms 内发来同条 app_badge，应被跨通道去重抑制，不重复弹灵动岛
  ctx.timers.advance(100);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true }));
  const alertAnimsAfterBtDup = ctx.activeAnims.filter((a) => a.el === ctx.themeStageEl.querySelector("#island-pill")).length;
  assert.equal(alertAnimsAfterBtDup, 1);

  // 同通道（蓝牙）再发一次新消息（如测试推送），不应被误拦截
  ctx.timers.advance(100);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true }));
  const alertAnimsAfterSecondBt = ctx.activeAnims.filter((a) => a.el === ctx.themeStageEl.querySelector("#island-pill")).length;
  assert.equal(alertAnimsAfterSecondBt, 2);

  // 切回蓝牙后长期等待不应再发起任何 USB WS 重连
  ctx.timers.advance(20000);
  assert.equal(ctx.wsInstances.length, 1);

  // 再次断开蓝牙，应自动重新建立 USB WS
  ctx.window.__dsbBluetooth(false);
  ctx.timers.advance(1500);
  assert.equal(ctx.wsInstances.length, 2);
});

// ---------------- 3. 休眠暂停动画与恢复 ----------------

test("休眠暂停所有运行中动画，解锁恢复长歌词滚动、曲目进度与静默换肤", () => {
  const powerCalls = [];
  const ctx = bootDisplay({
    bridge: {
      onWebReady() {},
      onUsbConnection() {},
      onScreenPower(awake) {
        powerCalls.push(awake);
      },
    },
    lyricWrapWidth: 320,
  });
  ctx.window.__dsbBluetooth(true);
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "init_state",
      awake: true,
      theme: "island",
      apps: [{ id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: false }],
      lyrics: {
        playing: true,
        instrumental: false,
        title: "长歌",
        artist: "乐队",
        line: "这是一句超过可视宽度需要平滑水平滚出后半句的超长测试歌词内容",
        line_start_ms: 1000,
        duration_ms: 8000,
        line_total_ms: 8000,
        line_elapsed_ms: 0,
        track_pos_ms: 30000,
        track_duration_ms: 240000,
        sync_seq: 1,
      },
    })
  );
  // 同时触发灵动岛展开和切肤中的竞态
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true }));
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "song" }));
  assert.ok(ctx.runningAnims().length > 0);

  // 收到熄屏指令：待切主题立刻落盘，所有动画（含灵动岛/歌词/进度）归零
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "screen_power", awake: false }));
  assert.equal(ctx.body.classList.contains("is-sleeping"), true);
  assert.equal(ctx.currentThemeId(), "song");
  assert.equal(ctx.storageMap.get("dsb.theme"), "song");
  assert.equal(ctx.runningAnims().length, 0);
  assert.deepEqual(powerCalls, [false]);

  // 休眠 2 秒后通过 init_state 唤醒并携带新主题 changan：应直接切入 changan 且无 is-switching 闪烁
  ctx.timers.advance(2000);
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "init_state",
      awake: true,
      theme: "changan",
      apps: [{ id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: true }],
      lyrics: {
        playing: true,
        instrumental: false,
        title: "长歌",
        artist: "乐队",
        line: "这是一句超过可视宽度需要平滑水平滚出后半句的超长测试歌词内容",
        line_start_ms: 1000,
        duration_ms: 6000,
        line_total_ms: 8000,
        line_elapsed_ms: 2000,
        track_pos_ms: 32000,
        track_duration_ms: 240000,
        sync_seq: 2,
      },
    })
  );
  assert.equal(ctx.body.classList.contains("is-sleeping"), false);
  assert.equal(ctx.currentThemeId(), "changan");
  assert.equal(ctx.themeStageEl.classList.contains("is-switching"), false);
  assert.equal(ctx.storageMap.get("dsb.theme"), "changan");
  assert.ok(ctx.runningAnims().length > 0);
  assert.equal(ctx.themeStageEl.querySelector("[data-lyric-wrap]").classList.contains("is-marquee"), true);
  // 确认长歌词滚动与曲目总进度动画均已按已过时间接续启动
  const lyricLineEl = ctx.themeStageEl.querySelector("[data-lyric-line]");
  const scrollAnim = ctx.runningAnims().find((a) => a.el === lyricLineEl && Array.isArray(a.keyframes?.x));
  assert.ok(scrollAnim, "解锁恢复后应重启超长歌词滚动动画");
  assert.ok(scrollAnim.keyframes.x[0] < 0 && scrollAnim.keyframes.x[1] < scrollAnim.keyframes.x[0]);
  const progressAnim = ctx.runningAnims().find((a) => a.type === "waapi");
  assert.ok(progressAnim, "解锁恢复后应重启曲目总进度动画");
  assert.deepEqual(powerCalls, [false, true]);
});

test("预览模式 /?preview 完全隔离真实连接，4 示例切换且不可见时暂停 0 动画", () => {
  const ctx = bootDisplay({ preview: true });
  assert.equal(ctx.wsInstances.length, 0);
  const origin = "http://127.0.0.1:8765";

  // 切换主题与 4 种示例（idle / lyrics / music / alert），绝不建立 WS
  for (const mode of ["idle", "lyrics", "music", "alert"]) {
    ctx.emitWindow("message", {
      origin,
      source: ctx.window.parent,
      data: { type: "preview", theme: "changan", mode, visible: true },
    });
  }
  assert.equal(ctx.wsInstances.length, 0);
  assert.equal(ctx.currentThemeId(), "changan");
  assert.ok(ctx.themeStageEl.querySelector("[data-dock-strip]").querySelector('.dock-item[data-app-id="wechat"]'));

  // 预览区域离开视口或标签页隐藏：立即休眠并停止所有动画
  ctx.emitWindow("message", {
    origin,
    source: ctx.window.parent,
    data: { type: "preview", theme: "changan", mode: "alert", visible: false },
  });
  assert.equal(ctx.body.classList.contains("is-sleeping"), true);
  assert.equal(ctx.runningAnims().length, 0);
});

// ---------------- 4. 通知 +N 收纳与渐进熄灭 ----------------

test("通知 +N 收纳：6/10/18 个未读不越界，熄灭中来新通知与重新点亮无竞态", () => {
  const ctx = bootDisplay({ bridge: { onWebReady() {}, onUsbConnection() {} } });
  ctx.window.__dsbBluetooth(true);

  const makeApps = (count) =>
    Array.from({ length: count }, (_, i) => ({
      id: "app" + i,
      name: "应用" + i,
      icon_url: "/icons/wechat.svg",
      color: "#07C160",
      unread: true,
    }));

  // 核查窄 Dock 主题（leica 容量 = floor(376 / 51.52) = 7）下 6/10/18 未读
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "leica" }));
  ctx.timers.advance(400);
  assert.equal(ctx.currentThemeId(), "leica");

  for (const count of [6, 10, 18]) {
    ctx.window.__dsbOnMessage(
      JSON.stringify({ type: "init_state", awake: true, theme: "leica", apps: makeApps(count), lyrics: { playing: false } })
    );
    const strip = ctx.themeStageEl.querySelector("[data-dock-strip]");
    const visibleItems = strip.querySelectorAll(".dock-item").filter((n) => !n.hidden);
    const more = strip.querySelector(".dock-more");
    if (count <= 7) {
      assert.equal(more, null);
      assert.equal(visibleItems.length, count);
    } else {
      assert.ok(more);
      assert.equal(more.textContent, "+" + (count - 7 + 1));
      assert.equal(visibleItems.length + 1, 7);
    }
  }

  // 满容 7 个时熄灭 app0，100ms 后 app7 点亮（仍共 7 个未读），不应因退场幽灵节点误显示 +N
  const apps8 = makeApps(8);
  apps8[7].unread = false;
  ctx.window.__dsbOnMessage(
    JSON.stringify({ type: "init_state", awake: true, theme: "leica", apps: apps8, lyrics: { playing: false } })
  );
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "app0", unread: false, trigger_island: false }));
  ctx.timers.advance(100);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "app7", unread: true, trigger_island: false }));
  const strip = ctx.themeStageEl.querySelector("[data-dock-strip]");
  assert.equal(strip.querySelector(".dock-more"), null);

  // 熄灭中途重新点亮 app0：旧的延迟熄灭动画必须立刻被 stop()，避免拉回透明
  const fadeAnimsBefore = ctx.activeAnims.filter(
    (a) => a.el?.dataset?.appId === "app0" && a.keyframes?.opacity === 0
  );
  assert.equal(fadeAnimsBefore.length, 1);
  assert.equal(fadeAnimsBefore[0].active, true);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "app0", unread: true, trigger_island: false }));
  assert.equal(fadeAnimsBefore[0].active, false);

  // 最后一个未读熄灭途中来新通知：640ms 后转为 is-collapsing 平滑收合，不留空洞
  const apps2 = makeApps(2);
  apps2[1].unread = false;
  ctx.window.__dsbOnMessage(
    JSON.stringify({ type: "init_state", awake: true, theme: "leica", apps: apps2, lyrics: { playing: false } })
  );
  const fadingNode = strip.querySelector('.dock-item[data-app-id="app0"]');
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "app0", unread: false, trigger_island: false }));
  ctx.timers.advance(300);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "app1", unread: true, trigger_island: false }));
  ctx.timers.advance(400);
  assert.equal(fadingNode.classList.contains("is-collapsing"), true);
});

// ---------------- 5. 管理台（web-admin）交互、隔离与只读态 ----------------

function bootAdmin(apiHandler) {
  const timers = createFakeTimers();
  const postedPreviews = [];
  const fetchCalls = [];
  const wsInstances = [];
  const elements = new Map();
  const env = { activeAnims: [], focusedElement: null };

  const makeEl = (tag, id) => {
    const el = new FakeElement(tag, env);
    if (id) {
      el.id = id;
      elements.set(id, el);
    }
    return el;
  };

  for (const id of [
    "adb-dot", "adb-text", "adb-meta", "lyric-dot", "lyric-text", "lyric-meta",
    "ws-clients", "server-port", "chk-autostart", "theme-grid", "theme-current-label",
    "scanner-panel", "scanner-filter", "scanner-list", "editor-panel", "editor-title",
    "app-list", "toast", "f-name", "f-id", "f-icon-url", "f-icon-preview",
    "f-icon-preview-box", "f-icon-upload", "f-exe-path", "f-color", "f-color-hex",
    "f-processes", "f-titles", "f-notify-kw", "f-ch-flash", "f-ch-toast",
    "f-ch-webhook", "f-enabled", "config-warning", "preview-name", "preview-desc",
    "btn-apply-preview", "theme-categories", "preview-prev", "preview-next",
    "btn-add-app", "btn-open-scanner", "btn-refresh", "btn-launch-app",
    "btn-adb-reconnect", "btn-screen-sleep", "btn-screen-wake", "btn-rescan",
    "btn-close-scanner", "btn-close-editor", "btn-extract-icon", "color-swatches",
    "pomo-card", "pomo-phase-pill", "pomo-phase-text", "pomo-cycle-dots", "pomo-timer",
    "pomo-label-input", "btn-pomo-primary", "btn-pomo-skip", "btn-pomo-reset",
    "pomo-progress-fill", "pomo-today-count", "pomo-today-minutes", "pomo-cfg-summary",
    "btn-pomo-settings", "pomo-settings", "pomo-cfg-focus", "pomo-cfg-short",
    "pomo-cfg-long", "pomo-cfg-cycles", "pomo-settings-hint", "btn-pomo-save-config",
  ]) {
    makeEl("div", id);
  }
  elements.get("scanner-panel").classList.add("is-hidden");
  elements.get("editor-panel").classList.add("is-hidden");
  elements.get("pomo-settings").hidden = true;

  const appForm = makeEl("form", "app-form");
  const submitBtn = makeEl("button");
  submitBtn.setAttribute("type", "submit");
  appForm.appendChild(submitBtn);

  const previewModes = makeEl("div", "preview-modes");
  for (const mode of ["idle", "lyrics", "music", "alert", "pomodoro"]) {
    const b = makeEl("button");
    b.setAttribute("data-mode", mode);
    b.setAttribute("aria-pressed", String(mode === "idle"));
    previewModes.appendChild(b);
  }

  const previewScreen = makeEl("iframe", "preview-screen");
  previewScreen.contentWindow = {
    postMessage(data, origin) {
      postedPreviews.push({ data, origin });
    },
  };

  const docListeners = new Map();
  const document = {
    hidden: false,
    get activeElement() {
      return env.focusedElement;
    },
    getElementById: (id) => elements.get(id) || null,
    createElement: (tag) => new FakeElement(tag, env),
    addEventListener: (type, fn) => {
      if (!docListeners.has(type)) docListeners.set(type, []);
      docListeners.get(type).push(fn);
    },
  };

  class FakeAdminWS {
    constructor(url) {
      this.url = url;
      wsInstances.push(this);
    }
    emitMessage(obj) {
      this.onmessage?.({ data: JSON.stringify(obj) });
    }
    emitClose() {
      this.onclose?.();
    }
  }

  class FakeIntersectionObserver {
    constructor(cb) {
      this.cb = cb;
    }
    observe() {}
  }

  const fetchFn = async (url, opts = {}) => {
    fetchCalls.push({ url, method: opts.method || "GET", body: opts.body });
    const result = await apiHandler(url, opts);
    return {
      ok: result.ok ?? true,
      status: result.status ?? 200,
      json: async () => result.body,
    };
  };

  const windowObj = {
    setTimeout: timers.setTimeout,
    clearTimeout: timers.clearTimeout,
    confirm: () => true,
  };
  const location = { protocol: "http:", host: "127.0.0.1:8765", origin: "http://127.0.0.1:8765" };
  const performance = { now: timers.now };

  const runner = new Function(
    "window",
    "document",
    "location",
    "performance",
    "fetch",
    "WebSocket",
    "IntersectionObserver",
    "setTimeout",
    "clearTimeout",
    ADMIN_SOURCE
  );
  runner(
    windowObj,
    document,
    location,
    performance,
    fetchFn,
    FakeAdminWS,
    FakeIntersectionObserver,
    timers.setTimeout,
    timers.clearTimeout
  );

  return {
    elements,
    timers,
    postedPreviews,
    fetchCalls,
    wsInstances,
    env,
    previewModes,
    appForm,
  };
}

test("管理台：5 分类筛选、键盘/悬停预览、4 示例隔离及离线/蓝牙/USB/只读态", async () => {
  let statusPayload = {
    port: 8765,
    theme: "island",
    awake: true,
    autostart: false,
    bt_ready: true,
    bt_clients: 0,
    usb_clients: 0,
    ws_clients: 0,
    config_error: null,
    adb: { connected: false, reverse_active: false, last_error: null },
    lyrics: { playing: false },
  };
  const ctx = bootAdmin(async (url) => {
    if (url === "/api/system/status") return { body: statusPayload };
    if (url === "/api/apps") return { body: [{ id: "wechat", name: "微信", enabled: true, color: "#07C160", icon_url: "/icons/wechat.svg", unread: false }] };
    return { body: { ok: true } };
  });

  const flush = () => new Promise((resolve) => setImmediate(resolve));
  await flush();

  // 1) 5 分类筛选按钮（全部 + 经典/典藏/器物/漫游/光景）
  const catButtons = ctx.elements.get("theme-categories").children;
  assert.deepEqual(
    catButtons.map((b) => b.textContent),
    ["全部", "经典", "典藏", "器物", "漫游", "光景"]
  );
  catButtons[2].click(); // 典藏（4 套）
  const visibleCards = ctx.elements.get("theme-grid").children.filter((c) => !c.hidden);
  assert.equal(visibleCards.length, 4);

  // 跨分类同步主题（光景里的 changan）后，按左箭头应正确落到当前分类最后一项（leica）
  ctx.wsInstances[0].emitMessage({ type: "theme_update", theme: "changan" });
  ctx.elements.get("preview-prev").click();
  assert.equal(ctx.elements.get("preview-name").textContent, "银盐公路");

  // 悬停预览 110ms 生效，提前离开取消
  const firstClassic = ctx.elements.get("theme-grid").children[0];
  catButtons[0].click(); // 全部
  firstClassic.dispatchEvent("pointerenter", { pointerType: "mouse" });
  ctx.timers.advance(50);
  firstClassic.dispatchEvent("pointerleave");
  ctx.timers.advance(200);
  assert.equal(ctx.elements.get("preview-name").textContent, "银盐公路");

  firstClassic.dispatchEvent("pointerenter", { pointerType: "mouse" });
  ctx.timers.advance(120);
  assert.equal(ctx.elements.get("preview-name").textContent, "高定灵动岛");

  // 2) 5 种示例切换仅发 postMessage，不触发任何真实推送请求
  const callsBeforeModes = ctx.fetchCalls.length;
  for (const btn of ctx.previewModes.children) btn.click();
  assert.equal(ctx.fetchCalls.length, callsBeforeModes);
  assert.deepEqual(
    ctx.postedPreviews.slice(-5).map((p) => p.data.mode),
    ["idle", "lyrics", "music", "alert", "pomodoro"]
  );

  // 3) 离线 / 蓝牙 / USB / 只读态提示
  assert.equal(ctx.elements.get("adb-text").textContent, "蓝牙待机 · 等待手机");

  statusPayload = { ...statusPayload, bt_clients: 1, adb: { connected: true, reverse_active: true } };
  ctx.wsInstances[0].emitMessage({ type: "connections" });
  await flush();
  assert.equal(ctx.elements.get("adb-text").textContent, "蓝牙 1 台");
  assert.equal(ctx.elements.get("adb-meta").textContent, "画面同步中 · USB 可用");

  statusPayload = { ...statusPayload, bt_clients: 0, usb_clients: 1, awake: false };
  ctx.wsInstances[0].emitMessage({ type: "screen_power", awake: false });
  await flush();
  assert.equal(ctx.elements.get("adb-text").textContent, "USB 1 台");
  assert.equal(ctx.elements.get("adb-meta").textContent, "副屏已休眠");

  // 4) config_error 只读态：锁列表、禁按钮、关编辑器、按钮变「仅预览」、提交与点击卡片均提示
  ctx.elements.get("btn-add-app").click();
  assert.equal(ctx.elements.get("editor-panel").classList.contains("is-hidden"), false);

  statusPayload = { ...statusPayload, config_error: "JSON 语法错误" };
  ctx.wsInstances[0].emitMessage({ type: "connections" });
  await flush();
  assert.equal(ctx.elements.get("config-warning").hidden, false);
  assert.equal(ctx.elements.get("btn-add-app").disabled, true);
  assert.equal(ctx.elements.get("btn-open-scanner").disabled, true);
  assert.equal(ctx.elements.get("app-list").inert, true);
  assert.equal(ctx.elements.get("editor-panel").classList.contains("is-hidden"), true);
  assert.equal(ctx.elements.get("btn-apply-preview").disabled, true);
  assert.equal(ctx.elements.get("btn-apply-preview").textContent, "仅预览");

  // 只读态点击卡片只预览并提示，不发 POST /api/system/theme
  const callsBeforeClick = ctx.fetchCalls.length;
  ctx.elements.get("theme-grid").children[1].click();
  assert.equal(ctx.fetchCalls.length, callsBeforeClick);
  assert.equal(ctx.elements.get("toast").textContent, "当前配置只读，可继续预览");

  // WS 断连提示与标题同步
  ctx.wsInstances[0].emitClose();
  assert.equal(ctx.elements.get("adb-text").textContent, "管理台连接中断");
  assert.equal(ctx.elements.get("adb-meta").title, "正在自动重连…");
  assert.equal(ctx.elements.get("ws-clients").textContent, "—");
});

// ---------------- 6. 副屏番茄钟：倒计时切换、专注静默、到点唤醒补弹与预览 ----------------

function makePomodoro(overrides = {}) {
  return {
    active: true,
    status: "running",
    phase: "focus",
    next_phase: "short_break",
    cycle: 1,
    total_cycles: 4,
    remaining_ms: 1500000,
    total_ms: 1500000,
    label: "写论文",
    alert_seq: 0,
    today_completed: 0,
    today_focus_minutes: 0,
    config: {
      focus_minutes: 25,
      short_break_minutes: 5,
      long_break_minutes: 15,
      cycles_before_long_break: 4,
    },
    ...overrides,
  };
}

test("番茄钟倒计时：<60m 与 >=60m 槽位切换、本地锚点递减、暂停冻结与切主题保持", () => {
  const ctx = bootDisplay({ bridge: { onWebReady() {}, onUsbConnection() {} } });
  ctx.window.__dsbBluetooth(true);

  // 1) 兼容旧 InitState（不含 pomodoro 字段）默认保持 idle 普通时钟态
  ctx.window.__dsbOnMessage(
    JSON.stringify({ type: "init_state", awake: true, theme: "island", apps: [], lyrics: { playing: false } })
  );
  let screen = ctx.themeStageEl.querySelector(".screen");
  assert.equal(screen.dataset.pomodoro, "false");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-hud]").getAttribute("aria-hidden"), "true");

  // 2) >=60 分钟（01:00:02）：主 4 位显示 HH:MM，保留小秒数槽且 data-pomo-hours="true"
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ remaining_ms: 3602000, total_ms: 5400000, label: "深度写作" }),
    })
  );
  assert.equal(screen.dataset.pomodoro, "true");
  assert.equal(screen.dataset.pomoHours, "true");
  assert.equal(screen.dataset.pomoPhase, "focus");
  assert.equal(screen.dataset.pomoStatus, "running");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-hh]").textContent, "01");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-mm]").textContent, "00");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-ss]").textContent, ":02");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "专注 1/4 · 深度写作");

  // 推进 3 秒后跨过 60 分钟阈值 -> 自动切为 MM:SS（59:59）并隐藏小秒数槽
  ctx.timers.advance(3050);
  assert.equal(screen.dataset.pomoHours, "false");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-hh]").textContent, "59");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-mm]").textContent, "59");

  // 3) 暂停态冻结剩余时间，切换文案并停止进度动画
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "paused", remaining_ms: 1495000, total_ms: 1500000 }),
    })
  );
  assert.equal(screen.dataset.pomoStatus, "paused");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-hh]").textContent, "24");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-mm]").textContent, "55");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "已暂停 · 专注 1/4");
  const pomoFill = ctx.themeStageEl.querySelector("[data-pomo-fill]");
  assert.equal(ctx.runningAnims().some((a) => a.el === pomoFill), false);
  ctx.timers.advance(5000);
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-mm]").textContent, "55");

  // 4) 切主题（solari 翻页钟、nixie 辉光管）完整保留番茄钟状态、顶栏与倒计时读数
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "running", remaining_ms: 605000, total_ms: 1500000, label: "" }),
    })
  );
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "solari" }));
  ctx.timers.advance(400);
  assert.equal(ctx.currentThemeId(), "solari");
  screen = ctx.themeStageEl.querySelector(".screen");
  assert.equal(screen.dataset.pomodoro, "true");
  assert.equal(screen.dataset.pomoHours, "false");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "专注 1/4");
  assert.equal(ctx.themeStageEl.querySelector('.sf-card[data-sf-slot="d0"]').dataset.val, "1");
  assert.equal(ctx.themeStageEl.querySelector('.sf-card[data-sf-slot="d1"]').dataset.val, "0");
  assert.equal(ctx.themeStageEl.querySelector('.sf-card[data-sf-slot="d2"]').dataset.val, "0");
  assert.equal(ctx.themeStageEl.querySelector('.sf-card[data-sf-slot="d3"]').dataset.val, "5");

  // 切换到 nixie 辉光管：验证主 4 位倒计时与小秒管节点就位
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "nixie" }));
  ctx.timers.advance(400);
  assert.equal(ctx.currentThemeId(), "nixie");
  assert.equal(ctx.themeStageEl.querySelectorAll(".in18-wrap.is-sec-tube").length, 2);
  assert.equal(ctx.themeStageEl.querySelector(".screen").dataset.pomodoro, "true");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-d0]").textContent, "1");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-d1]").textContent, "0");
});

test("番茄钟通知联动：专注静默顶部弹窗但保留底部 Dock，休息与等待态恢复弹窗", () => {
  const ctx = bootDisplay({ bridge: { onWebReady() {}, onUsbConnection() {} } });
  ctx.window.__dsbBluetooth(true);

  const apps = [
    { id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: false },
    { id: "qq", name: "QQ", icon_url: "/icons/qq.svg", color: "#12B7F5", unread: false },
  ];
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "init_state",
      awake: true,
      theme: "island",
      apps,
      lyrics: { playing: false },
      pomodoro: makePomodoro({ status: "running", phase: "focus", remaining_ms: 1200000 }),
    })
  );

  // 1) 专注 running 态收到微信提醒：底部 Dock 点亮，顶部灵动岛保持静默不展开
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true }));
  const strip = ctx.themeStageEl.querySelector("[data-dock-strip]");
  const pill = ctx.themeStageEl.querySelector("#island-pill");
  assert.ok(strip.querySelector('.dock-item[data-app-id="wechat"]'));
  assert.equal(pill.dataset.expanded, "false");

  // 2) 专注 paused 态依然静默顶部弹窗，但更新底部 Dock
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "paused", phase: "focus", remaining_ms: 1190000 }),
    })
  );
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "qq", unread: true, trigger_island: true }));
  assert.ok(strip.querySelector('.dock-item[data-app-id="qq"]'));
  assert.equal(pill.dataset.expanded, "false");

  // 3) 短休息态恢复正常弹窗
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "running", phase: "short_break", next_phase: "focus", remaining_ms: 300000, total_ms: 300000 }),
    })
  );
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "短休息 · 1/4");
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true }));
  assert.equal(pill.dataset.expanded, "true");
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-title]").textContent, "微信");
});

test("番茄钟到点视觉提醒、锁屏静默停动画与唤醒补弹提醒，且不污染普通应用 Dock", () => {
  const ctx = bootDisplay({ bridge: { onWebReady() {}, onUsbConnection() {} } });
  ctx.window.__dsbBluetooth(true);

  const apps = [{ id: "wechat", name: "微信", icon_url: "/icons/wechat.svg", color: "#07C160", unread: false }];
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "init_state",
      awake: true,
      theme: "song",
      apps,
      lyrics: { playing: false },
      pomodoro: makePomodoro({ status: "running", phase: "focus", remaining_ms: 60000, total_ms: 1500000, alert_seq: 0 }),
    })
  );
  // 等待 370ms 切主题幕暗过渡完成，确保挂载 song 主题
  ctx.timers.advance(400);
  assert.equal(ctx.currentThemeId(), "song");

  // 1) 亮屏自然到点（alert_seq 0 -> 1）：复用主题 alertBox 弹出柔和提醒，不改微信 Dock
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "waiting", phase: "focus", next_phase: "short_break", remaining_ms: 0, alert_seq: 1 }),
    })
  );
  const alertBox = ctx.themeStageEl.querySelector("[data-alert-box]");
  assert.equal(alertBox.classList.contains("is-open"), true);
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-title]").textContent, "专注完成");
  assert.match(ctx.themeStageEl.querySelector("[data-alert-subtitle]").textContent, /等待PC端确认/);
  assert.match(ctx.themeStageEl.querySelector("[data-alert-icon]").src, /^data:image\/svg\+xml,/);
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "专注完成 · 等待休息");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-hh]").textContent, "00");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-mm]").textContent, "00");
  assert.equal(ctx.themeStageEl.querySelector("[data-dock-strip]").children.length, 0);

  // 数秒后自动收起
  ctx.timers.advance(5000);
  assert.equal(alertBox.classList.contains("is-open"), false);

  // 2) 进入休息并锁屏休眠：必须 0 活跃动画；锁屏期间休息到点（alert_seq: 2）暂不弹
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "running", phase: "short_break", next_phase: "focus", remaining_ms: 300000, total_ms: 300000, alert_seq: 1 }),
    })
  );
  assert.ok(ctx.runningAnims().length > 0);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "screen_power", awake: false }));
  assert.equal(ctx.runningAnims().length, 0);

  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "waiting", phase: "short_break", next_phase: "focus", remaining_ms: 0, total_ms: 300000, alert_seq: 2 }),
    })
  );
  assert.equal(alertBox.classList.contains("is-open"), false);
  assert.equal(ctx.runningAnims().length, 0);

  // 3) 电脑解锁唤醒：立即补弹暂存的 alert_seq: 2 视觉提醒；再次收到同 seq 快照不重复弹
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "screen_power", awake: true }));
  assert.equal(alertBox.classList.contains("is-open"), true);
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-title]").textContent, "休息结束");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "休息结束 · 等待专注");
  assert.equal(ctx.themeStageEl.querySelector("[data-dock-strip]").children.length, 0);

  ctx.timers.advance(5000);
  assert.equal(alertBox.classList.contains("is-open"), false);
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "waiting", phase: "short_break", next_phase: "focus", remaining_ms: 0, total_ms: 300000, alert_seq: 2 }),
    })
  );
  assert.equal(alertBox.classList.contains("is-open"), false);

  // 4) 切回普通应用提醒时恢复默认副标题，不残留番茄文案
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "app_badge", app_id: "wechat", unread: true, trigger_island: true }));
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-title]").textContent, "微信");
  assert.doesNotMatch(ctx.themeStageEl.querySelector("[data-alert-subtitle]").textContent, /PC端确认/);

  // 5) 锁屏期间暂存到点提醒后，若解锁重连的 init_state 已复位为 idle，绝不鬼影误弹旧提醒
  ctx.timers.advance(4000);
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "screen_power", awake: false }));
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "waiting", phase: "focus", next_phase: "short_break", remaining_ms: 0, alert_seq: 3 }),
    })
  );
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "init_state",
      awake: true,
      theme: "lange",
      apps,
      lyrics: { playing: true, instrumental: false, title: "曲目", artist: "歌手", line: "专注也能听歌", duration_ms: 6000, line_total_ms: 6000, track_duration_ms: 180000, track_pos_ms: 10000, sync_seq: 1 },
      pomodoro: makePomodoro({ active: false, status: "idle", alert_seq: 3 }),
    })
  );
  assert.equal(ctx.currentThemeId(), "lange");
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-box]").classList.contains("is-open"), false);
  assert.equal(ctx.themeStageEl.querySelector(".screen").dataset.pomodoro, "false");
  assert.equal(ctx.themeStageEl.querySelector("[data-lyric-base]").textContent, "专注也能听歌");

  // 6) 切主题 370ms 过渡窗口内收到到点提醒：新主题挂载后自动延续展示，同时保留歌词显示
  ctx.window.__dsbOnMessage(JSON.stringify({ type: "theme_update", theme: "opera" }));
  ctx.timers.advance(100);
  ctx.window.__dsbOnMessage(
    JSON.stringify({
      type: "pomodoro_update",
      pomodoro: makePomodoro({ status: "waiting", phase: "focus", next_phase: "long_break", cycle: 4, remaining_ms: 0, alert_seq: 4 }),
    })
  );
  ctx.timers.advance(320);
  assert.equal(ctx.currentThemeId(), "opera");
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-box]").classList.contains("is-open"), true);
  assert.equal(ctx.themeStageEl.querySelector("[data-alert-title]").textContent, "专注完成");
  assert.match(ctx.themeStageEl.querySelector("[data-alert-subtitle]").textContent, /进入长休息/);
  assert.equal(ctx.themeStageEl.querySelector("[data-lyric-base]").textContent, "专注也能听歌");
});

test("预览模式 /?preview 支持 pomodoro 示例并在切回其他模式时复位普通时钟", () => {
  const ctx = bootDisplay({ preview: true });
  const origin = "http://127.0.0.1:8765";

  ctx.emitWindow("message", {
    origin,
    source: ctx.window.parent,
    data: { type: "preview", theme: "leica", mode: "pomodoro", visible: true },
  });
  assert.equal(ctx.currentThemeId(), "leica");
  const screen = ctx.themeStageEl.querySelector(".screen");
  assert.equal(screen.dataset.pomodoro, "true");
  assert.equal(screen.dataset.pomoHours, "false");
  assert.equal(screen.dataset.pomoPhase, "focus");
  assert.equal(screen.dataset.pomoStatus, "running");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-hh]").textContent, "24");
  assert.equal(ctx.themeStageEl.querySelector("[data-clock-mm]").textContent, "35");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "专注 1/4 · 深度专注");

  // 不可见时暂停所有动画
  ctx.emitWindow("message", {
    origin,
    source: ctx.window.parent,
    data: { type: "preview", theme: "leica", mode: "pomodoro", visible: false },
  });
  assert.equal(ctx.runningAnims().length, 0);

  // 切回 idle 自动复位为 active: false
  ctx.emitWindow("message", {
    origin,
    source: ctx.window.parent,
    data: { type: "preview", theme: "leica", mode: "idle", visible: true },
  });
  assert.equal(screen.dataset.pomodoro, "false");
  assert.equal(ctx.themeStageEl.querySelector("[data-pomo-text]").textContent, "");
});
