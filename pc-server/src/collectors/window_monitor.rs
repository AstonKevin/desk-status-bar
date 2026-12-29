use crate::config::AppRule;
use crate::state::AppState;
use std::collections::HashMap;
use std::sync::atomic::{AtomicU64, Ordering};
use std::sync::Arc;
use std::time::{Duration, Instant};
use tokio::runtime::Handle;
use tokio::sync::mpsc;

/// 常见桌面浏览器进程名（用于区分网页 PWA 组合匹配与原生独立应用匹配）
const BROWSER_PROCESSES: &[&str] = &[
    "chrome.exe",
    "msedge.exe",
    "brave.exe",
    "firefox.exe",
    "opera.exe",
    "arc.exe",
    "vivaldi.exe",
];

/// 同一应用短时间连续任务栏闪烁的防抖间隔
const FLASH_DEBOUNCE: Duration = Duration::from_millis(1500);

#[derive(Debug)]
enum WinMonitorEvent {
    TaskbarFlash { process_name: String, title: String },
    ForegroundActive { process_name: String, title: String },
    SessionLock,
    SessionUnlock,
    PowerResume,
    UsbDeviceChanged,
    TrayLaunchApp,
    TrayReconnectAdb,
    TrayPomodoroAction(&'static str),
    TrayExit,
}

pub fn is_browser(process: &str) -> bool {
    BROWSER_PROCESSES
        .iter()
        .any(|p| process.trim().eq_ignore_ascii_case(p))
}

/// 判断给定窗口（进程名 + 标题）是否命中某条应用规则
pub fn matches_window_rule(rule: &AppRule, process_name: &str, title: &str) -> bool {
    let proc_lower = process_name.to_ascii_lowercase();
    let title_lower = title.to_ascii_lowercase();

    let process_matched = rule
        .process_names
        .iter()
        .any(|p| p.eq_ignore_ascii_case(&proc_lower));

    let title_matched = !rule.title_keywords.is_empty()
        && rule.title_keywords.iter().any(|kw| {
            let kw = kw.trim();
            !kw.is_empty() && title_lower.contains(&kw.to_ascii_lowercase())
        });

    if is_browser(&proc_lower) {
        return process_matched && title_matched;
    }

    // 非浏览器原生客户端（如微信、QQ、Antigravity、独立桌面端）：进程名命中即可
    if process_matched {
        return true;
    }

    // 若规则本身仅针对原生软件（未配置浏览器进程）但声明了标题关键词，允许标题兜底匹配（如 Antigravity）
    let rule_targets_browser = rule.process_names.iter().any(|p| is_browser(p));

    !rule_targets_browser && title_matched
}

/// 启动纯事件驱动的 Windows 窗口与会话监听（任务栏闪烁 + 切回熄灭 + WTS 锁屏联动）
#[cfg(windows)]
pub fn start(state: Arc<AppState>, rt: Handle) {
    let (tx, rx) = mpsc::unbounded_channel::<WinMonitorEvent>();
    let port = state
        .config
        .try_read()
        .map(|c| c.port)
        .unwrap_or(crate::config::DEFAULT_PORT);

    // 异步消费 Win32 钩子与托盘推送的事件，不阻塞系统消息泵
    let consumer_state = state.clone();
    rt.spawn(async move {
        run_event_consumer(consumer_state, rx).await;
    });

    // 单条轻量系统线程运行阻塞式 GetMessageW 循环（空闲 0% CPU）
    let loop_state = state;
    std::thread::Builder::new()
        .name("win-hook-loop".to_string())
        .spawn(move || {
            win32_impl::run_message_loop(tx, loop_state, port);
        })
        .expect("无法启动 Win32 事件监听线程");
}

#[cfg(not(windows))]
pub fn start(_state: Arc<AppState>, _rt: Handle) {}

/// 获取当前系统前台窗口的（进程名, 窗口标题），供通知监听判断是否免打扰
#[cfg(windows)]
pub fn current_foreground_window_info() -> Option<(String, String)> {
    win32_impl::foreground_window_info()
}

#[cfg(not(windows))]
pub fn current_foreground_window_info() -> Option<(String, String)> {
    None
}

async fn run_event_consumer(
    state: Arc<AppState>,
    mut rx: mpsc::UnboundedReceiver<WinMonitorEvent>,
) {
    let mut last_flash_at: HashMap<String, Instant> = HashMap::new();
    let usb_reconnect_seq = Arc::new(AtomicU64::new(0));

    while let Some(event) = rx.recv().await {
        match event {
            WinMonitorEvent::TaskbarFlash {
                process_name,
                title,
            } => {
                let matched_ids: Vec<String> = {
                    let cfg = state.config.read().await;
                    cfg.apps
                        .iter()
                        .filter(|r| {
                            r.enabled
                                && r.channels.taskbar_flash
                                && matches_window_rule(r, &process_name, &title)
                        })
                        .map(|r| r.id.clone())
                        .collect()
                };

                let now = Instant::now();
                for app_id in matched_ids {
                    if let Some(prev) = last_flash_at.get(&app_id) {
                        if now.duration_since(*prev) < FLASH_DEBOUNCE {
                            continue;
                        }
                    }
                    last_flash_at.insert(app_id.clone(), now);
                    if let Err(err) = state.set_app_badge(&app_id, true, true).await {
                        eprintln!("[window_monitor] 推送闪烁提醒失败 ({app_id}): {err}");
                    }
                }
            }
            WinMonitorEvent::ForegroundActive {
                process_name,
                title,
            } => {
                // 仅检查当前处于未读状态的应用，命中即立即熄灭（严格无超时）
                let unread_rules = state.unread_rules().await;
                for rule in unread_rules {
                    if matches_window_rule(&rule, &process_name, &title)
                        && state.clear_app_badge_if_unread(&rule.id).await
                    {
                        println!(
                            "[window_monitor] 已切回 {} ({})，自动熄灭通知图标",
                            rule.name, process_name
                        );
                    }
                }
            }
            WinMonitorEvent::SessionLock => {
                state.broadcast_screen_power(false);
                let s = state.clone();
                tokio::spawn(async move {
                    crate::collectors::session_state::on_session_lock(s).await;
                });
            }
            WinMonitorEvent::SessionUnlock => {
                state.broadcast_screen_power(true);
                let s = state.clone();
                tokio::spawn(async move {
                    crate::collectors::session_state::on_session_unlock(s).await;
                });
            }
            WinMonitorEvent::PowerResume => {
                // 系统唤醒后蓝牙驱动初始化需要约 1~2 秒，稍作等待再重建 RFCOMM 与 SDP
                let s = state.clone();
                tokio::spawn(async move {
                    tokio::time::sleep(Duration::from_millis(1500)).await;
                    s.trigger_bt_reset();
                });
            }
            WinMonitorEvent::UsbDeviceChanged => {
                // USB/蓝牙适配器热插拔或重置会连续触发设备变更，用原子序号合并为 1.5s 后单次处理
                let current_seq = usb_reconnect_seq.fetch_add(1, Ordering::Relaxed) + 1;
                let seq_ref = usb_reconnect_seq.clone();
                let s = state.clone();
                tokio::spawn(async move {
                    tokio::time::sleep(Duration::from_millis(1500)).await;
                    if seq_ref.load(Ordering::Relaxed) != current_seq {
                        return;
                    }
                    // Intel 蓝牙适配器挂在 USB 总线上，驱动重置时顺带触发蓝牙监听自愈
                    if s.bt_client_count() == 0 {
                        s.trigger_bt_reset();
                    }
                    let prev = s.adb.status().await;
                    let next = s.adb.connect_and_reverse().await;
                    s.connections.send_replace(());
                    if next.reverse_active && !prev.reverse_active {
                        println!(
                            "[usb] 热插拔检测到设备 {}，已自动恢复 adb reverse",
                            next.device_model.as_deref().unwrap_or("Android")
                        );
                        let (auto_launch, component) = {
                            let cfg = s.config.read().await;
                            (cfg.auto_launch_app, cfg.android_component.clone())
                        };
                        if auto_launch {
                            let _ = s.adb.launch_app(&component).await;
                        }
                    }
                });
            }
            WinMonitorEvent::TrayLaunchApp => {
                let s = state.clone();
                tokio::spawn(async move {
                    let component = s.config.read().await.android_component.clone();
                    if let Err(err) = s.adb.launch_app(&component).await {
                        eprintln!("[tray] 拉起手机副屏失败: {err}");
                    }
                });
            }
            WinMonitorEvent::TrayReconnectAdb => {
                let s = state.clone();
                tokio::spawn(async move {
                    s.trigger_bt_reset();
                    let status = s.adb.connect_and_reverse().await;
                    s.connections.send_replace(());
                    println!(
                        "[tray] 重连 ADB 完成: connected={}, reverse={}",
                        status.connected, status.reverse_active
                    );
                });
            }
            WinMonitorEvent::TrayPomodoroAction(action) => {
                let s = state.clone();
                tokio::spawn(async move {
                    if let Err(err) = s.pomodoro_action(action, None).await {
                        eprintln!("[tray] 执行番茄钟快捷操作 ({action}) 失败: {err}");
                    }
                });
            }
            WinMonitorEvent::TrayExit => {
                state.shutdown.notify_one();
                break;
            }
        }
    }
}

#[cfg(windows)]
mod win32_impl {
    use super::WinMonitorEvent;
    use crate::collectors::session_state;
    use crate::state::AppState;
    use crate::tray;
    use std::cell::RefCell;
    use std::ffi::c_void;
    use std::path::Path;
    use std::sync::Arc;
    use tokio::sync::mpsc::UnboundedSender;
    use windows::core::{w, PWSTR};
    use windows::Win32::Foundation::{CloseHandle, HWND, LPARAM, LRESULT, WPARAM};
    use windows::Win32::System::LibraryLoader::GetModuleHandleW;
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };
    use windows::Win32::UI::Accessibility::{SetWinEventHook, UnhookWinEvent, HWINEVENTHOOK};
    use windows::Win32::UI::WindowsAndMessaging::{
        CreateWindowExW, DefWindowProcW, DeregisterShellHookWindow, DispatchMessageW,
        GetClassNameW, GetForegroundWindow, GetMessageW, GetWindowTextW, GetWindowThreadProcessId,
        IsIconic, PostQuitMessage, RegisterClassW, RegisterShellHookWindow, RegisterWindowMessageW,
        TranslateMessage, HICON, MSG, WINDOW_EX_STYLE, WNDCLASSW, WS_OVERLAPPED,
    };

