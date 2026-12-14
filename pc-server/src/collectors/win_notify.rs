use crate::collectors::window_monitor;
use crate::state::AppState;
use notify::{Event, EventKind, RecursiveMode, Watcher};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use std::time::Duration;
use tokio::runtime::Handle;
use tokio::sync::mpsc;

/// Toast 连续写入 WAL 的轻量防抖窗口
const NOTIFY_DEBOUNCE: Duration = Duration::from_millis(150);

#[derive(Debug)]
struct ToastRecord {
    id: i64,
    primary_id: String,
    payload_xml: String,
}

/// 启动 Windows 通知中心轻量文件监听（零轮询，依赖 ReadDirectoryChangesW + 系统 winsqlite3.dll）
#[cfg(windows)]
pub fn start(state: Arc<AppState>, rt: Handle) {
    let Some(notif_dir) = resolve_notifications_dir() else {
        println!("[win_notify] 未找到 LOCALAPPDATA 通知目录，跳过 Windows 通知中心监听");
        return;
    };

    let db_path = notif_dir.join("wpndatabase.db");
    if !db_path.exists() {
        println!(
            "[win_notify] 未检测到 {}，跳过 Windows 通知中心监听",
            db_path.display()
        );
        return;
    }

    let (tx, mut rx) = mpsc::unbounded_channel::<()>();

    let mut watcher = match notify::recommended_watcher(move |res: notify::Result<Event>| {
        let Ok(event) = res else { return };
        if !matches!(event.kind, EventKind::Modify(_) | EventKind::Create(_)) {
            return;
        }
        let touches_wpn_db = event.paths.iter().any(|p| {
            p.file_name()
                .and_then(|n| n.to_str())
                .map(|name| name.to_ascii_lowercase().starts_with("wpndatabase.db"))
                .unwrap_or(false)
        });
        if touches_wpn_db {
            let _ = tx.send(());
        }
    }) {
        Ok(w) => w,
        Err(err) => {
            eprintln!("[win_notify] 创建文件监听器失败: {err}");
            return;
        }
    };

    if let Err(err) = watcher.watch(&notif_dir, RecursiveMode::NonRecursive) {
        eprintln!("[win_notify] 监听目录 {} 失败: {err}", notif_dir.display());
        return;
    }

    let tmp_dir = state.data_dir.join(".tmp_wpn");

    rt.spawn(async move {
        // 保持 watcher 在任务生命周期内持续存活，避免被提前释放
        let _keep_watcher_alive = watcher;

        // 读取启动时刻的最大通知 ID 作为水位线，绝不重复推送开机前的历史通知
        let init_db = db_path.clone();
        let init_tmp = tmp_dir.clone();
        let mut last_seen_id = tokio::task::spawn_blocking(move || {
            winsqlite::query_max_notification_id(&init_db, &init_tmp).unwrap_or(0)
        })
        .await
        .unwrap_or(0);

        println!(
            "[win_notify] Windows 通知中心零轮询监听已启动（基准水位 Id={}）",
            last_seen_id
        );

        while rx.recv().await.is_some() {
            // 合并同一条 Toast 触发的多次短时 WAL 写入事件
            tokio::time::sleep(NOTIFY_DEBOUNCE).await;
            while rx.try_recv().is_ok() {}

            let q_db = db_path.clone();
            let q_tmp = tmp_dir.clone();
            let after_id = last_seen_id;

            let records = match tokio::task::spawn_blocking(move || {
                winsqlite::query_new_toasts(&q_db, &q_tmp, after_id)
            })
            .await
            {
                Ok(Ok(list)) => list,
                Ok(Err(err)) => {
                    eprintln!("[win_notify] 读取 wpndatabase.db 失败: {err}");
                    continue;
                }
                Err(_) => continue,
            };

            if records.is_empty() {
                continue;
            }

            for record in records {
                if record.id > last_seen_id {
                    last_seen_id = record.id;
                }
                dispatch_toast_record(&state, &record).await;
            }
        }
    });
}

