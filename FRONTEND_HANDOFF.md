# 前端交付手册（Desk Status Bar）

本文档记录 `d:\Link` 项目中全部前端模块的文件结构、运行环境实测参数、前后端通信协议、状态映射关系以及构建调试命令。

---

## 1. 模块划分与文件清单

项目包含两套独立的前端页面，最终均由 Rust 后端 `pc-server` 通过 `rust-embed` 编译内嵌至单文件可执行程序，并托管在本地 `http://127.0.0.1:8765`。

### 1.1 副屏展示端（`web-display/`，托管于 `/`）

- 技术栈：Vite `^6.2.0` + 原生 ES Module + `motion ^12.6.0`
- 构建输出：`web-display/dist/`（由 `pc-server/src/main.rs` 的 `DisplayAssets` 编译期嵌入）

| 文件路径 | 职责说明 |
| --- | --- |
| `web-display/index.html` | 入口 HTML，包含挂载容器 `#theme-stage` |
| `web-display/package.json` | 前端依赖与脚本（`dev` / `build` / `preview`） |
| `web-display/vite.config.js` | 构建配置及本地开发代理（`/ws`、`/api`、`/icons` 代理至 `127.0.0.1:8765`） |
| `web-display/src/main.js` | WebSocket 客户端、时钟更新、通知展开/常驻 Dock 管理、歌词扫亮/滚动、纯音乐铭牌与主题切换调度 |
| `web-display/src/themes.js` | 9 套主题的 HTML/SVG 骨架模板生成、朗格表盘指针同步与 Solari 翻页数字更新逻辑 |
| `web-display/src/style.css` | 全局字体声明、根坐标系、灵动岛主题基础样式、通用歌词与 Dock 样式 |
| `web-display/src/themes.css` | 9 套主题专属样式、静默态/音乐态切换样式及纯音乐铭牌样式 |
| `web-display/public/fonts/clock-serif.ttf` | 离线表盘衬线体子集（约 3.1 KB，仅含 `0-9` 与 `:` 共 11 字符） |
| `web-display/public/icons/*.svg` | 内置 6 个默认应用 SVG 图标（`antigravity` / `claude` / `gemini` / `openai` / `qq` / `wechat`） |

### 1.2 PC 管理台（`web-admin/`，托管于 `/admin`）

- 技术栈：零构建原生 HTML / CSS / JavaScript（由 `pc-server/src/main.rs` 的 `AdminAssets` 直接嵌入，无需编译步骤）

| 文件路径 | 职责说明 |
| --- | --- |
| `web-admin/index.html` | 管理台页面结构（系统状态、主题切换网格、监听软件列表、扫描器与编辑器表单） |
| `web-admin/admin.css` | 管理台样式表 |
| `web-admin/admin.js` | 管理台交互逻辑与 REST API 调用，内含 `DISPLAY_THEMES` 主题目录配置 |

### 1.3 关联后端文件（供协议核对）

| 文件路径 | 关联内容 |
| --- | --- |
| `pc-server/src/main.rs` | 静态资源嵌入（`DisplayAssets` / `AdminAssets`）、HTTP 路由、WebSocket 服务 |
| `pc-server/src/config.rs` | 合法主题白名单 `VALID_THEMES`、默认主题 `DEFAULT_THEME`、端口 `DEFAULT_PORT = 8765` 与 `AppRule` 结构 |
| `pc-server/src/state.rs` | `DisplayApp`、`LyricState`、`WsMessage` 序列化结构定义 |

---

## 2. 运行环境与真机实测参数

### 2.1 副屏真机参数（`web-display`）

- 设备形态：横屏固定放置的 Android 手机（实测机型 `TYH632M`，Android 12）
- 渲染内核：华为 WebView（`com.huawei.webview`，Chromium `114.0.5.302`）
- 物理分辨率：`1600 × 720 px`（竖屏原始 `wm size: 720x1600`）
- 屏幕密度：`320 dpi`（`devicePixelRatio = 2.0`）
- 横屏逻辑视口：**`800 × 360 CSS px`**（宽高比 `20:9`）
- 屏幕开孔：左侧垂直中位存在前置摄像头挖孔
- 网络通路：USB 连接并通过 `adb reverse tcp:8765 tcp:8765` 访问本地服务；Android 壳全屏加载 `http://127.0.0.1:8765/`，默认无触控交互需求

