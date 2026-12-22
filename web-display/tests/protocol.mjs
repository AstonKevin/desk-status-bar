// 由 Rust 测试在临时目录和随机端口启动隔离服务，不连接常驻副屏。
import assert from "node:assert/strict";

const origin = process.argv[2];
assert.match(origin, /^http:\/\/127\.0\.0\.1:\d+$/);
assert.notEqual(new URL(origin).port, "8765");
const url = (path) => new URL(path, origin);
const status = () => fetch(url("/api/system/status")).then(r => r.json());
const sockets = [];
const timeout = setTimeout(() => { throw new Error("本地协议测试超时"); }, 15000);

function connect(role) {
  const ws = new WebSocket(origin.replace("http:", "ws:") + "/ws?client=" + role);
  sockets.push(ws);
  const frames = [];
  let resume;
  ws.onmessage = e => {
    frames.push(JSON.parse(e.data));
    resume?.();
  };
  return {
    ws,
    async next(type) {
      for (;;) {
        const i = frames.findIndex(m => m.type === type);
        if (i >= 0) return frames.splice(i, 1)[0];
        await new Promise(resolve => { resume = resolve; });
      }
    },
  };
}

try {
  const admin = connect("admin");
  const init = await admin.next("init_state");
  assert.equal(init.theme, "island");
  assert.equal((await status()).ws_clients, 0);
  const usb = connect("usb");
  const browser = connect("browser");
  assert.equal((await usb.next("init_state")).awake, true);
  await browser.next("init_state");
  await admin.next("connections");
  const counts = await status();
  assert.equal(counts.usb_clients, 1);
  assert.equal(counts.ws_clients, 1);
  const send = async (path, body, method = "POST") => {
    const res = await fetch(url(path), {
      method, headers: { "Content-Type": "application/json", Origin: origin },
      body: JSON.stringify(body),
    });
    assert.ok(res.ok, await res.clone().text());
    return res.json();
  };
  const rejected = await fetch(url("/api/system/theme"), {
    method: "POST", headers: { Origin: "http://example.invalid", "Content-Type": "application/json" },
    body: '{"theme":"song"}',
  });
  assert.equal(rejected.status, 403);
  await send("/api/system/theme", { theme: "changan" });
  for (const client of [usb, browser, admin]) assert.equal((await client.next("theme_update")).theme, "changan");
  await send("/api/system/screen/sleep");
  assert.equal((await usb.next("screen_power")).awake, false);
  usb.ws.send("sync");
  assert.equal((await usb.next("init_state")).awake, false);
  await send("/api/system/screen/wake");
  assert.equal((await browser.next("screen_power")).awake, false);
  assert.equal((await browser.next("screen_power")).awake, true);
  const upload = async () => (await fetch(url("/api/icons/upload/qq.svg"), {
    method: "POST", body: '<svg xmlns="http://www.w3.org/2000/svg"/>',
  })).json();
  const first = await upload();
  const second = await upload();
  assert.ok(first.icon_url);
  assert.notEqual(first.icon_url, second.icon_url);
  const rule = (await (await fetch(url("/api/apps"))).json()).find(a => a.id === "qq");
  await send("/api/apps/qq", { ...rule, icon_url: first.icon_url }, "PUT");
  const icon = snap => snap.apps.find(a => a.id === "qq").icon_url;
  assert.match(icon(await usb.next("init_state")), /^data:image\/svg\+xml;base64,/);
  assert.equal(icon(await browser.next("init_state")), first.icon_url);
  console.log("通过管理台计数、跨来源限制、主题同步、休眠恢复和手机图标传输检查");
} finally {
  clearTimeout(timeout);
  for (const socket of sockets) socket.close();
}