#[cfg(not(windows))]
pub fn start(_state: Arc<AppState>, _rt: Handle) {}

#[cfg(windows)]
fn resolve_notifications_dir() -> Option<PathBuf> {
    let local_app_data = std::env::var_os("LOCALAPPDATA")?;
    let dir = PathBuf::from(local_app_data)
        .join("Microsoft")
        .join("Windows")
        .join("Notifications");
    dir.exists().then_some(dir)
}

async fn dispatch_toast_record(state: &Arc<AppState>, record: &ToastRecord) {
    let plain_text = extract_toast_plain_text(&record.payload_xml);
    let haystack = format!("{} {}", record.primary_id, plain_text).to_ascii_lowercase();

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
        // 若用户当前前台窗口正好已经是该目标应用，免打扰跳过推送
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

/// 轻量提取 Toast XML 中的可见文本内容（无额外 XML 依赖）
fn extract_toast_plain_text(xml: &str) -> String {
    let mut out = String::with_capacity(xml.len().min(512));
    let mut in_tag = false;

    for ch in xml.chars() {
        match ch {
            '<' => {
                if !in_tag && !out.ends_with(' ') {
                    out.push(' ');
                }
                in_tag = true;
            }
            '>' => in_tag = false,
            _ if !in_tag => out.push(ch),
            _ => {}
        }
    }

    out.replace("&amp;", "&")
        .replace("&lt;", "<")
        .replace("&gt;", ">")
        .replace("&quot;", "\"")
        .replace("&apos;", "'")
}

/// 动态加载 Windows 10/11 系统自带 winsqlite3.dll 进行极简只读 SQLite 查询（零 C 编译依赖、省 ~800KB 体积）
#[cfg(windows)]
mod winsqlite {
    use super::*;
    use std::ffi::{c_char, c_int, c_void, CString};
    use std::sync::OnceLock;
    use windows::core::{s, w};
    use windows::Win32::System::LibraryLoader::{GetProcAddress, LoadLibraryW};

    const SQLITE_OK: c_int = 0;
    const SQLITE_ROW: c_int = 100;
    const SQLITE_OPEN_READONLY: c_int = 0x0000_0001;
    const SQLITE_OPEN_NOMUTEX: c_int = 0x0000_8000;

    type FnOpenV2 =
        unsafe extern "system" fn(*const c_char, *mut *mut c_void, c_int, *const c_char) -> c_int;
    type FnBusyTimeout = unsafe extern "system" fn(*mut c_void, c_int) -> c_int;
    type FnPrepareV2 = unsafe extern "system" fn(
        *mut c_void,
        *const c_char,
        c_int,
        *mut *mut c_void,
        *mut *const c_char,
    ) -> c_int;
    type FnBindInt64 = unsafe extern "system" fn(*mut c_void, c_int, i64) -> c_int;
    type FnStep = unsafe extern "system" fn(*mut c_void) -> c_int;
    type FnColumnInt64 = unsafe extern "system" fn(*mut c_void, c_int) -> i64;
    type FnColumnBlob = unsafe extern "system" fn(*mut c_void, c_int) -> *const c_void;
    type FnColumnBytes = unsafe extern "system" fn(*mut c_void, c_int) -> c_int;
    type FnFinalize = unsafe extern "system" fn(*mut c_void) -> c_int;
    type FnClose = unsafe extern "system" fn(*mut c_void) -> c_int;

    struct WinSqliteApi {
        open_v2: FnOpenV2,
        busy_timeout: FnBusyTimeout,
        prepare_v2: FnPrepareV2,
        bind_int64: FnBindInt64,
        step: FnStep,
        column_int64: FnColumnInt64,
        column_blob: FnColumnBlob,
        column_bytes: FnColumnBytes,
        finalize: FnFinalize,
        close: FnClose,
    }

    static API: OnceLock<Result<WinSqliteApi, String>> = OnceLock::new();

    fn get_api() -> Result<&'static WinSqliteApi, String> {
        API.get_or_init(|| unsafe {
            let hmod = LoadLibraryW(w!("winsqlite3.dll"))
                .map_err(|e| format!("无法加载系统 winsqlite3.dll: {e}"))?;

            macro_rules! load_fn {
                ($name:literal, $ty:ty) => {{
                    let ptr = GetProcAddress(hmod, s!($name))
                        .ok_or_else(|| format!("winsqlite3.dll 缺少导出函数 {}", $name))?;
                    std::mem::transmute::<_, $ty>(ptr)
                }};
            }

            Ok(WinSqliteApi {
                open_v2: load_fn!("sqlite3_open_v2", FnOpenV2),
                busy_timeout: load_fn!("sqlite3_busy_timeout", FnBusyTimeout),
                prepare_v2: load_fn!("sqlite3_prepare_v2", FnPrepareV2),
                bind_int64: load_fn!("sqlite3_bind_int64", FnBindInt64),
                step: load_fn!("sqlite3_step", FnStep),
                column_int64: load_fn!("sqlite3_column_int64", FnColumnInt64),
                column_blob: load_fn!("sqlite3_column_blob", FnColumnBlob),
                column_bytes: load_fn!("sqlite3_column_bytes", FnColumnBytes),
                finalize: load_fn!("sqlite3_finalize", FnFinalize),
                close: load_fn!("sqlite3_close", FnClose),
            })
        })
        .as_ref()
        .map_err(|e| e.clone())
    }

    struct DbGuard {
        api: &'static WinSqliteApi,
        raw: *mut c_void,
    }

    impl Drop for DbGuard {
        fn drop(&mut self) {
            if !self.raw.is_null() {
                unsafe {
                    (self.api.close)(self.raw);
                }
            }
        }
    }

    struct StmtGuard {
        api: &'static WinSqliteApi,
        raw: *mut c_void,
    }

    impl Drop for StmtGuard {
        fn drop(&mut self) {
            if !self.raw.is_null() {
                unsafe {
                    (self.api.finalize)(self.raw);
                }
            }
        }
    }

    fn open_readonly(path: &Path) -> Result<DbGuard, String> {
        let api = get_api()?;
        let path_str = path.to_string_lossy();
        let c_path = CString::new(path_str.as_ref()).map_err(|_| "数据库路径含非法 NUL 字符")?;
        let mut db: *mut c_void = std::ptr::null_mut();

        let rc = unsafe {
            (api.open_v2)(
                c_path.as_ptr(),
                &mut db,
                SQLITE_OPEN_READONLY | SQLITE_OPEN_NOMUTEX,
                std::ptr::null(),
            )
        };
        if rc != SQLITE_OK || db.is_null() {
            if !db.is_null() {
                unsafe { (api.close)(db) };
            }
            return Err(format!("打开只读 SQLite 失败（错误码 {rc}）"));
        }

        unsafe {
            (api.busy_timeout)(db, 300);
        }
        Ok(DbGuard { api, raw: db })
    }

    /// 优先直接只读打开；遇到系统写锁冲突时自动安全回退临时快照查询
    fn with_readonly_db<T, F>(db_path: &Path, tmp_dir: &Path, op: F) -> Result<T, String>
    where
        F: Fn(&DbGuard) -> Result<T, String>,
    {
        if let Ok(conn) = open_readonly(db_path) {
            if let Ok(val) = op(&conn) {
                return Ok(val);
            }
        }

        fs::create_dir_all(tmp_dir).map_err(|e| format!("创建临时快照目录失败: {e}"))?;
        let snap_db = tmp_dir.join("wpndatabase.db");
        let snap_wal = tmp_dir.join("wpndatabase.db-wal");
        let snap_shm = tmp_dir.join("wpndatabase.db-shm");

        fs::copy(db_path, &snap_db).map_err(|e| format!("复制 wpndatabase.db 失败: {e}"))?;
        let src_wal = db_path.with_file_name("wpndatabase.db-wal");
        if src_wal.exists() {
            let _ = fs::copy(&src_wal, &snap_wal);
        }
        let src_shm = db_path.with_file_name("wpndatabase.db-shm");
        if src_shm.exists() {
            let _ = fs::copy(&src_shm, &snap_shm);
        }

        let res = open_readonly(&snap_db).and_then(|conn| op(&conn));

        let _ = fs::remove_file(&snap_db);
        let _ = fs::remove_file(&snap_wal);
        let _ = fs::remove_file(&snap_shm);
        res
    }

    pub fn query_max_notification_id(db_path: &Path, tmp_dir: &Path) -> Result<i64, String> {
        with_readonly_db(db_path, tmp_dir, |db| unsafe {
            let sql = CString::new("SELECT COALESCE(MAX(Id), 0) FROM Notification").unwrap();
            let mut raw_stmt: *mut c_void = std::ptr::null_mut();
            let rc = (db.api.prepare_v2)(
                db.raw,
                sql.as_ptr(),
                -1,
                &mut raw_stmt,
                std::ptr::null_mut(),
            );
            if rc != SQLITE_OK || raw_stmt.is_null() {
                return Err(format!("准备 MAX(Id) 查询失败（错误码 {rc}）"));
            }
            let stmt = StmtGuard {
                api: db.api,
                raw: raw_stmt,
            };

            if (db.api.step)(stmt.raw) == SQLITE_ROW {
                Ok((db.api.column_int64)(stmt.raw, 0))
            } else {
                Ok(0)
            }
        })
    }

    pub fn query_new_toasts(
        db_path: &Path,
        tmp_dir: &Path,
        after_id: i64,
    ) -> Result<Vec<ToastRecord>, String> {
        with_readonly_db(db_path, tmp_dir, |db| unsafe {
            let sql = CString::new(
                "SELECT n.Id, COALESCE(h.PrimaryId, ''), n.Payload \
                 FROM Notification n \
                 LEFT JOIN NotificationHandler h ON n.HandlerId = h.RecordId \
                 WHERE n.Id > ?1 AND LOWER(COALESCE(n.Type, '')) = 'toast' \
                 ORDER BY n.Id ASC \
                 LIMIT 32",
            )
            .unwrap();

            let mut raw_stmt: *mut c_void = std::ptr::null_mut();
            let rc = (db.api.prepare_v2)(
                db.raw,
                sql.as_ptr(),
                -1,
                &mut raw_stmt,
                std::ptr::null_mut(),
            );
            if rc != SQLITE_OK || raw_stmt.is_null() {
                return Err(format!("准备 Toast 查询失败（错误码 {rc}）"));
            }
            let stmt = StmtGuard {
                api: db.api,
                raw: raw_stmt,
            };

            if (db.api.bind_int64)(stmt.raw, 1, after_id) != SQLITE_OK {
                return Err("绑定查询参数失败".to_string());
            }

            let mut list = Vec::new();
            while (db.api.step)(stmt.raw) == SQLITE_ROW {
                let id = (db.api.column_int64)(stmt.raw, 0);
                let primary_id = read_column_utf8(db.api, stmt.raw, 1);
                let payload_xml = read_column_utf8(db.api, stmt.raw, 2);
                list.push(ToastRecord {
                    id,
                    primary_id,
                    payload_xml,
                });
            }
            Ok(list)
        })
    }

    /// 通用兼容 BLOB / TEXT 列的 UTF-8 字节读取
    unsafe fn read_column_utf8(api: &WinSqliteApi, stmt: *mut c_void, col: c_int) -> String {
        let len = (api.column_bytes)(stmt, col);
        if len <= 0 {
            return String::new();
        }
        let ptr = (api.column_blob)(stmt, col) as *const u8;
        if ptr.is_null() {
            return String::new();
        }
        let bytes = std::slice::from_raw_parts(ptr, len as usize);
        String::from_utf8_lossy(bytes).into_owned()
    }
}