    // 标准 Win32 事件与 Shell Hook ABI 常量
    const HSHELL_FLASH: usize = 0x8006;
    const EVENT_SYSTEM_FOREGROUND: u32 = 0x0003;
    const EVENT_OBJECT_SHOW: u32 = 0x8002;
    const EVENT_OBJECT_NAMECHANGE: u32 = 0x800C;
    const OBJID_WINDOW: i32 = 0;
    const CHILDID_SELF: i32 = 0;
    const WINEVENT_OUTOFCONTEXT: u32 = 0x0000;
    const WINEVENT_SKIPOWNPROCESS: u32 = 0x0002;
    const WM_COMMAND: u32 = 0x0111;
    const WM_POWERBROADCAST: u32 = 0x0218;
    const PBT_APMRESUMESUSPEND: usize = 0x0007;
    const PBT_APMRESUMEAUTOMATIC: usize = 0x0012;
    const WM_DEVICECHANGE: u32 = 0x0219;
    const DBT_DEVNODES_CHANGED: usize = 0x0007;
    const DBT_DEVICEARRIVAL: usize = 0x8000;
    const WM_LBUTTONUP: usize = 0x0202;
    const WM_LBUTTONDBLCLK: usize = 0x0203;
    const WM_RBUTTONUP: usize = 0x0205;
    const WM_CONTEXTMENU: usize = 0x007B;