### 2.2 现有真机渲染环境实测记录（Chromium 114 WebView）

- **根字体与缩放基准**：`style.css` 当前采用 `html { font-size: min(2vw, calc(100vh / 22.5)); }`，对应全画布恒定 `50rem × 22.5rem`；在 `800 × 360 CSS px` 下 `1rem = 16px`（高于系统 WebView `minimumFontSize` 阈值，不会被系统强制放大字号）。
- **遮罩动画兼容性**：Web Animations API 对 `webkitMaskPosition` 在该 WebView 版本存在兼容失效情况；当前歌词高亮遮罩采用 CSS `@keyframes lyricMaskSweep` 同时声明 `-webkit-mask-position` 与 `mask-position` 并通过负 `animation-delay` 对齐进度。
- **SVG 变换与渐变行为**：
  - SVG `<g>` 旋转在该 WebView 下需显式声明 `transform-box: view-box` 与像素坐标系 `transform-origin`；
  - 严格垂直或水平的 SVG `<line>` 使用默认 `gradientUnits="objectBoundingBox"` 的渐变时因包围盒宽或高为 `0` 会不可见，需使用纯色描边或 `gradientUnits="userSpaceOnUse"`。

### 2.3 管理台环境（`web-admin`）

- 运行环境：PC 桌面现代浏览器，访问地址 `http://127.0.0.1:8765/admin`

---

## 3. 主题白名单同步点

后端对主题 ID 做白名单校验，若增删或重命名主题 ID，需同步修改以下三处：

1. `pc-server/src/config.rs`：`VALID_THEMES`（默认主题为 `DEFAULT_THEME = "island"`）
2. `web-display/src/themes.js`：`VALID_THEME_IDS` 及 `buildThemeMarkup(themeId)`
3. `web-admin/admin.js`：`DISPLAY_THEMES`

当前已注册的 9 个主题 ID：

`island`、`lange`、`nixie`、`song`、`leica`、`deco`、`solari`、`opera`、`mcintosh`

---

## 4. WebSocket 通信协议（`web-display`）

- 连接地址：`ws://<host>/ws`（默认 `ws://127.0.0.1:8765/ws`）
- 保活机制：服务端每 `25s` 下发 `{"type":"ping"}`；客户端超时阈值 `45s`，断线后按指数退避重连（`1.5s` 起步，上限 `5s`）
- 客户端上行指令：发送纯文本 `"sync"` 时，服务端立即回推一次最新的 `init_state` 快照（当前在 `document.visibilityState === "visible"` 时触发）

### 4.1 服务端下行消息格式

所有下行消息为 JSON，通过 `type` 字段区分：

#### 1) `init_state`（建连、收到 `"sync"`、管理台修改应用配置或广播滞后恢复时下发）

```json
{
  "type": "init_state",
  "theme": "island",
  "apps": [
    {
      "id": "wechat",
      "name": "微信",
      "icon_url": "/icons/wechat.svg",
      "color": "#07C160",
      "unread": false
    }
  ],
  "lyrics": {
    "playing": true,
    "instrumental": false,
    "line": "当前单行歌词文本",
    "title": "歌曲名",
    "artist": "歌手名",
    "duration_ms": 3400,
    "line_total_ms": 4200,
    "line_elapsed_ms": 800,
    "track_pos_ms": 62000,
    "track_duration_ms": 240000,
    "sync_seq": 12
  }
}
```

#### 2) `theme_update`（管理台切换主题时下发）

```json
{
  "type": "theme_update",
  "theme": "solari"
}
```

#### 3) `app_badge`（应用有新未读通知，或用户切回对应窗口熄灭通知时下发）

```json
{
  "type": "app_badge",
  "app_id": "wechat",
  "unread": true,
  "trigger_island": true
}
```

- `unread = true` 且 `trigger_island = true`：展示通知弹窗/铭牌，并将应用加入未读常驻 Dock。
- `unread = false`：将对应应用从未读 Dock 中移除熄灭。

#### 4) `lyric_update`（播放状态、切歌、切句、拖动进度条时下发）

字段与 `init_state.lyrics` 一致：

