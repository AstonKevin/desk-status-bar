// Release 发布版本静默运行于 Windows 系统托盘，不弹出控制台黑框；Debug 保留控制台日志
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod bridges;
mod collectors;
mod config;
mod state;
mod tray;

use crate::bridges::adb_bridge::AdbBridge;
use crate::bridges::icon_extractor;
use crate::config::{load_or_init_config, resolve_data_dir, AppRule};
use crate::state::AppState;
use axum::body::Bytes;
use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::extract::{Path, State};
use axum::http::{header, StatusCode, Uri};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post, put};
use axum::{Json, Router};
use rust_embed::RustEmbed;
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;
use std::sync::Arc;
use std::time::Duration;
use tokio::net::TcpListener;

/// 将精简副屏前端产物直接编译内嵌至单文件可执行程序
#[derive(RustEmbed)]
#[folder = "../web-display/dist"]
struct DisplayAssets;

/// 将极简原生 PC 管理台直接编译内嵌至单文件可执行程序（托管于 /admin）
#[derive(RustEmbed)]
#[folder = "../web-admin"]
struct AdminAssets;

/// 手动上传图标最大体积限制（256 KB）
const MAX_UPLOAD_ICON_BYTES: usize = 256 * 1024;

#[derive(Debug, Deserialize)]
struct NotifyRequest {
    app_id: String,
    /// 默认 true（点亮通知）；传 false 可用于联调测试自动熄灭
    unread: Option<bool>,
    /// 默认跟随 unread（未读时弹出灵动岛，熄灭时不弹出）
    trigger_island: Option<bool>,
}

#[derive(Debug, Deserialize)]
struct ExtractIconRequest {
    exe_path: String,
    id: String,
}

#[derive(Debug, Deserialize)]
struct AutostartRequest {
    enabled: bool,
}

#[derive(Debug, Deserialize)]
struct ThemeRequest {
    theme: String,
}

#[derive(Debug, Serialize)]
struct ApiOk {
    ok: bool,
    message: String,
}

#[derive(Debug, Serialize)]
struct AppRuleWithUnread {
    #[serde(flatten)]
    rule: AppRule,
    unread: bool,
}

#[tokio::main]
async fn main() {
    let data_dir = resolve_data_dir();
    let cfg = load_or_init_config(&data_dir);
    let port = cfg.port;

    // 单实例保护：若后台托盘已在运行，再次双击 .exe 直接在浏览器打开管理台并退出
    let _singleton_guard = match acquire_singleton_mutex() {
        Ok(Some(guard)) => guard,
        Ok(None) => {
            #[cfg(windows)]
            tray::open_admin_in_browser(port);
            return;
        }
        Err(err) => {
            eprintln!("[server] 创建单实例锁失败（继续启动）: {err}");
            SingletonGuard::empty()
        }
    };

    let auto_launch = cfg.auto_launch_app;
    let android_component = cfg.android_component.clone();

    let adb = Arc::new(AdbBridge::new(cfg.adb_path.as_deref(), port));
    let shared_state = Arc::new(AppState::new(cfg, data_dir.clone(), adb.clone()));

    // 启动全部零轮询事件采集器、经典蓝牙 RFCOMM 服务端与系统托盘
    collectors::start_all(shared_state.clone(), tokio::runtime::Handle::current());
    bridges::bt_bridge::start(shared_state.clone(), tokio::runtime::Handle::current());

    // 启动时后台尝试建立 USB ADB 端口转发，不阻塞 HTTP/WS 服务就绪
    tokio::spawn(async move {
        let status = adb.connect_and_reverse().await;
        if status.reverse_active {
            println!(
                "[adb] 已连接设备 {} ({})，端口转发 tcp:{} 就绪",
                status.device_serial.as_deref().unwrap_or("unknown"),
                status.device_model.as_deref().unwrap_or("Android"),
                status.port
            );
            if auto_launch {
                if let Err(err) = adb.launch_app(&android_component).await {
                    eprintln!("[adb] 自动拉起手机壳失败: {err}");
                }
            }
        } else if let Some(err) = status.last_error {
            println!("[adb] 初始化未建立转发（可稍后点击重连）: {err}");
        }
    });

    let shutdown_state = shared_state.clone();

    let app = Router::new()
        .route("/ws", get(ws_handler))
        .route("/api/notify", post(notify_handler))
        .route("/api/apps", get(list_apps_handler).post(create_app_handler))
        .route(
            "/api/apps/{id}",
            put(update_app_handler).delete(delete_app_handler),
        )
        .route("/api/apps/{id}/test", post(test_app_notify_handler))
        .route("/api/apps/{id}/clear", post(clear_app_notify_handler))
        .route("/api/system/running-apps", get(running_apps_handler))
        .route("/api/system/status", get(system_status_handler))
        .route("/api/system/adb-reconnect", post(adb_reconnect_handler))
        .route("/api/system/launch-app", post(launch_app_handler))
        .route("/api/system/screen/sleep", post(screen_sleep_handler))
        .route("/api/system/screen/wake", post(screen_wake_handler))
        .route("/api/system/autostart", post(autostart_handler))
        .route("/api/system/theme", post(set_theme_handler))
        .route("/api/icons/extract", post(extract_icon_handler))
        .route("/api/icons/upload/{filename}", post(upload_icon_handler))
        .route("/icons/{*file}", get(serve_icon_handler))
        .route("/admin", get(serve_admin_index))
        .route("/admin/", get(serve_admin_index))
        .route("/admin/{*file}", get(serve_admin_asset))
        .fallback(serve_display_asset)
        .with_state(shared_state);

    let addr = SocketAddr::from(([127, 0, 0, 1], port));
    let listener = TcpListener::bind(addr)
        .await
        .unwrap_or_else(|e| panic!("无法监听 {addr}: {e}"));

    println!("[server] Desk Status Bar 已启动: http://{addr}/");
    println!("[server] PC 管理台地址: http://{addr}/admin");
    println!("[server] 数据目录: {}", data_dir.display());

    axum::serve(listener, app)
        .with_graceful_shutdown(async move {
            shutdown_state.shutdown.notified().await;
            println!("[server] 收到退出信号，正在优雅关闭…");
        })
        .await
        .unwrap_or_else(|e| panic!("HTTP 服务异常退出: {e}"));
}