    struct LoopContext {
        tx: UnboundedSender<WinMonitorEvent>,
        state: Arc<AppState>,
        shell_hook_msg: u32,
        port: u16,
        tray_icon: Option<HICON>,
    }

    thread_local! {
        static LOOP_CTX: RefCell<Option<LoopContext>> = const { RefCell::new(None) };
    }

    pub fn foreground_window_info() -> Option<(String, String)> {
        unsafe {
            let hwnd = GetForegroundWindow();
            // 排除空句柄与已最小化窗口，防止最小化后仍被误判为前台免打扰
            if hwnd.0.is_null() || IsIconic(hwnd).as_bool() {
                return None;
            }
            extract_window_info(hwnd)
        }
    }

    pub fn run_message_loop(tx: UnboundedSender<WinMonitorEvent>, state: Arc<AppState>, port: u16) {
        unsafe {
            let hmodule = match GetModuleHandleW(None) {
                Ok(m) => m,
                Err(err) => {
                    eprintln!("[window_monitor] 获取模块句柄失败: {err}");
                    return;
                }
            };

            let class_name = w!("DeskStatusBarWinHookClass");
            let wnd_class = WNDCLASSW {
                lpfnWndProc: Some(wnd_proc),
                hInstance: hmodule.into(),
                lpszClassName: class_name,
                ..Default::default()
            };
            RegisterClassW(&wnd_class);

            // 注意：RegisterShellHookWindow 要求普通顶层隐藏窗口（不可用 HWND_MESSAGE）
            let hwnd = match CreateWindowExW(
                WINDOW_EX_STYLE(0),
                class_name,
                w!("DeskStatusBarHook"),
                WS_OVERLAPPED,
                0,
                0,
                0,
                0,
                None,
                None,
                Some(hmodule.into()),
                None,
            ) {
                Ok(h) => h,
                Err(err) => {
                    eprintln!("[window_monitor] 创建隐藏消息窗口失败: {err}");
                    return;
                }
            };

            let shell_hook_msg = RegisterWindowMessageW(w!("SHELLHOOK"));
            if !RegisterShellHookWindow(hwnd).as_bool() {
                eprintln!("[window_monitor] RegisterShellHookWindow 注册失败");
            }

            // 同一消息窗口同时监听 Windows 锁屏/解锁通知与系统托盘图标
            session_state::register(hwnd);
            let tray_icon = tray::win32_tray::add_tray_icon(hwnd);

            LOOP_CTX.with(|cell| {
                *cell.borrow_mut() = Some(LoopContext {
                    tx,
                    state,
                    shell_hook_msg,
                    port,
                    tray_icon,
                });
            });

            // 监听前台窗口切换（切回目标软件立即熄灭图标）
            let hook_fg = SetWinEventHook(
                EVENT_SYSTEM_FOREGROUND,
                EVENT_SYSTEM_FOREGROUND,
                None,
                Some(win_event_proc),
                0,
                0,
                WINEVENT_OUTOFCONTEXT | WINEVENT_SKIPOWNPROCESS,
            );

            // 监听前台窗口标题变化（覆盖浏览器内点击切换至 Gemini/Claude/OpenAI 标签页）
            let hook_name = SetWinEventHook(
                EVENT_OBJECT_NAMECHANGE,
                EVENT_OBJECT_NAMECHANGE,
                None,
                Some(win_event_proc),
                0,
                0,
                WINEVENT_OUTOFCONTEXT | WINEVENT_SKIPOWNPROCESS,
            );

            // 监听系统通知横幅窗口显现（作为 WinRT NotificationChanged 的零轮询纯事件兜底）
            let hook_show = SetWinEventHook(
                EVENT_OBJECT_SHOW,
                EVENT_OBJECT_SHOW,
                None,
                Some(win_event_proc),
                0,
                0,
                WINEVENT_OUTOFCONTEXT | WINEVENT_SKIPOWNPROCESS,
            );

            println!("[window_monitor] Win32 零轮询事件监听与系统托盘已启动");

            let mut msg = MSG::default();
            while GetMessageW(&mut msg, None, 0, 0).0 > 0 {
                let _ = TranslateMessage(&msg);
                DispatchMessageW(&msg);
            }

            if !hook_fg.0.is_null() {
                let _ = UnhookWinEvent(hook_fg);
            }
            if !hook_name.0.is_null() {
                let _ = UnhookWinEvent(hook_name);
            }
            if !hook_show.0.is_null() {
                let _ = UnhookWinEvent(hook_show);
            }
            let icon_to_free =
                LOOP_CTX.with(|cell| cell.borrow_mut().take().and_then(|ctx| ctx.tray_icon));
            tray::win32_tray::remove_tray_icon(hwnd, icon_to_free);
            session_state::unregister(hwnd);
            let _ = DeregisterShellHookWindow(hwnd);
        }
    }

