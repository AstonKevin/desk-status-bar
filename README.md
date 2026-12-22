# Desk Status Bar 桌面副屏

把横放的 Android 手机用作 Windows 副屏，显示时间、QQ 音乐歌词、纯音乐信息和应用未读提醒。电脑服务只监听本机回环地址，手机端内置 21 套主题。歌词未命中本地缓存时，电脑会向 LRCLIB 或网易云音乐查询歌曲信息。

## 开始使用

1. 运行 `desk-status-bar.exe`，从系统托盘打开管理台。默认地址为 [本机管理台](http://127.0.0.1:8765/admin)。
2. 在系统蓝牙设置里配对手机和电脑。安装并打开 APK，允许访问附近设备。副屏会优先连接上次成功使用的电脑。
3. 悬停在主题卡片上，或用预览区左右箭头切换。可查看时钟、歌词、纯音乐和提醒四种状态。点击卡片或「应用主题」才会保存并同步，预览使用本地示例。
4. 在「通知软件规则」中扫描窗口或添加应用，浏览器规则需填写标题关键词。选择「测试推送」验证图标。程序切回对应窗口后会清除未读，也可在管理台手动熄灭。空间不足时，`+N` 表示收纳的未读应用数。

## 连接与恢复

- 蓝牙优先。连接中断后，手机会尝试 USB 回环通道。使用 USB 需要安装 ADB、开启手机 USB 调试并授权此电脑。手机端口固定为 `8765`，电脑端口取自配置。出现多台候选设备时，请只保留目标手机并点「重连设备」。
- 管理台将已建立数据连接的手机与浏览器分开计数。「USB 已转发」只表示通道准备好，手机应用仍需启动。蓝牙无数据达到 45 秒会断开重试。
- 锁屏时暂停副屏场景，重连快照会恢复电脑当前的亮暗状态。授权的 ADB 可发送实体熄屏和亮屏指令。纯蓝牙模式下，手机系统深度休眠后可能需要手动点亮。
- 服务默认把配置和图标放在 EXE 同级的 `data` 目录。也可通过 `DESK_DATA_DIR` 指定目录。从含 `Cargo.toml` 的目录启动时，开发模式使用该目录的 `data`。
- 保存时保留上一份可解析的 `config.json.bak`。配置损坏后进入只读状态，管理台提示文件位置。先退出托盘程序并另存损坏文件，检查备份内容后再复制为 `config.json` 并重启。
- 旧版歌词缓存保持原样。新版按曲名、歌手和时长区分缓存，首次播放可能重新查询。Webhook 只接受已启用且勾选该通道的应用。

## 从旧版升级

退出旧版托盘程序，备份原 EXE，在原目录替换 EXE，保留 `data` 和已有的 ADB 文件。重新启动后，手机上用同一签名的新 APK 覆盖安装。主题资源内置于 APK，单独更换 EXE 无法更新手机离线页面。

## 开发与验证

以下命令均从仓库根目录执行。需要 Node.js 22 或更高版本、Rust、JDK 21 和 Android SDK 34。首次构建先用 `npm --prefix web-display ci` 安装依赖。

```powershell
npm --prefix web-display run build
cargo test --manifest-path pc-server/Cargo.toml --locked -- --include-ignored
cargo build --manifest-path pc-server/Cargo.toml --release --locked --target-dir pc-server/target/theme-preview
Push-Location android-shell
.\gradlew.bat assembleRelease lintDebug
Pop-Location
```

- 前端构建会核对三端主题目录、主题节点和离线资源。Rust 测试使用临时目录与随机端口，包含真实 HTTP 和 WebSocket 通信测试。
- 电脑产物位于 `pc-server/target/theme-preview/release/desk-status-bar.exe`，与常驻服务分开。手机产物位于 `android-shell/app/build/outputs/apk/release/app-release.apk`，个人版沿用本机调试签名。
- 详见 [前端交付手册](FRONTEND_HANDOFF.md) 和 [Android 安装及构建说明](android-shell/README.md)。