/// WebSocket 长连接入口：连接立即推送全量快照，随后只转发增量事件
async fn ws_handler(
    ws: WebSocketUpgrade,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_ws_socket(socket, state))
}

async fn handle_ws_socket(mut socket: WebSocket, state: Arc<AppState>) {
    let _clients = state.inc_ws_clients();
    let mut rx = state.tx.subscribe();

    let init_json = state.build_init_payload().await;
    if socket.send(Message::Text(init_json.into())).await.is_err() {
        state.dec_ws_clients();
        return;
    }

    // 每 25 秒发一次轻量保活帧，及时清理 ADB 瞬断导致的半开僵尸连接并喂狗副屏看门狗
    let mut keepalive = tokio::time::interval(Duration::from_secs(25));
    keepalive.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    keepalive.tick().await;

    loop {
        tokio::select! {
            broadcast_res = rx.recv() => {
                match broadcast_res {
                    Ok(payload) => {
                        if socket.send(Message::Text(payload.into())).await.is_err() {
                            break;
                        }
                    }
                    Err(tokio::sync::broadcast::error::RecvError::Lagged(_)) => {
                        let snapshot = state.build_init_payload().await;
                        if socket.send(Message::Text(snapshot.into())).await.is_err() {
                            break;
                        }
                    }
                    Err(tokio::sync::broadcast::error::RecvError::Closed) => break,
                }
            }
            _ = keepalive.tick() => {
                if socket.send(Message::Text("{\"type\":\"ping\"}".into())).await.is_err() {
                    break;
                }
            }
            incoming = socket.recv() => {
                match incoming {
                    Some(Ok(Message::Close(_))) | None => break,
                    Some(Ok(Message::Ping(bytes))) => {
                        if socket.send(Message::Pong(bytes)).await.is_err() {
                            break;
                        }
                    }
                    Some(Ok(Message::Text(text))) if text.trim() == "sync" => {
                        // 手机解锁亮屏或从后台恢复时主动拉取毫秒级实时快照，消除歌词漂移
                        let snapshot = state.build_init_payload().await;
                        if socket.send(Message::Text(snapshot.into())).await.is_err() {
                            break;
                        }
                    }
                    Some(Ok(_)) => {}
                    Some(Err(_)) => break,
                }
            }
        }
    }

    state.dec_ws_clients();
}