    unsafe extern "system" fn wnd_proc(
        hwnd: HWND,
        msg: u32,
        wparam: WPARAM,
        lparam: LPARAM,
    ) -> LRESULT {
        if msg == tray::WM_TRAYICON {
            let mouse_event = (lparam.0 as usize) & 0xFFFF;
            match mouse_event {
                WM_LBUTTONUP | WM_LBUTTONDBLCLK => {
                    let port =
                        LOOP_CTX.with(|c| c.borrow().as_ref().map(|x| x.port).unwrap_or(8765));
                    tray::open_admin_in_browser(port);
                }
                WM_RBUTTONUP | WM_CONTEXTMENU => {
                    let pomo = LOOP_CTX
                        .with(|c| c.borrow().as_ref().map(|ctx| ctx.state.pomodoro_snapshot()));
                    if let Some(pomo) = pomo {
                        tray::win32_tray::show_context_menu(hwnd, &pomo);
                    }
                }
                _ => {}
            }
            return LRESULT(0);
        }

        if msg == WM_COMMAND {
            let cmd = wparam.0 & 0xFFFF;
            match cmd {
                tray::CMD_OPEN_ADMIN => {
                    let port =
                        LOOP_CTX.with(|c| c.borrow().as_ref().map(|x| x.port).unwrap_or(8765));
                    tray::open_admin_in_browser(port);
                }
                tray::CMD_LAUNCH_APP => emit_event(WinMonitorEvent::TrayLaunchApp),
                tray::CMD_RECONNECT_ADB => emit_event(WinMonitorEvent::TrayReconnectAdb),
                tray::CMD_TOGGLE_AUTOSTART => {
                    let next = !tray::is_autostart_enabled();
                    if let Err(err) = tray::set_autostart_enabled(next) {
                        eprintln!("[tray] 切换开机自启失败: {err}");
                    }
                }
                tray::CMD_POMO_START => emit_event(WinMonitorEvent::TrayPomodoroAction("start")),
                tray::CMD_POMO_PAUSE => emit_event(WinMonitorEvent::TrayPomodoroAction("pause")),
                tray::CMD_POMO_RESUME => emit_event(WinMonitorEvent::TrayPomodoroAction("resume")),
                tray::CMD_POMO_NEXT => emit_event(WinMonitorEvent::TrayPomodoroAction("next")),
                tray::CMD_POMO_SKIP => emit_event(WinMonitorEvent::TrayPomodoroAction("skip")),
                tray::CMD_POMO_RESET => emit_event(WinMonitorEvent::TrayPomodoroAction("reset")),
                tray::CMD_EXIT => {
                    emit_event(WinMonitorEvent::TrayExit);
                    PostQuitMessage(0);
                }
                _ => {}
            }
            return LRESULT(0);
        }

        if msg == WM_POWERBROADCAST {
            if wparam.0 == PBT_APMRESUMESUSPEND || wparam.0 == PBT_APMRESUMEAUTOMATIC {
                emit_event(WinMonitorEvent::PowerResume);
            }
            return LRESULT(1);
        }

        if msg == WM_DEVICECHANGE {
            if wparam.0 == DBT_DEVNODES_CHANGED || wparam.0 == DBT_DEVICEARRIVAL {
                emit_event(WinMonitorEvent::UsbDeviceChanged);
            }
            return LRESULT(1);
        }

        if msg == session_state::WM_WTSSESSION_CHANGE {
            match wparam.0 {
                session_state::WTS_SESSION_LOCK => emit_event(WinMonitorEvent::SessionLock),
                session_state::WTS_SESSION_UNLOCK => emit_event(WinMonitorEvent::SessionUnlock),
                _ => {}
            }
            return LRESULT(0);
        }

        let is_shell_hook = LOOP_CTX.with(|cell| {
            cell.borrow()
                .as_ref()
                .map(|ctx| ctx.shell_hook_msg != 0 && msg == ctx.shell_hook_msg)
                .unwrap_or(false)
        });

        if is_shell_hook && wparam.0 == HSHELL_FLASH {
            let target_hwnd = HWND(lparam.0 as *mut c_void);
            // 目标窗口若已经是当前前台焦点窗口，说明用户正注视它，无需弹窗打扰
            if !target_hwnd.0.is_null() && target_hwnd != GetForegroundWindow() {
                if let Some((process_name, title)) = extract_window_info(target_hwnd) {
                    emit_event(WinMonitorEvent::TaskbarFlash {
                        process_name,
                        title,
                    });
                }
            }
            return LRESULT(0);
        }

        DefWindowProcW(hwnd, msg, wparam, lparam)
    }

