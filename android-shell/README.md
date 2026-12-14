# Desk Status Bar Android 壳（`android-shell`）

超轻量纯原生 Kotlin 全屏 WebView 壳应用，面向闲置 Android 副屏手机（如 `TYH632M`，Android 12 / `1600 × 720` 横屏）：

- **零第三方依赖**：直接继承 `android.app.Activity`，不引入 AppCompat / Material / Compose / AndroidX。
- **极致体积**：开启 R8 代码与资源压缩并剥离冗余元数据，Release APK 目标 `< 1 MB`（硬上限 `≤ 2 MB`）。
- **核心行为**：
  - 强制双面横屏（`sensorLandscape`，USB 线左右接入均可）与沉浸式全屏（隐藏状态栏、导航条并铺满挖孔区）；
  - 唤醒后保持屏幕常亮，配合 PC 锁屏 `KEYCODE_SLEEP` 自动熄屏并暂停 WebView 渲染（熄屏期 0 CPU 占用）；
  - 加载 `http://127.0.0.1:8765/`（禁用缓存，PC 端更新 UI 后无需重装 APK）；
  - PC 服务未启动或断连时展示纯黑克制等待胶囊，每 2.5 秒自动重试加载，不露出默认白色错误页。

## 1. 构建 Release APK

本工程已适配 **JDK 21 + Android SDK 34（需配置 `ANDROID_HOME`）+ Gradle 8.11.1**。

- **方式 A（命令行）**：
  ```powershell
  cd android-shell
  .\gradlew.bat assembleRelease
  ```
- **方式 B（Android Studio）**：直接打开 `android-shell` 目录，执行 `Build -> Build Bundle(s) / APK(s) -> Build APK(s)` 或在右侧 Gradle 面板运行 `:app:assembleRelease`。

Release 输出路径：
```text
android-shell\app\build\outputs\apk\release\app-release.apk
```
> 注：为方便个人副屏直接安装，Release 默认复用 Android debug 签名，无需手工配置 keystore 即可直接 `adb install`。

## 2. 核验 APK 体积（实测约 `18.7 KB`，红线 `≤ 2 MB`）

```powershell
$apk = Get-Item "android-shell\app\build\outputs\apk\release\app-release.apk"
"{0:N1} KB ({1:N2} MB)" -f ($apk.Length / 1KB), ($apk.Length / 1MB)
```

## 3. USB 连接、安装与拉起

1. 在手机开发者选项中开启 **USB 调试**，用数据线连接电脑并授权。
2. 建议在手机系统设置中将锁屏方式设为 **无锁屏（关闭锁屏密码）**，确保电脑解锁发 `KEYCODE_WAKEUP` 时直接亮起副屏。
3. 执行端口转发、安装并拉起全屏壳：

```powershell
# 确认设备已连接
adb devices

# 建立零延迟本地端口转发
adb reverse tcp:8765 tcp:8765

# 安装 Release APK
adb install -r "android-shell\app\build\outputs\apk\release\app-release.apk"

# 直接拉起副屏全屏壳
adb shell am start -n com.link.deskstatusbar/.MainActivity
```
