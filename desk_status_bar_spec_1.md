# 桌面副屏状态条（Desk Status Bar）完整需求与工程规格说明书

> **文档用途**：本文档为已全部敲定的最终需求与架构蓝图，可直接交付给 AI 编程助手（Antigravity）进行项目初始化、分阶段开发与视觉验收。本项目完全自主开发，强调**极小体积、极低内存占用、零轮询事件驱动**。

## 1. 项目背景、硬件环境与性能红线

- **使用场景**：Windows 笔记本外接主显示器，电脑使用 `TranslucentTB` 并自动隐藏任务栏，导致日常无法直接看到时间，且容易错过聊天软件和 AI 任务的提醒。
- **副屏硬件规格（已确认）**：
  - **设备型号**：闲置 Android 手机（型号 `TYH632M`，天玑 700，8GB RAM，Android 12.0.1 体系）。
  - **屏幕参数**：**1600 × 720（横屏 20:9 超宽比例）**，横向立于主显示器正下方。
  - **连接方式**：**USB 数据线直连电脑**（通过 `adb reverse` 实现零延迟本地通信 + 持续供电）。
- **核心交互原则**：
  - **只看不点**：纯视觉信息副屏，不需要伸手触控操作手机。
  - **绝对安静**：**不要声音、不要震动**，仅通过灵动岛丝滑动效与小图标亮灭传达信息。
- **性能与体积硬指标（核心约束）**：
  - **PC 端常驻内存**：**≤ 20 MB**（目标 8–15 MB），空闲 CPU 占用 **≈ 0%**（纯事件驱动，严禁高频死循环轮询）。
  - **PC 端程序体积**：单文件 `.exe` **≤ 15 MB**（静态前端直接内嵌进二进制文件，严禁使用 Electron 或 PyInstaller 打包 Python）。
  - **Android 端 APK 体积**：**≤ 2 MB**（目标 < 1 MB，纯系统 `Activity` + `WebView`，零重型第三方库）。

## 2. 总体轻量化技术架构

采用 **“PC 端 Rust 单文件本地服务 + 超轻量原生 Android WebView 壳 + 内嵌精简前端”** 架构，兼顾极致低占用与原生 iOS 级动效质感：