/// 外部/AI Webhook 通知接口：POST /api/notify
async fn notify_handler(
    State(state): State<Arc<AppState>>,
    Json(req): Json<NotifyRequest>,
) -> impl IntoResponse {
    let unread = req.unread.unwrap_or(true);
    let trigger_island = req.trigger_island.unwrap_or(unread);

    match state.set_app_badge(&req.app_id, unread, trigger_island).await {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: format!("已推送 {}（unread={unread}）", req.app_id),
            }),
        ),
        Err(err) => (
            StatusCode::NOT_FOUND,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 查询当前已配置的通知应用列表
async fn list_apps_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let items: Vec<AppRuleWithUnread> = state
        .list_rules_with_state()
        .await
        .into_iter()
        .map(|(rule, unread)| AppRuleWithUnread { rule, unread })
        .collect();
    Json(items)
}

/// 新增监听软件并热生效
async fn create_app_handler(
    State(state): State<Arc<AppState>>,
    Json(rule): Json<AppRule>,
) -> impl IntoResponse {
    match state.add_app(rule).await {
        Ok(created) => (StatusCode::CREATED, Json(serde_json::json!(created))),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": err })),
        ),
    }
}

/// 修改指定监听软件并热生效
async fn update_app_handler(
    Path(id): Path<String>,
    State(state): State<Arc<AppState>>,
    Json(rule): Json<AppRule>,
) -> impl IntoResponse {
    match state.update_app(&id, rule).await {
        Ok(saved) => (StatusCode::OK, Json(serde_json::json!(saved))),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": err })),
        ),
    }
}

/// 删除指定监听软件并热生效
async fn delete_app_handler(
    Path(id): Path<String>,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    match state.delete_app(&id).await {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: format!("已删除 {id}"),
            }),
        ),
        Err(err) => (
            StatusCode::NOT_FOUND,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 触发单个应用的模拟提醒（用于管理台预览灵动岛展开动画与图标状态）
async fn test_app_notify_handler(
    Path(id): Path<String>,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    match state.set_app_badge(&id, true, true).await {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: format!("已发送 {id} 模拟提醒"),
            }),
        ),
        Err(err) => (
            StatusCode::NOT_FOUND,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 手动熄灭单个应用的未读图标状态
async fn clear_app_notify_handler(
    Path(id): Path<String>,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    let cleared = state.clear_app_badge_if_unread(&id).await;
    Json(ApiOk {
        ok: true,
        message: if cleared {
            format!("已熄灭 {id}")
        } else {
            format!("{id} 当前无未读状态")
        },
    })
}

/// 扫描当前电脑可见运行窗口与浏览器 PWA
async fn running_apps_handler() -> impl IntoResponse {
    let apps = tokio::task::spawn_blocking(icon_extractor::list_running_apps)
        .await
        .unwrap_or_default();
    Json(apps)
}

/// 查询系统整体状态：ADB 连接、歌词状态、开机自启、当前主题与在线副屏数
async fn system_status_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let adb = state.adb.status().await;
    let lyrics = state.live_lyrics().await;
    let theme = state.current_theme().await;
    let port = state.config.read().await.port;
    let autostart = tray::is_autostart_enabled();
    Json(serde_json::json!({
        "port": port,
        "ws_clients": state.ws_client_count(),
        "bt_ready": state.is_bt_ready(),
        "bt_clients": state.bt_client_count(),
        "autostart": autostart,
        "theme": theme,
        "adb": adb,
        "lyrics": lyrics,
    }))
}

/// 手动触发重建蓝牙监听与重连 ADB 端口转发
async fn adb_reconnect_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    state.trigger_bt_reset();
    let status = state.adb.connect_and_reverse().await;
    Json(status)
}

/// 一键拉起手机端全屏状态条 App（若未转发则自动先重连 ADB）
async fn launch_app_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    let component = state.config.read().await.android_component.clone();
    match state.adb.launch_app(&component).await {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: "已拉起手机副屏".to_string(),
            }),
        ),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 手动测试熄屏指令（ADB KEYCODE_SLEEP）
async fn screen_sleep_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    match state.adb.sleep_screen().await {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: "已发送熄屏指令".to_string(),
            }),
        ),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 手动测试亮屏指令（ADB KEYCODE_WAKEUP）
async fn screen_wake_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    match state.adb.wake_screen().await {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: "已发送亮屏指令".to_string(),
            }),
        ),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 切换 Windows 开机自启注册表开关
