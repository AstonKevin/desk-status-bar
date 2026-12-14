# 桌面副屏状态条（Desk Status Bar）

专为横置于电脑主显示器正下方的闲置 Android 手机（如 `TYH632M`，`1600 × 720` / 20:9）打造的无声、无震动、零轮询轻量桌面状态副屏。

## 架构概览

| 模块 | 目录 | 特性与实测体积 |
| :--- | :--- | :--- |
| **PC 端后台服务** | `pc-server/` | Rust 单文件 `.exe`（实测 `1.39 MB`、零外部 DLL 依赖、私有内存约 `5.7 MB`、空载 CPU `≈ 0%`），内嵌全部前端与管理台，静默驻留系统托盘。 |
| **副屏展示页** | `web-display/` | Vanilla JS + 独立版 `motion` 物理动效，内置 **9 套纯矢量高定实体工艺艺术主题**（按需单挂载零闲置内存）、离线裁剪表盘衬线体子集（`3.1 KB`）、柔光羽化逐字推进歌词（支持超长句平滑滚动与拖动进度同步）、两段式余晖渐进熄灭未读小图标，打包产物 gzip 约 `50 KB`。 |
| **PC 端管理台** | `web-admin/` | 极简原生 HTML/CSS/JS（约 `48 KB`），托管于 `http://127.0.0.1:8765/admin`，支持 9 套艺术主题一键热切换与软件规则热更新，不额外占用桌面窗口内存。 |
| **Android 全屏壳** | `android-shell/` | 纯原生 Kotlin `android.app.Activity` + `WebView`，零第三方 UI 库，开启 R8 极限压缩（实测 Release APK `18.7 KB`）。 |

## 核心功能

- **9 套高定实体工艺副屏主题（管理台一键热切换）**：
  - 高定灵动岛（环绕流光切角）、朗格萨克森天文月相表盘（真机械扫秒＋大日历）、1974 IN-18 真空辉光电子管（6 支电子管＋VFD 歌词窗）、宋代马远夜山手卷（五重烟岚＋朱砂闲章）、徕卡 M11 光学旁轴取景器（亮线框＋红针测光尺）、巴黎 1925 黑金阶梯浮雕座钟（翡翠冠冕＋黄金慢摆）、意大利 Solari 1966 机械翻页钟（碳黑叶片铰链＋纯 GPU 3D 重力下翻）、维也纳歌剧院丝绒黑胶沙龙（常驻 12 寸实体黑胶＋唱臂随进度落针）、麦景图 Hi-Fi 湖蓝双指针 VU 功放（双湖蓝模拟表头＋翠绿黑玻铭文＋实体铝合金旋钮）；
  - 全部采用纯矢量与 GPU 动画（零 `filter: blur`、零重型位图、零高频轮询），主题幕间交叉柔和切换，静默大时钟 ↔ 听歌沉浸错峰过渡。
- **纯事件驱动通知监听与余晖渐进熄灭**：
  - 微信 / QQ：Win32 Shell Hook（`HSHELL_FLASH`）监听任务栏闪烁；
  - Antigravity / Gemini / Claude / OpenAI：通过 Windows 原生 WinRT `UserNotificationListener` 事件回调与系统通知横幅显现事件双通道零轮询捕获 Toast，同时支持本地 Webhook `POST /api/notify`；
  - 严格无超时消除：基于 `SetWinEventHook` 监听前台窗口切换与浏览器标签页标题变化，仅在切回对应软件窗口后以两段式灯丝余晖平滑熄灭并收合空间。
- **QQ 音乐单行柔光推进歌词与毫秒级进度同步**：通过原生 WinRT SMTC 事件回调获取曲目、实时播放位置与进度条拖动跳变（防无关会话切换掉线与切歌残留），基于系统原生 WinHTTP 按「本地磁盘缓存 → `LRCLIB` → 网易云公开接口」三级获取 LRC 同步歌词，按下一句时间戳精准单次睡眠推送，暂停即挂起（0 CPU）；前端采用全版本 Android WebView 原生兼容的 CSS 柔光羽化遮罩推进与超长句平滑水平滚动。
- **USB ADB 桥接与锁屏联动**：自动执行 `adb reverse tcp:8765 tcp:8765` 并支持 USB 热插拔自动重连；监听 `WTS_SESSION_LOCK` / `WTS_SESSION_UNLOCK`，电脑锁屏自动熄灭手机屏幕，解锁自动点亮。
- **托盘与可视化热更新管理**：托盘右键支持「打开管理端 / 拉起手机副屏 / 重连 ADB / 开机自启 / 退出」；管理台支持一键扫描运行中窗口与浏览器 PWA、`ExtractIconExW` 自动提取 `.exe` 原生图标为 PNG、自定义主题色与测试推送，所有改动实时写盘并热生效。

## 构建与验收指引

### 1. 构建副屏前端（供 Rust 内嵌）

```powershell
cd web-display
npm install
npm run build
```

### 2. 编译 PC 端单文件 Release `.exe`（需已安装 Rust 工具链）

```powershell
cd pc-server
cargo build --release
```

输出文件：`pc-server\target\release\desk-status-bar.exe`

**体积与内存核验**：

```powershell
# 核验单文件体积（目标 <= 15 MB）
$exe = Get-Item "pc-server\target\release\desk-status-bar.exe"
"{0:N2} MB" -f ($exe.Length / 1MB)

# 运行后核验常驻内存（目标 <= 20 MB）
Get-Process desk-status-bar | Select-Object Name, @{N='WorkingSetMB';E={[math]::Round($_.WorkingSet64/1MB,2)}}, CPU
```

### 3. 构建并安装 Android 全屏壳 APK

详细步骤见 [android-shell/README.md](android-shell/README.md)。

```powershell
cd android-shell
.\gradlew.bat assembleRelease
adb reverse tcp:8765 tcp:8765
adb install -r "app\build\outputs\apk\release\app-release.apk"
adb shell am start -n com.link.deskstatusbar/.MainActivity
```

> 建议在副屏手机设置中将锁屏方式设为「无锁屏」，确保电脑解锁唤醒手机后直接展示全屏状态条。
