# Desk Status Bar 安卓副屏

支持 Android 9 及以上版本，采用 Kotlin 原生 Activity 和 WebView。横屏画面使用 APK 内的 `assets/web/`，入口为 `http://dsb.local/`。修改手机页面或主题素材后需要重新构建并安装 APK。

## 安装和连接

1. 将 APK 传到手机并打开安装。升级时保留原应用，使用相同签名的新版覆盖安装。当前个人版 Release 复用本机调试签名，请妥善保管签名文件。
2. 配对手机与电脑，运行电脑端服务，打开手机端并授予「附近设备」权限。程序记住上次成功的电脑和上次使用的主题，不会把歌曲和提醒内容保存到主题设置里。
3. 电脑管理台显示连接方式。若希望在蓝牙断开时使用 USB，请开启 USB 调试、授权这台电脑并点「重连设备」。蓝牙恢复后，USB 数据连接会自动退出。
4. USB 可发送硬件亮屏指令。纯蓝牙黑屏时，副屏停止场景动画并允许系统关闭屏幕。若手机已经深度休眠，可能需要手动点亮。

已安装 ADB 且只连接一台目标手机时，也可以从仓库根目录执行以下命令。

```powershell
adb devices
adb install -r "android-shell/app/build/outputs/apk/release/app-release.apk"
adb shell am start -n com.link.deskstatusbar/.MainActivity
```

## 构建与核验

使用 JDK 21 和 Android SDK 34，设置 `JAVA_HOME` 与 `ANDROID_HOME`。先在仓库根目录构建副屏，Gradle 会校验首页及资源后把它们同步到 APK。

```powershell
npm --prefix web-display run build
Push-Location android-shell
.\gradlew.bat assembleRelease lintDebug
Pop-Location
$apk = Get-Item "android-shell/app/build/outputs/apk/release/app-release.apk"
$apk.Length
& "$env:ANDROID_HOME/build-tools/34.0.0/apksigner.bat" verify --verbose --print-certs $apk.FullName
```

体积预算为 2,000,000 字节。交付前还应核对 APK 的 `assets/web/` 和 `web-display/dist/` 是否一致。签名校验、浏览器模拟和真机连接是三项独立检查。