async fn autostart_handler(Json(req): Json<AutostartRequest>) -> impl IntoResponse {
    match tray::set_autostart_enabled(req.enabled) {
        Ok(()) => (
            StatusCode::OK,
            Json(ApiOk {
                ok: true,
                message: if req.enabled {
                    "已开启开机自启".to_string()
                } else {
                    "已关闭开机自启".to_string()
                },
            }),
        ),
        Err(err) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(ApiOk {
                ok: false,
                message: err,
            }),
        ),
    }
}

/// 切换副屏艺术主题并持久化热生效
async fn set_theme_handler(
    State(state): State<Arc<AppState>>,
    Json(req): Json<ThemeRequest>,
) -> impl IntoResponse {
    match state.set_theme(&req.theme).await {
        Ok(theme) => (
            StatusCode::OK,
            Json(serde_json::json!({
                "ok": true,
                "theme": theme,
                "message": "已切换副屏主题并热生效",
            })),
        ),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({
                "ok": false,
                "message": err,
            })),
        ),
    }
}

/// 从指定 .exe 路径自动提取原生图标并保存为 data/icons/<id>.png
async fn extract_icon_handler(
    State(state): State<Arc<AppState>>,
    Json(req): Json<ExtractIconRequest>,
) -> impl IntoResponse {
    let safe_id = sanitize_file_stem(&req.id);
    if safe_id.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": "无效的图标 ID" })),
        );
    }

    let filename = format!("{safe_id}.png");
    let out_path = state.data_dir.join("icons").join(&filename);
    let exe_path = req.exe_path.clone();

    let res = tokio::task::spawn_blocking(move || {
        icon_extractor::extract_exe_icon_png(&exe_path, &out_path)
    })
    .await
    .unwrap_or_else(|e| Err(format!("图标提取线程异常: {e}")));

    match res {
        Ok(()) => (
            StatusCode::OK,
            Json(serde_json::json!({
                "ok": true,
                "icon_url": format!("/icons/{filename}"),
            })),
        ),
        Err(err) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": err })),
        ),
    }
}

/// 手动上传 PNG / SVG 图标至 data/icons/（原始字节体，上限 256 KB）
async fn upload_icon_handler(
    Path(filename): Path<String>,
    State(state): State<Arc<AppState>>,
    body: Bytes,
) -> impl IntoResponse {
    if body.is_empty() || body.len() > MAX_UPLOAD_ICON_BYTES {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": "图标文件为空或超过 256 KB 限制" })),
        );
    }

    let ext = filename
        .rsplit('.')
        .next()
        .map(|s| s.to_ascii_lowercase())
        .unwrap_or_default();
    if ext != "png" && ext != "svg" {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": "仅支持上传 .png 或 .svg 图标" })),
        );
    }

    let stem = filename
        .rsplit_once('.')
        .map(|(s, _)| sanitize_file_stem(s))
        .unwrap_or_default();
    if stem.is_empty() {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": "无效的文件名" })),
        );
    }

    let safe_name = format!("{stem}.{ext}");
    let icons_dir = state.data_dir.join("icons");
    if let Err(err) = tokio::fs::create_dir_all(&icons_dir).await {
        return (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "message": format!("创建图标目录失败: {err}") })),
        );
    }

    let out_path = icons_dir.join(&safe_name);
    match tokio::fs::write(&out_path, &body).await {
        Ok(()) => (
            StatusCode::OK,
            Json(serde_json::json!({
                "ok": true,
                "icon_url": format!("/icons/{safe_name}"),
            })),
        ),
        Err(err) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({ "ok": false, "message": format!("保存图标失败: {err}") })),
        ),
    }
}

/// 图标资源托管：优先读取运行时 data/icons/（兼容提取与上传图标），其次读取内嵌默认图标
async fn serve_icon_handler(
    Path(file): Path<String>,
    State(state): State<Arc<AppState>>,
) -> Response {
    if file.contains("..") || file.contains('/') || file.contains('\\') {
        return StatusCode::BAD_REQUEST.into_response();
    }

    let disk_path = state.data_dir.join("icons").join(&file);
    if let Ok(bytes) = tokio::fs::read(&disk_path).await {
        return ([(header::CONTENT_TYPE, guess_mime(&file))], bytes).into_response();
    }

    let embed_key = format!("icons/{file}");
    serve_embedded_display(&embed_key).unwrap_or_else(|| StatusCode::NOT_FOUND.into_response())
}