- `playing` (`boolean`)：当前是否在播放音乐
- `instrumental` (`boolean`)：为 `true` 表示当前已确认无同步歌词（纯音乐）或处于 `>= 2800ms` 的前奏阶段，此时 `line` 为空字符串
- `line` (`string`)：当前单行同步歌词（已完成繁转简，无歌词时为空字符串）
- `title` / `artist` (`string`)：当前曲目名称与演唱者/演奏者
- `duration_ms` (`number`)：当前句距离下一句切换的剩余毫秒数
- `line_total_ms` (`number`)：当前句总时长（毫秒）
- `line_elapsed_ms` (`number`)：当前句已播放时长（毫秒）
- `track_pos_ms` / `track_duration_ms` (`number`)：整曲当前播放位置与总时长（毫秒；若来源未提供总时长则为 `0`）
- `sync_seq` (`number`)：同步递增序号，用于区分进度条 Seek 跳变

#### 5) `ping`（保活心跳）

```json
{
  "type": "ping"
}
```

---

## 5. `web-display` 现有 DOM 钩子与状态属性映射

`web-display/src/main.js` 通过以下 `data-*` 属性和 ID 与当前挂载主题的 DOM 绑定（由 `queryThemeDom()` 检索）：

### 5.1 根节点状态属性（`.screen`）

- `data-theme="<themeId>"`：当前主题 ID
- `data-music="true" | "false"`：是否正在播放音乐
- `data-instrumental="true" | "false"`：是否处于纯音乐/长前奏无歌词展示态
- `no-dock` / `no-lyrics`（class）：标记当前无未读应用 / 无歌词展开内容

### 5.2 时钟与日期数据位

- `[data-clock-hh]`、`[data-clock-mm]`、`[data-clock-ss]`：写入 `HH`、`MM`、`:SS`
- `[data-clock-d0]` ~ `[data-clock-d3]`、`[data-clock-s0]`、`[data-clock-s1]`：分别写入时/分/秒各位单个数字字符
- 朗格指针：`[data-lange-hand="h" | "m" | "s"]`
- Solari 翻页卡片：`.sf-card[data-sf-slot="d0|d1|d2|d3|s0|s1"]` 及其子元素 `[data-sf-top]`、`[data-sf-bot]`、`[data-sf-ftop]`、`[data-sf-fbot]`

### 5.3 通知提醒与底部 Dock

- 灵动岛专属节点：`#island-pill`、`#island-glow`、`#island-idle`、`#island-alert`
- 通用通知铭牌：`[data-alert-box]`（激活时附加 `.is-open`）
- 通知内容字段：`[data-alert-icon]`、`[data-alert-title]`、`[data-alert-subtitle]`、`[data-alert-time]`
- 未读 Dock：`[data-dock-stage]`（无未读时附加 `.is-empty`）、`[data-dock-strip]`（动态插入 `.dock-item`）

### 5.4 歌词、纯音乐铭牌与曲目进度

- 单行歌词：`[data-lyric-stage]`、`[data-lyric-wrap]`、`[data-lyric-line]`、`[data-lyric-base]`、`[data-lyric-fill]`
- 纯音乐铭牌：`[data-instrumental-title]`、`[data-instrumental-artist]`
- 主题板头状态标签：`[data-sf-plate-label]`（Solari）、`[data-vfd-label]`（Nixie）
- 曲目进度与联动指示：`[data-track-progress]`、`[data-progress-fill]`、`[data-progress-carrier]`、`[data-vfd-seg]`（30 段电平条）、`[data-tonearm]`（黑胶唱臂角度）、`[data-track-time]`（时长文本）

---

## 6. HTTP REST API 清单（`web-admin` 及联调接口）

基础地址：`http://127.0.0.1:8765`