| 模块 | 推荐技术栈 | 体积 / 内存目标 | 核心职责 |
| :--- | :--- | :--- | :--- |
| **PC 端后台服务 (`pc-server`)** | **Rust**（`axum` + `tokio` + 官方 `windows` crate + `tray-icon` + `notify` + `rust-embed`）<br>*（备选：C# .NET 8 Native AOT 或 Go）* | 单文件 `.exe` **5–12 MB**<br>常驻内存 **8–15 MB** | 静默运行于 Windows 系统托盘；以纯系统事件回调方式监听 QQ/微信闪烁、捕获 Antigravity/Gemini 通知、读取 QQ 音乐 SMTC 与歌词、管理 USB ADB 转发与锁屏熄屏联动，并内嵌托管前端页面。 |
| **Android 全屏壳 App (`android-shell`)** | **纯原生 Kotlin**（直接继承 `android.app.Activity`，不引入 Jetpack Compose / AppCompat / Material 库，开启 R8 压缩） | APK **< 1 MB** | 强制横屏 + 沉浸式全屏（彻底隐藏系统状态栏与底部导航条），保持唤醒时常亮，直接加载 `http://127.0.0.1:8765/`。后续改 UI 无需重装 APK。 |
| **副屏展示页 (`web-display`)** | **Vanilla JS / Preact（3KB）+ 独立版 [Motion](https://github.com/motiondivision/motion)** + 纯精简 CSS | 打包总资源 **< 100 KB**（内嵌至 `.exe`） | 专为 **1600 × 720（20:9）** 横屏设计的苹果灵动岛风格界面，仅引入轻量弹簧物理动效，渲染简洁数字时间、QQ 音乐单行当前歌词、灵动岛弹出与常驻小图标。 |
| **PC 管理端 (`web-admin`)** | 极简原生 HTML/CSS/JS（内嵌托管于 `http://127.0.0.1:8765/admin`） | 打包总资源 **< 50 KB** | 通过 PC 系统托盘一键打开（用电脑已有浏览器打开，不单独开桌面窗口省内存），可视化扫描添加通知软件、自动提取 `.exe` 图标、测试推送与配置热更新。 |

## 3. 核心功能详细规格

### 3.1 界面布局与视觉风格（1600 × 720 横屏，苹果灵动岛风格）
采用 **“常驻精简底栏 + 灵动岛胶囊弹出”** 模式，整体为深黑/极暗风格，避免在显示器下方产生刺眼反光：
- **时间显示**：**不要大号床头时钟**，采用干净利落的**简洁数字时间**（如 `14:32` 或 `14:32:08`，使用等宽数字 `font-variant-numeric: tabular-nums` 防止跳秒抖动）。
- **QQ 音乐单行当前歌词**：
  - 在屏幕核心视觉区展示**单行当前歌词**（切换下一句时通过轻量 `Motion` 实现柔和淡入/上滑过渡动效）。
  - 暂停或未播放音乐时，歌词区域优雅收起/隐藏，界面保持极简克制。
- **灵动岛通知动效与常驻小图标**：
  - 收到新提醒时，顶部/中心灵动岛胶囊基于 `Motion` 弹簧物理参数丝滑展开数秒，展示对应软件图标与克制的微光高亮（无声、无震动），随后平滑收缩，在常驻图标区点亮该软件的**通知小图标**。

### 3.2 前端美学规范与视觉验收工作流（给 Antigravity）
为了避免常见的“AI 模板味”同时严控内存与体积，前端开发与验收须遵循以下 4 条规范：

1. **项目级 `DESIGN.md` 约束（借鉴 [Awesome DESIGN.md](https://github.com/voltagent/awesome-design-md)）**：
   - 在项目根目录创建 `DESIGN.md`，参考 Apple 极简深色设计体系锁定全局设计 Token：纯黑底色（`#000000`）、深灰胶囊表面（`#141416`）、1px 极细半透明微光描边（`rgba(255,255,255,0.08)`）、清晰字号层级与留白规范；严禁使用廉价紫蓝渐变或冗余装饰边框。
2. **极简弹簧物理动效（采用独立版 [Motion](https://github.com/motiondivision/motion)）**：
   - 使用轻量独立版 `motion`（不引入完整 React 重型全家桶）实现 GPU 加速的弹簧物理动画（`spring`），调校出贴近 iOS 灵动岛的阻尼回弹手感。
   - **性能与内存红线**：严禁引入 Three.js / React Three Fiber / WebGL 背景动画或大型 UI 组件库，确保手机 WebView 内存极低、长期亮屏不发热。
3. **去 AI 味审美打磨（可选集成 [Impeccable](https://github.com/pbakaus/impeccable)）**：
   - 建议在开发环境中配置 `Impeccable` 设计 Skill（`npx impeccable install`），在完成副屏与管理台初版后运行设计评审与微调，重点打磨留白比例、字重对比与视觉层次。
4. **1600 × 720 实时视觉验收（集成 [Chrome DevTools MCP](https://github.com/ChromeDevTools/chrome-devtools-mcp)）**：
   - 推荐为 Antigravity 接入 `chrome-devtools-mcp`，在每次修改前端样式后，自动打开 `http://127.0.0.1:8765/` 并将视口锁定为 **`1600 × 720`**（1:1 模拟 `TYH632M` 横屏）截图自检，确认无文字溢出、无对齐错位、胶囊动效居中自然后再交付。

### 3.3 四类初始通知源与精准消除规则
**统一消除规则（严格无超时）**：副屏上的通知小图标**不会自动超时消失**，必须等到用户在**电脑上点开并切回该软件窗口**（`EVENT_SYSTEM_FOREGROUND` 事件回调检测到前台窗口切换至目标软件）后，小图标才自动熄灭。

| 初始软件 | 通知触发方式（纯事件驱动，零轮询） | 窗口切回（自动熄灭）匹配规则 |
| :--- | :--- | :--- |
| **微信** | 监听 Windows 任务栏闪烁（Shell Hook `HSHELL_FLASH` / `FlashWindowEx`） | 进程名匹配 `WeChat.exe`（或新架构 `Weixin.exe`） |
| **QQ** | 监听 Windows 任务栏闪烁（Shell Hook `HSHELL_FLASH` / `FlashWindowEx`） | 进程名匹配 `QQ.exe`（或 `TIM.exe`） |
| **Antigravity** | **双通道**：1) Windows 通知中心捕获（关键词 `Antigravity`）；2) 本地 Webhook `POST /api/notify` | 进程名匹配 `Antigravity.exe`（或窗口标题含 `Antigravity`） |
| **Gemini（网页桌面应用 PWA）** | Windows 通知中心捕获（过滤 Chrome/Edge 发出的含 `Gemini` 的 Toast 通知） | **组合匹配**：进程为 `chrome.exe` / `msedge.exe` **且** 窗口标题包含 `Gemini` |

> **Windows 通知中心轻量捕获实现**：
> - 优先使用 `notify` crate 监听 `%LOCALAPPDATA%\Microsoft\Windows\Notifications\wpndatabase.db`（及 `-wal`）的文件变更事件，配合只读 SQLite 读取最新 Toast XML 并解析来源与标题，免打包、内存占用极低；
> - 如需官方接口，也可作为备选通过 `windows` crate 接入 WinRT `UserNotificationListener`（需配合 Sparse Package / MSIX 身份）。

### 3.4 QQ 音乐单行当前歌词采集
1. **播放状态与进度读取**：通过 Rust `windows` crate 直接调用原生 WinRT SMTC API（`GlobalSystemMediaTransportControlsSessionManager`），事件驱动监听 QQ 音乐（`QQMusic.exe`）的曲目变更、播放/暂停状态与时间轴进度。
2. **LRC 同步歌词匹配与缓存**：
   - 切歌时根据 `歌名 + 歌手` 请求公开歌词接口（可参考 `BetterLyrics`、`163MusicLyrics` 或 `syncedlyrics`）获取带时间戳的 LRC 歌词，并在本地磁盘缓存（同一首歌不重复联网）。
   - 仅在播放状态下启动轻量定时器推进当前句，暂停时立即挂起定时器（0 CPU 占用），且仅在歌词行变化时通过 WebSocket 推送。

### 3.5 USB ADB 桥接与电脑锁屏熄屏联动
- **USB 自动连接**：PC 端 `adb_bridge` 模块复用系统 PATH 中的 `adb`（或仅附带精简 `adb.exe` + 2 个 DLL，约 6MB），启动时执行 `adb reverse tcp:8765 tcp:8765` 建立零延迟本地通道，并可选自动拉起手机端全屏壳 App。
- **锁屏熄屏联动**：
  - 通过原生 Win32 `WTSRegisterSessionNotification` 监听 `WTS_SESSION_LOCK` / `WTS_SESSION_UNLOCK` 事件（零轮询）。
  - **电脑锁屏时**：调用 ADB 发送熄屏指令（`adb shell input keyevent 223` / `KEYCODE_SLEEP`），小手机立即熄屏省电。
  - **电脑解锁时**：调用 ADB 发送亮屏指令（`adb shell input keyevent 224` / `KEYCODE_WAKEUP`），小手机自动点亮恢复画面。
  - *部署提示*：建议在该闲置手机系统设置中关闭锁屏密码（设为“无锁屏”），确保唤醒后无需滑动即可直接显示全屏状态条。

### 3.6 PC 端 Web 管理台（`http://127.0.0.1:8765/admin`）
通过 Windows 系统托盘图标右键点击 **「打开管理端」**，直接在默认浏览器打开管理页（关闭浏览器标签页后不占任何内存），所有修改实时写入 `config.json` 并热生效：

1. **一键扫描添加软件**：
   - 后端提供 `/api/system/running-apps` 接口，通过 `EnumWindows` 枚举当前电脑可见窗口（含进程名、窗口标题、可执行文件路径），支持一键勾选普通应用或浏览器 PWA 加入通知列表。
2. **单软件灵活配置**：
   - **显示名称**与**启用开关**；
   - **匹配规则**：进程名（如 `WeChat.exe`）、窗口标题关键词（如 `Gemini`）、系统通知关键词；
   - **监听通道多选**：任务栏闪烁 / Windows 系统通知 / Webhook Source ID；
   - **图标与配色**：后端通过 Win32 `ExtractIconExW` 自动提取 `.exe` 原生图标并编码为极小 PNG 缓存（也支持手动上传 PNG/SVG），并可自定义灵动岛高亮主题色；
   - **测试推送按钮**：点击后立刻向手机发送一条模拟通知，实时预览灵动岛展开动画与小图标状态。
3. **设备与运行状态总览**：
   - 实时展示 USB/ADB 连接状态、一键重连 ADB、手动测试熄屏/亮屏、以及当前 QQ 音乐播放与歌词匹配状态。

## 4. 前后端数据契约（WebSocket & REST API）

### 4.1 WebSocket 推送协议（`/ws`）
```json
// 1. 全量初始化快照（连接建立时下发）
{
  "type": "init_state",
  "apps": [
    { "id": "wechat", "name": "微信", "icon_url": "/icons/wechat.png", "color": "#07C160", "unread": false },
    { "id": "qq", "name": "QQ", "icon_url": "/icons/qq.png", "color": "#12B7F5", "unread": true },
    { "id": "antigravity", "name": "Antigravity", "icon_url": "/icons/antigravity.png", "color": "#8B5CF6", "unread": false },
    { "id": "gemini", "name": "Gemini", "icon_url": "/icons/gemini.png", "color": "#4285F4", "unread": false }
  ],
  "lyrics": { "playing": true, "line": "故事的小黄花 从出生那年就飘着", "title": "晴天", "artist": "周杰伦" }
}

// 2. 通知状态变更（触发灵动岛弹出 / 切回窗口自动熄灭）
{ "type": "app_badge", "app_id": "antigravity", "unread": true, "trigger_island": true }
{ "type": "app_badge", "app_id": "antigravity", "unread": false, "trigger_island": false }

// 3. 单行歌词实时更新
{ "type": "lyric_update", "playing": true, "line": "童年的荡秋千 随记忆一直晃到现在" }
```

### 4.2 核心 REST API
- `POST /api/notify`：外部/AI Webhook 推送接口（如 `{"app_id": "antigravity"}`）。
- `GET /api/apps` / `POST /api/apps` / `PUT /api/apps/{id}` / `DELETE /api/apps/{id}`：管理端增删改查监听软件（热更新）。
- `POST /api/apps/{id}/test`：触发一次模拟通知，用于管理端预览。
- `GET /api/system/running-apps`：扫描当前运行窗口与进程列表（含自动提取图标接口）。
- `GET /api/system/status` & `POST /api/system/adb-reconnect`：查询 ADB 与歌词状态、重连 ADB。

## 5. 推荐工程目录结构

```text
desk-status-bar/
├── DESIGN.md                      # Apple 极简深色灵动岛设计规范（配色、字号、弹簧参数、反AI味规则）
├── pc-server/                     # Rust 轻量化后端（编译为单文件 .exe，<= 15MB，内存 <= 20MB）
│   ├── Cargo.toml                 # 开启 lto = true, opt-level = "z", strip = true 极限压缩体积
│   ├── src/
│   │   ├── main.rs                # axum HTTP/WS 服务 + rust-embed 内嵌前端 + 托盘入口
│   │   ├── config.rs              # config.json 读写与热更新广播
│   │   ├── tray.rs                # Windows 系统托盘（打开管理端 / 重连ADB / 开机自启 / 退出）
│   │   ├── collectors/
│   │   │   ├── window_monitor.rs  # 任务栏闪烁监听（HSHELL_FLASH）+ 前台窗口焦点切换（自动熄灭）
│   │   │   ├── win_notify.rs      # Windows 通知中心监听（覆盖 Gemini PWA / Antigravity）
│   │   │   ├── qqmusic_lyrics.rs  # WinRT SMTC 读取 QQ 音乐 + LRC 歌词获取/缓存/进度同步
│   │   │   └── session_state.rs   # WTS 锁屏/解锁事件监听
│   │   └── bridges/
│   │       ├── adb_bridge.rs      # USB 设备检测、adb reverse 转发、熄屏/亮屏控制
│   │       └── icon_extractor.rs  # ExtractIconExW 自动提取 .exe 图标为 PNG
│   └── data/                      # 运行时数据目录（config.json、icons/、lyrics_cache/）
├── web-display/                   # 极简副屏前端（Vanilla JS / Preact + 独立版 Motion，构建后 < 100KB）
│   ├── index.html
│   ├── src/
│   └── package.json
├── web-admin/                     # 极简 PC 管理端（原生 HTML/CSS/JS，< 50KB）
│   ├── index.html
│   ├── admin.css
│   └── admin.js
├── android-shell/                 # 超轻量 Android 全屏 WebView 壳 App（零第三方库，APK < 1MB）
│   └── app/src/main/...           # MainActivity：直接继承 Activity，强制横屏、沉浸全屏、常亮
└── README.md
```

## 6. 给 Antigravity 的分阶段开发指令

请按以下 5 个阶段依次完成开发、体积/内存体检与视觉验收：

### Phase 1：设计规范、Rust 通信底座与灵动岛基础展示页
1. 依据第 3.2 节规范编写根目录 `DESIGN.md`，初始化 `pc-server`（Rust + `axum` + `rust-embed`，配置 `Cargo.toml` release 体积优化参数）与轻量化 `web-display`（Vanilla JS/Preact + 独立版 `Motion`）。
2. 实现 `adb_bridge.rs`：自动执行 `adb reverse tcp:8765 tcp:8765` 并提供连接状态查询。
3. 针对 **1600 × 720（20:9 横屏）** 完成苹果灵动岛风格前端页面：纯黑背景、等宽数字时间、常驻小图标区、基于 `Motion` 弹簧物理的灵动岛展开/收缩动效（无声无震动），支持通过 `POST /api/notify` 联调；完成后通过 **Chrome DevTools MCP** 在 `1600 × 720` 视口下实拍验收。

### Phase 2：超轻量 Android 全屏 WebView 壳 App（APK < 1MB）
1. 在 `android-shell` 中创建零多余依赖的极简 Kotlin Android 工程（直接继承 `android.app.Activity`，不引入 AppCompat/Material/Compose，兼容 Android 12 / API 31，开启 R8 压缩）。
2. 实现强制横屏、沉浸式全屏隐藏系统状态栏与底部导航条、保持屏幕常亮、断网/服务未启动时自动重试加载 `http://127.0.0.1:8765/`。
3. 提供清晰的构建与 `adb install` 安装指令，验证 APK 体积 < 2MB。

### Phase 3：四类核心通知监听与切回窗口自动熄灭（零轮询）
1. 实现 `window_monitor.rs`：纯事件监听任务栏闪烁（捕获微信/QQ）与前台焦点变化（切回微信、QQ、Antigravity 或标题含 `Gemini` 的浏览器窗口时，立即熄灭对应图标，无超时机制）。
2. 实现 `win_notify.rs`：监听 Windows 通知中心变更，精准筛选 Antigravity 与 Gemini PWA 通知并推送灵动岛提醒。
3. 实现 `session_state.rs` 联动 `adb_bridge.rs`：Windows 锁屏时自动熄灭手机屏幕，解锁时自动点亮。

### Phase 4：QQ 音乐单行当前歌词模块
1. 实现 `qqmusic_lyrics.rs`：通过原生 WinRT SMTC 回调获取 QQ 音乐当前曲目、播放状态与时间进度。
2. 接入 LRC 歌词匹配与本地缓存，按播放时间轴实时推送当前单行歌词至副屏，利用 `Motion` 实现平滑切句动效；暂停或关闭 QQ 音乐时立即停止定时器并优雅收起歌词区。

### Phase 5：PC 端 Web 管理台、视觉打磨与体积/内存验收
1. 完成 `web-admin`（`/admin`）：支持扫描当前运行窗口与 PWA、自动提取 `.exe` 图标、可视化增删改通知软件规则、自定义灵动岛配色与「测试推送」预览，所有改动热生效。
2. 使用 `Chrome DevTools MCP`（配合可选的 `Impeccable` 评审）对 `web-display`（`1600 × 720`）和 `web-admin` 做最终一轮视觉打磨。
3. 完成 `tray.rs` 系统托盘菜单（打开管理端、重连 ADB、开机自启开关、退出），编译 Release 单文件 `.exe` 并核验指标：**`.exe` ≤ 15 MB、常驻内存 ≤ 20 MB、空载 CPU ≈ 0%**。

## 7. 参考开源项目

### 桌面副屏、通知与歌词技术参考
- [ersinkoc/phonebox](https://github.com/ersinkoc/phonebox)：旧 Android 手机桌面面板，参考其 Android USB/ADB 通信、Antigravity/AI 通知与管理台设计思路。
- [wang01116/MiniDock](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fwang01116%2FMiniDock)：Windows 桌面 Dock，参考其微信/QQ 任务栏闪烁监听与进程识别方式。
- [jayfunc/BetterLyrics](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fjayfunc%2FBetterLyrics) / [jitwxs/163MusicLyrics](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fjitwxs%2F163MusicLyrics) / [moehmeni/syncedlyrics](https://www.google.com/search?q=https%3A%2F%2Fgithub.com%2Fmoehmeni%2Fsyncedlyrics)：Windows SMTC 与 QQ 音乐同步 LRC 歌词获取参考。
- [nx-d1frnt/ClockDesk](https://github.com/nx-d1frnt/ClockDesk)：闲置 Android 设备横屏桌面展示与深色界面美学参考。

### 前端动效、美学规范与视觉验收工具
- [motiondivision/motion](https://github.com/motiondivision/motion)：弹簧物理动效引擎（独立轻量版），用于实现原生 iOS 级灵动岛胶囊变形与单行歌词过渡。
- [ChromeDevTools/chrome-devtools-mcp](https://github.com/ChromeDevTools/chrome-devtools-mcp)：让 Antigravity 直连 Chrome DevTools，在 `1600 × 720` 视口下边看边调样式。
- [VoltAgent/awesome-design-md](https://github.com/voltagent/awesome-design-md)：品牌设计系统 `DESIGN.md` 合集，用于建立本项目极简深色设计语言。
- [pbakaus/impeccable](https://github.com/pbakaus/impeccable)：Coding Agent 审美评审与去 AI 味打磨工具。