    unsafe extern "system" fn win_event_proc(
        _hook: HWINEVENTHOOK,
        event: u32,
        hwnd: HWND,
        id_object: i32,
        id_child: i32,
        _event_thread: u32,
        _event_time: u32,
    ) {
        if hwnd.0.is_null() {
            return;
        }

        if event == EVENT_OBJECT_SHOW {
            if id_object == OBJID_WINDOW && id_child == CHILDID_SELF {
                check_and_wake_toast_banner(hwnd);
            }
            return;
        }

        if event == EVENT_OBJECT_NAMECHANGE {
            if id_object != OBJID_WINDOW || id_child != CHILDID_SELF {
                return;
            }
            // Windows 11 通知横幅窗口（ShellExperienceHost / CoreWindow）不抢焦点，
            // 弹出新通知时以非前台窗口触发 EVENT_OBJECT_NAMECHANGE（标题如“新通知”）
            if hwnd != GetForegroundWindow() {
                check_and_wake_toast_banner(hwnd);
                return;
            }
        }

        if let Some((process_name, title)) = extract_window_info(hwnd) {
            emit_event(WinMonitorEvent::ForegroundActive {
                process_name,
                title,
            });
        }
    }

    fn emit_event(event: WinMonitorEvent) {
        LOOP_CTX.with(|cell| {
            if let Some(ctx) = cell.borrow().as_ref() {
                let _ = ctx.tx.send(event);
            }
        });
    }