| 方法与路径 | 请求体 | 响应说明 |
| --- | --- | --- |
| `GET /api/system/status` | 无 | 返回 `{ port, ws_clients, autostart, theme, adb, lyrics }` |
| `POST /api/system/theme` | `{ "theme": "<themeId>" }` | 切换并持久化主题，向 WS 广播 `theme_update` |
| `POST /api/system/adb-reconnect` | 无 | 重连 ADB 并重建 `reverse tcp:8765`，返回 `AdbStatus` |
| `POST /api/system/launch-app` | 无 | 通过 ADB 拉起手机端全屏壳 `MainActivity` |
| `POST /api/system/screen/sleep` | 无 | 发送 ADB 熄屏键码 |
| `POST /api/system/screen/wake` | 无 | 发送 ADB 亮屏键码 |
| `POST /api/system/autostart` | `{ "enabled": true \| false }` | 切换 Windows 开机自启注册表项 |
| `GET /api/system/running-apps` | 无 | 扫描当前桌面可见窗口与浏览器 PWA 列表 |
| `GET /api/apps` | 无 | 返回全部 `AppRule` 配置数组（每项附带 `unread: boolean`） |
| `POST /api/apps` | `AppRule` JSON | 新增监听软件并广播最新 `init_state` |
| `PUT /api/apps/{id}` | `AppRule` JSON | 更新指定监听软件并广播最新 `init_state` |
| `DELETE /api/apps/{id}` | 无 | 删除指定监听软件并广播最新 `init_state` |
| `POST /api/apps/{id}/test` | 无 | 触发该应用的模拟提醒（`unread=true, trigger_island=true`） |
| `POST /api/apps/{id}/clear` | 无 | 熄灭该应用的未读状态 |
| `POST /api/notify` | `{ "app_id": "...", "unread": true, "trigger_island": true }` | 外部 Webhook 推送信道 |
| `POST /api/icons/extract` | `{ "exe_path": "...", "id": "..." }` | 提取 `.exe` 图标至 `data/icons/<id>.png`，返回 `{ ok, icon_url }` |
| `POST /api/icons/upload/{filename}` | 原始 PNG/SVG 字节流（`<= 256 KB`） | 保存自定义图标至 `data/icons/`，返回 `{ ok, icon_url }` |
| `GET /icons/{file}` | 无 | 图标读取路由：优先读取用户目录 `data/icons/{file}`，未命中时回退至内嵌 `web-display/dist/icons/{file}` |

---

## 7. 本地开发、构建与真机部署命令

### 7.1 仅前端热重载开发（不重新编译 Rust）

在 `desk-status-bar.exe` 保持运行的情况下启动 Vite 开发服务器（自动代理 WS 与 API 到 `127.0.0.1:8765`）：

```powershell
Push-Location d:\Link\web-display
npm run dev
Pop-Location
```

浏览器访问 `http://127.0.0.1:5173/`（可将 DevTools 视口设为 `800 × 360`，`DPR = 2` 对应真机尺寸）。

### 7.2 副屏前端生产构建

```powershell
Push-Location d:\Link\web-display
npm run build
Pop-Location
```

产物输出至 `d:\Link\web-display\dist\`。修改 `web-admin/` 下的文件无需执行 npm 构建，直接参与下一步 Rust 嵌入编译即可。

### 7.3 重新打包 PC 单文件服务并刷新真机

本机 Rust 工具链为 `stable-x86_64-pc-windows-gnu`，编译时需将 GNU Binutils 路径前置至 `PATH`：

```powershell
# 1. 停止旧版后台进程
Get-Process -Name "desk-status-bar" -ErrorAction SilentlyContinue | Stop-Process -Force
Start-Sleep -Milliseconds 400

# 2. 编译 Release 单文件（自动重新内嵌 web-display/dist 与 web-admin）
$mingwBin = Join-Path $env:LOCALAPPDATA "DeskStatusBarTools\msys-binutils\mingw64\bin"
$env:PATH = "$env:USERPROFILE\.cargo\bin;$mingwBin;" + $env:PATH
Push-Location d:\Link\pc-server
cargo build --release
Pop-Location

# 3. 启动新版服务
Start-Process -FilePath "d:\Link\pc-server\target\release\desk-status-bar.exe" -WorkingDirectory "d:\Link\pc-server\target\release"
Start-Sleep -Seconds 2

# 4. 建立 ADB 反向转发并强刷手机端 WebView
adb reverse tcp:8765 tcp:8765
adb shell am force-stop com.link.deskstatusbar
adb shell am start -n com.link.deskstatusbar/.MainActivity
```

### 7.4 真机无损截屏命令（PowerShell）

```powershell
adb shell screencap -p /sdcard/dsb_cap.png
adb pull /sdcard/dsb_cap.png d:\Link\dsb_cap.png
adb shell rm -f /sdcard/dsb_cap.png
```
