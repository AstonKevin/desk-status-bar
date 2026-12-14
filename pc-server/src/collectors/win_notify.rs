use crate::collectors::window_monitor;
use crate::state::AppState;
use std::collections::BTreeMap;
use std::sync::{Arc, OnceLock};
use std::time::Duration;
use tokio::runtime::Handle;
use tokio::sync::mpsc;

/// 合并同一条通知同时触发 WinRT 回调与系统弹窗事件的轻量防抖窗口
const NOTIFY_DEBOUNCE: Duration = Duration::from_millis(120);

#[derive(Debug, Clone, Copy)]
enum NotifySignal {
    Added(u32),
    PopupShown,
}

#[derive(Debug, Clone)]
struct ToastRecord {
    id: u32,
    app_name: String,
    aumid: String,
    plain_text: String,
}

static SIGNAL_TX: OnceLock<mpsc::UnboundedSender<NotifySignal>> = OnceLock::new();

/// 供 window_monitor 在捕获到系统通知横幅窗口显现时零锁唤醒通知扫描
pub fn notify_toast_popup() {
    if let Some(tx) = SIGNAL_TX.get() {
        let _ = tx.send(NotifySignal::PopupShown);
    }
}

/// 启动 Windows 原生 WinRT 通知中心监听（零轮询：NotificationChanged 主回调 + 弹窗事件兜底）
#[cfg(windows)]
pub fn start(state: Arc<AppState>, rt: Handle) {
    let (tx, rx) = mpsc::unbounded_channel::<NotifySignal>();
    let _ = SIGNAL_TX.set(tx.clone());

    rt.spawn(async move {
        if let Err(err) = winrt_impl::run_listener_loop(state, tx, rx).await {
            eprintln!("[win_notify] Windows 通知监听未启用: {err}");
        }
    });
}

#[cfg(not(windows))]
pub fn start(_state: Arc<AppState>, _rt: Handle) {}

async fn dispatch_toast_record(state: &Arc<AppState>, record: &ToastRecord) {
    let haystack = format!("{} {} {}", record.app_name, record.aumid, record.plain_text)
        .to_ascii_lowercase();

    let candidates = {
        let cfg = state.config.read().await;
        cfg.apps
            .iter()
            .filter(|r| {
                r.enabled
                    && r.channels.win_toast
                    && r.notify_keywords.iter().any(|kw| {
                        !kw.trim().is_empty() && haystack.contains(&kw.to_ascii_lowercase())
                    })
            })
            .cloned()
            .collect::<Vec<_>>()
    };

    if candidates.is_empty() {
        return;
    }

    let fg_info = window_monitor::current_foreground_window_info();

    for rule in candidates {
        // 若用户当前前台窗口正好已经是该目标应用（且未最小化），免打扰跳过推送
        if let Some((ref proc_name, ref title)) = fg_info {
            if window_monitor::matches_window_rule(&rule, proc_name, title) {
                continue;
            }
        }

        if let Err(err) = state.set_app_badge(&rule.id, true, true).await {
            eprintln!("[win_notify] 推送 Toast 提醒失败 ({}): {err}", rule.id);
        } else {
            println!("[win_notify] 捕获 {} 系统通知，已推送至副屏", rule.name);
        }
    }
}

#[cfg(windows)]
mod winrt_impl {
    use super::*;
    use windows::Foundation::TypedEventHandler;
    use windows::UI::Notifications::Management::{
        UserNotificationListener, UserNotificationListenerAccessStatus,
    };
    use windows::UI::Notifications::{
        KnownNotificationBindings, NotificationKinds, UserNotification,
        UserNotificationChangedEventArgs, UserNotificationChangedKind,
    };
    use windows::Win32::System::Com::{CoInitializeEx, COINIT_MULTITHREADED};

