// 构建后检查三端目录、每套主题的必要节点和手机离线资源。
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync, readdirSync } from "node:fs";
import { VALID_THEME_IDS, buildThemeMarkup } from "../src/themes.js";

const read = path => readFileSync(new URL(path, import.meta.url), "utf8");

test("三端主题目录、顺序和管理台缩略图保持一致", () => {
  const config = read("../../pc-server/src/config.rs").split("pub const VALID_THEMES")[1].split("];")[0];
  const admin = read("../../web-admin/admin.js").split("const DISPLAY_THEMES")[1].split("];")[0];
  const css = read("../../web-admin/admin.css");
  assert.deepEqual([...config.matchAll(/"([^"]+)"/g)].map(m => m[1]), VALID_THEME_IDS);
  assert.deepEqual([...admin.matchAll(/\bid: "([^"]+)"/g)].map(m => m[1]), VALID_THEME_IDS);
  assert.equal(new Set(VALID_THEME_IDS).size, VALID_THEME_IDS.length);
  for (const id of VALID_THEME_IDS) assert.ok(css.includes('.theme-card[data-theme="' + id + '"]'), id);
});

test("每套主题都有独立的时钟、歌词、通知和进度节点", () => {
  for (const id of VALID_THEME_IDS) {
    const html = buildThemeMarkup(id);
    assert.ok(html.includes('data-theme="' + id + '"'), id);
    assert.match(html, /data-clock-|data-lange-hand|data-sf-slot/, id);
    for (const hook of [
      "data-lyric-base",
      "data-lyric-fill",
      "data-instrumental-title",
      "data-dock-strip",
      "data-alert-title",
      "data-pomo-hud",
      "data-pomo-fill",
      "data-pomo-text",
    ]) {
      assert.ok(html.includes(hook), id + " 缺少 " + hook);
    }
    assert.ok(html.includes("data-progress-fill") || html.includes("data-vfd-seg"), id);
    // 每套主题都应具备冗余秒数槽以支持 <60m 隐藏 / >=60m 保留切换
    assert.match(html, /clock-sec|is-sec-tube|sf-slot is-sec|opera-sec|mc-sec|<small>/, id + " 缺少秒数槽");
    const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map(m => m[1]);
    assert.equal(new Set(ids).size, ids.length, id + " 有重复节点 ID");
  }
});

test("打包首页可解析，字体、图标与场景资源均已同步", () => {
  const index = read("../dist/index.html");
  const entries = [...index.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map(m => m[1]);
  for (const suffix of [".css", ".js"]) assert.ok(entries.some(path => path.endsWith(suffix)), suffix);
  for (const file of entries) assert.ok(read("../dist" + file).length > 0);
  for (const dir of ["scenes", "icons", "fonts"]) {
    const publicDir = new URL("../public/" + dir + "/", import.meta.url);
    const distDir = new URL("../dist/" + dir + "/", import.meta.url);
    assert.deepEqual(readdirSync(distDir).sort(), readdirSync(publicDir).sort());
    for (const file of readdirSync(publicDir)) {
      assert.ok(readFileSync(new URL(file, publicDir)).equals(readFileSync(new URL(file, distDir))), file);
    }
  }
});