/// 托管内嵌 PC 管理台入口（/admin）
async fn serve_admin_index() -> Response {
    serve_embedded_admin("index.html").unwrap_or_else(|| StatusCode::NOT_FOUND.into_response())
}

/// 托管内嵌 PC 管理台静态资源（/admin/*）
async fn serve_admin_asset(Path(file): Path<String>) -> Response {
    let target = file.trim_start_matches('/');
    let resolved = if target.is_empty() {
        "index.html"
    } else {
        target
    };
    serve_embedded_admin(resolved).unwrap_or_else(|| StatusCode::NOT_FOUND.into_response())
}

/// 托管内嵌副屏前端静态资源
async fn serve_display_asset(uri: Uri) -> Response {
    let raw_path = uri.path().trim_start_matches('/');
    let target = if raw_path.is_empty() {
        "index.html"
    } else {
        raw_path
    };

    if let Some(resp) = serve_embedded_display(target) {
        return resp;
    }

    if !target.contains('.') {
        if let Some(resp) = serve_embedded_display("index.html") {
            return resp;
        }
    }

    StatusCode::NOT_FOUND.into_response()
}

fn serve_embedded_display(path: &str) -> Option<Response> {
    let asset = DisplayAssets::get(path)?;
    Some(
        (
            [(header::CONTENT_TYPE, guess_mime(path))],
            asset.data.into_owned(),
        )
            .into_response(),
    )
}

fn serve_embedded_admin(path: &str) -> Option<Response> {
    let asset = AdminAssets::get(path)?;
    Some(
        (
            [(header::CONTENT_TYPE, guess_mime(path))],
            asset.data.into_owned(),
        )
            .into_response(),
    )
}

fn sanitize_file_stem(raw: &str) -> String {
    raw.trim()
        .to_ascii_lowercase()
        .chars()
        .filter(|c| c.is_ascii_alphanumeric() || *c == '-' || *c == '_')
        .take(48)
        .collect()
}

/// 轻量内置 MIME 类型映射（减少额外依赖以压缩体积）
fn guess_mime(path: &str) -> &'static str {
    match path
        .rsplit('.')
        .next()
        .map(|s| s.to_ascii_lowercase())
        .as_deref()
    {
        Some("html") => "text/html; charset=utf-8",
        Some("js" | "mjs") => "application/javascript; charset=utf-8",
        Some("css") => "text/css; charset=utf-8",
        Some("svg") => "image/svg+xml",
        Some("png") => "image/png",
        Some("webp") => "image/webp",
        Some("ico") => "image/x-icon",
        Some("json") => "application/json; charset=utf-8",
        Some("woff2") => "font/woff2",
        Some("ttf") => "font/ttf",
        _ => "application/octet-stream",
    }
}

/// Windows 命名互斥量守卫：保证桌面副屏服务严格单实例运行
#[cfg(windows)]
struct SingletonGuard(windows::Win32::Foundation::HANDLE);

#[cfg(windows)]
impl SingletonGuard {
    fn empty() -> Self {
        Self(windows::Win32::Foundation::HANDLE::default())
    }
}

#[cfg(windows)]
impl Drop for SingletonGuard {
    fn drop(&mut self) {
        if !self.0 .0.is_null() {
            unsafe {
                let _ = windows::Win32::Foundation::CloseHandle(self.0);
            }
        }
    }
}

#[cfg(windows)]
fn acquire_singleton_mutex() -> Result<Option<SingletonGuard>, String> {
    use windows::core::w;
    use windows::Win32::Foundation::{CloseHandle, GetLastError, ERROR_ALREADY_EXISTS};
    use windows::Win32::System::Threading::CreateMutexW;

    unsafe {
        let handle = CreateMutexW(None, false, w!("Local\\DeskStatusBarSingleton"))
            .map_err(|e| format!("{e}"))?;
        if GetLastError() == ERROR_ALREADY_EXISTS {
            let _ = CloseHandle(handle);
            return Ok(None);
        }
        Ok(Some(SingletonGuard(handle)))
    }
}

#[cfg(not(windows))]
struct SingletonGuard;

#[cfg(not(windows))]
impl SingletonGuard {
    fn empty() -> Self {
        Self
    }
}

#[cfg(not(windows))]
fn acquire_singleton_mutex() -> Result<Option<SingletonGuard>, String> {
    Ok(Some(SingletonGuard))
}