    pub async fn run_listener_loop(
        state: Arc<AppState>,
        tx: mpsc::UnboundedSender<NotifySignal>,
        mut rx: mpsc::UnboundedReceiver<NotifySignal>,
    ) -> Result<(), String> {
        let listener = tokio::task::spawn_blocking(init_listener)
            .await
            .map_err(|e| format!("初始化通知监听线程异常: {e}"))??;

        // 订阅 WinRT NotificationChanged 实时事件回调（覆盖静默与弹窗通知）
        let tx_cb = tx.clone();
        let _event_token = listener
            .NotificationChanged(&TypedEventHandler::<
                UserNotificationListener,
                UserNotificationChangedEventArgs,
            >::new(move |_, args| {
                if let Some(args) = args.as_ref() {
                    if args.ChangeKind().ok() == Some(UserNotificationChangedKind::Added) {
                        let id = args.UserNotificationId().unwrap_or(0);
                        let _ = tx_cb.send(NotifySignal::Added(id));
                    }
                }
                Ok(())
            }))
            .ok();

        // 读取启动时刻的最大通知 ID 作为水位线，绝不重放启动前的历史通知
        let init_listener_ref = listener.clone();
        let mut last_seen_id = tokio::task::spawn_blocking(move || {
            fetch_toast_records(&init_listener_ref)
                .map(|list| list.into_iter().map(|r| r.id).max().unwrap_or(0))
                .unwrap_or(0)
        })
        .await
        .unwrap_or(0);

        println!(
            "[win_notify] WinRT 通知中心零轮询监听已启动（基准水位 Id={}，回调={}）",
            last_seen_id,
            if _event_token.is_some() {
                "已订阅"
            } else {
                "弹窗事件兜底"
            }
        );

        while let Some(first) = rx.recv().await {
            let mut added_ids = Vec::new();
            if let NotifySignal::Added(id) = first {
                if id > 0 {
                    added_ids.push(id);
                }
            }

            // 合并同一通知同时触发回调与弹窗窗口显现的双重信号
            tokio::time::sleep(NOTIFY_DEBOUNCE).await;
            while let Ok(sig) = rx.try_recv() {
                if let NotifySignal::Added(id) = sig {
                    if id > 0 {
                        added_ids.push(id);
                    }
                }
            }

            let l_ref = listener.clone();
            let after_id = last_seen_id;
            let records = match tokio::task::spawn_blocking(move || {
                collect_new_toasts(&l_ref, after_id, &added_ids)
            })
            .await
            {
                Ok(Ok(list)) => list,
                Ok(Err(err)) => {
                    eprintln!("[win_notify] 读取系统通知失败: {err}");
                    continue;
                }
                Err(_) => continue,
            };

            for record in records {
                if record.id > last_seen_id {
                    last_seen_id = record.id;
                }
                dispatch_toast_record(&state, &record).await;
            }
        }

        Ok(())
    }

    fn init_listener() -> Result<UserNotificationListener, String> {
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        }

        let listener = UserNotificationListener::Current()
            .map_err(|e| format!("获取 UserNotificationListener 失败: {e}"))?;

        let status = listener
            .GetAccessStatus()
            .unwrap_or(UserNotificationListenerAccessStatus::Unspecified);

        let effective_status = if status == UserNotificationListenerAccessStatus::Allowed {
            status
        } else {
            listener
                .RequestAccessAsync()
                .and_then(|op| op.get())
                .unwrap_or(status)
        };

        if effective_status != UserNotificationListenerAccessStatus::Allowed {
            return Err(format!(
                "系统未授权访问通知中心（当前状态: {:?}）",
                effective_status
            ));
        }

        Ok(listener)
    }

    /// 汇总新到达的 Toast：优先按回调 ID 直读，再结合全量 Toast 列表补漏并按 ID 升序去重
    fn collect_new_toasts(
        listener: &UserNotificationListener,
        after_id: u32,
        hint_ids: &[u32],
    ) -> Result<Vec<ToastRecord>, String> {
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        }

        let mut merged: BTreeMap<u32, ToastRecord> = BTreeMap::new();

        for &id in hint_ids {
            if id <= after_id || merged.contains_key(&id) {
                continue;
            }
            if let Ok(notif) = listener.GetNotification(id) {
                if let Some(rec) = extract_toast_record(&notif) {
                    merged.insert(rec.id, rec);
                }
            }
        }

        for rec in fetch_toast_records(listener)? {
            if rec.id > after_id {
                merged.entry(rec.id).or_insert(rec);
            }
        }

        Ok(merged.into_values().collect())
    }

    fn fetch_toast_records(listener: &UserNotificationListener) -> Result<Vec<ToastRecord>, String> {
        unsafe {
            let _ = CoInitializeEx(None, COINIT_MULTITHREADED);
        }

        let list = listener
            .GetNotificationsAsync(NotificationKinds::Toast)
            .map_err(|e| format!("请求系统 Toast 列表失败: {e}"))?
            .get()
            .map_err(|e| format!("等待系统 Toast 列表返回失败: {e}"))?;

        let mut out = Vec::new();
        for notif in list {
            if let Some(rec) = extract_toast_record(&notif) {
                out.push(rec);
            }
        }
        Ok(out)
    }

    fn extract_toast_record(notif: &UserNotification) -> Option<ToastRecord> {
        let id = notif.Id().ok()?;

        let (app_name, aumid) = match notif.AppInfo() {
            Ok(info) => {
                let name = info
                    .DisplayInfo()
                    .and_then(|d| d.DisplayName())
                    .map(|s| s.to_string_lossy())
                    .unwrap_or_default();
                let id_str = info
                    .AppUserModelId()
                    .map(|s| s.to_string_lossy())
                    .unwrap_or_default();
                (name, id_str)
            }
            Err(_) => (String::new(), String::new()),
        };

        let mut texts = Vec::new();
        if let (Ok(template), Ok(inner)) = (
            KnownNotificationBindings::ToastGeneric(),
            notif.Notification(),
        ) {
            if let Ok(binding) = inner.Visual().and_then(|v| v.GetBinding(&template)) {
                if let Ok(elements) = binding.GetTextElements() {
                    for el in elements {
                        if let Ok(t) = el.Text() {
                            let s = t.to_string_lossy();
                            if !s.trim().is_empty() {
                                texts.push(s);
                            }
                        }
                    }
                }
            }
        }

        Some(ToastRecord {
            id,
            app_name,
            aumid,
            plain_text: texts.join(" "),
        })
    }
}