    /// 识别 Windows 10/11 系统通知横幅窗口（先按 CoreWindow 类名极速过滤，几乎零开销）
    unsafe fn check_and_wake_toast_banner(hwnd: HWND) {
        let mut class_buf = [0u16; 64];
        let class_len = GetClassNameW(hwnd, &mut class_buf);
        if class_len <= 0 {
            return;
        }
        let class_name = String::from_utf16_lossy(&class_buf[..class_len as usize]);
        if !class_name.eq_ignore_ascii_case("Windows.UI.Core.CoreWindow") {
            return;
        }

        let mut pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 {
            return;
        }
        let Some(proc_name) = query_process_name(pid) else {
            return;
        };
        if !proc_name.eq_ignore_ascii_case("ShellExperienceHost.exe")
            && !proc_name.eq_ignore_ascii_case("ShellHost.exe")
        {
            return;
        }

        let title = query_window_title(hwnd);
        let title_lower = title.to_ascii_lowercase();
        if title.contains("通知") || title_lower.contains("notification") {
            crate::collectors::win_notify::notify_toast_popup();
        }
    }

    /// 提取指定窗口的进程文件名（如 WeChat.exe）与窗口标题
    unsafe fn extract_window_info(hwnd: HWND) -> Option<(String, String)> {
        let mut pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 {
            return None;
        }

        let process_name = query_process_name(pid)?;
        let title = query_window_title(hwnd);
        Some((process_name, title))
    }

    unsafe fn query_process_name(pid: u32) -> Option<String> {
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        let mut buf = [0u16; 512];
        let mut len = buf.len() as u32;
        let query_res = QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_FORMAT(0),
            PWSTR(buf.as_mut_ptr()),
            &mut len,
        );
        let _ = CloseHandle(handle);
        query_res.ok()?;

        let full_path = String::from_utf16_lossy(&buf[..len as usize]);
        Path::new(&full_path)
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
    }

    unsafe fn query_window_title(hwnd: HWND) -> String {
        let mut buf = [0u16; 256];
        let len = GetWindowTextW(hwnd, &mut buf);
        if len <= 0 {
            return String::new();
        }
        String::from_utf16_lossy(&buf[..len as usize])
    }
}
