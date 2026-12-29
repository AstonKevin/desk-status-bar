// Release 发布版本静默运行于 Windows 系统托盘，不弹出控制台黑框；Debug 保留控制台日志
#![cfg_attr(not(debug_assertions), windows_subsystem = "windows")]

mod bridges;
mod collectors;
mod config;
mod pomodoro;
mod state;
#[cfg(test)]
mod tests;
mod tray;

use crate::bridges::adb_bridge::AdbBridge;
use crate::bridges::icon_extractor;
use crate::config::{load_or_init_config, resolve_data_dir, AppRule, PomodoroConfig};
use crate::state::{AppState, PomodoroConfigError};
use axum::body::Bytes;
use axum::extract::ws::{Message, WebSocket, WebSocketUpgrade};
use axum::extract::{Path, Query, Request, State};
use axum::http::{header, StatusCode, Uri};
use axum::response::{IntoResponse, Response};
use axum::routing::{get, post, put};
use axum::{Json, Router};
use rust_embed::RustEmbed;
use serde::{Deserialize, Serialize};
use std::net::SocketAddr;
use std::sync::atomic::{AtomicU64, Ordering};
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

#[derive(Debug, Deserialize)]
struct PomodoroActionRequest {
    action: String,
    #[serde(default)]
    label: Option<String>,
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

fn main() {
    let mut runtime = tokio::runtime::Builder::new_multi_thread();
    runtime.enable_all();
    #[cfg(windows)]
    runtime.on_thread_start(collectors::init_worker_com);
    runtime.build().expect("无法启动异步运行时").block_on(run());
}

async fn run() {
    let data_dir = resolve_data_dir();

    // 单实例保护：若后台托盘已在运行，再次双击 .exe 直接在浏览器打开管理台并退出
    let _singleton_guard = match acquire_singleton_mutex() {
        Ok(Some(guard)) => guard,
        Ok(None) => {
            #[cfg(windows)]
            {
                let port = std::fs::read_to_string(data_dir.join("config.json"))
                    .ok()
                    .and_then(|s| {
                        serde_json::from_str::<config::AppConfig>(s.trim_start_matches('\u{feff}'))
                            .ok()
                    })
                    .map_or(config::DEFAULT_PORT, |cfg| cfg.port);
                tray::open_admin_in_browser(port);
            }
            return;
        }
        Err(err) => {
            eprintln!("[server] 创建单实例锁失败（继续启动）: {err}");
            SingletonGuard::empty()
        }
    };

    let (cfg, config_error) = match load_or_init_config(&data_dir) {
        Ok(cfg) => (cfg, None),
        Err(err) => {
            eprintln!("[config] {err}");
            (
                config::AppConfig {
                    apps: Vec::new(),
                    ..Default::default()
                },
                Some(err),
            )
        }
    };
    let port = cfg.port;
    let auto_launch = cfg.auto_launch_app;
    let android_component = cfg.android_component.clone();

    let adb = Arc::new(AdbBridge::new(cfg.adb_path.as_deref(), port));
    let mut state = AppState::new(cfg, data_dir.clone(), adb.clone());
    state.config_error = config_error;
    state.broadcast_screen_power(collectors::session_state::is_awake());
    let shared_state = Arc::new(state);

    // 启动全部零轮询事件采集器、番茄钟后台计时器、经典蓝牙 RFCOMM 服务端与系统托盘
    pomodoro::start_scheduler(shared_state.clone());
    collectors::start_all(shared_state.clone(), tokio::runtime::Handle::current());
    bridges::bt_bridge::start(shared_state.clone(), tokio::runtime::Handle::current());

    // 启动时后台尝试建立 USB ADB 端口转发，不阻塞 HTTP/WS 服务就绪
    let startup_state = shared_state.clone();
    tokio::spawn(async move {
        let status = adb.connect_and_reverse().await;
        startup_state.connections.send_replace(());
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

    let app = app_router(shared_state);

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

fn app_router(shared_state: Arc<AppState>) -> Router {
    Router::new()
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
        .route("/api/pomodoro/action", post(pomodoro_action_handler))
        .route("/api/pomodoro/config", put(pomodoro_config_handler))
        .route("/api/icons/extract", post(extract_icon_handler))
        .route("/api/icons/upload/{filename}", post(upload_icon_handler))
        .route("/icons/{*file}", get(serve_icon_handler))
        .route("/admin", get(serve_admin_index))
        .route("/admin/", get(serve_admin_index))
        .route("/admin/{*file}", get(serve_admin_asset))
        .fallback(serve_display_asset)
        .layer(axum::middleware::from_fn(local_requests))
        .with_state(shared_state)
}

/// 只接受本机管理页、离线手机壳的副屏连接和不带浏览器来源的本地工具。
async fn local_requests(req: Request, next: axum::middleware::Next) -> Response {
    let headers = req.headers();
    let host = headers
        .get(header::HOST)
        .and_then(|v| v.to_str().ok())
        .unwrap_or("");
    let local = matches!(host.split(':').next(), Some("127.0.0.1" | "localhost"));
    if !local {
        return StatusCode::FORBIDDEN.into_response();
    }
    if let Some(origin) = headers.get(header::ORIGIN) {
        let mobile = req.uri().path() == "/ws" && origin == "http://dsb.local";
        if !mobile && origin != format!("http://{host}").as_str() {
            return StatusCode::FORBIDDEN.into_response();
        }
    }
    let mut response = next.run(req).await;
    response
        .headers_mut()
        .insert(header::X_CONTENT_TYPE_OPTIONS, "nosniff".parse().unwrap());
    response
        .headers_mut()
        .insert(header::X_FRAME_OPTIONS, "SAMEORIGIN".parse().unwrap());
    response
}

#[derive(Deserialize)]
struct WsParams {
    client: Option<String>,
}

async fn ws_handler(
    ws: WebSocketUpgrade,
    Query(params): Query<WsParams>,
    State(state): State<Arc<AppState>>,
) -> impl IntoResponse {
    ws.on_upgrade(move |socket| handle_ws_socket(socket, state, params))
}

/// WebSocket 在线计数守卫：无论提前返回、连接中断还是任务被取消，均确保归还计数并通知管理台
struct WsClientGuard<'a> {
    state: &'a AppState,
    count: &'a std::sync::atomic::AtomicUsize,
}

impl Drop for WsClientGuard<'_> {
    fn drop(&mut self) {
        self.count.fetch_sub(1, Ordering::Relaxed);
        self.state.connections.send_replace(());
    }
}

async fn handle_ws_socket(mut socket: WebSocket, state: Arc<AppState>, params: WsParams) {
    let usb = params.client.as_deref() == Some("usb");
    let admin = params.client.as_deref() == Some("admin");
    let count = if usb {
        &state.usb_clients
    } else {
        &state.ws_clients
    };
    let _client_guard = if admin {
        None
    } else {
        count.fetch_add(1, Ordering::Relaxed);
        state.connections.send_replace(());
        Some(WsClientGuard {
            state: &state,
            count,
        })
    };
    let mut changes = state.connections.subscribe();
    let mut rx = state.tx.subscribe();
    let mut keepalive = tokio::time::interval(Duration::from_secs(25));
    keepalive.set_missed_tick_behavior(tokio::time::MissedTickBehavior::Delay);
    keepalive.tick().await;
    let snapshot = || async {
        if usb {
            state.build_bt_init_payload().await
        } else {
            state.build_init_payload().await
        }
    };
    let mut frame = Message::Text(snapshot().await.into());
    loop {
        if !matches!(
            tokio::time::timeout(Duration::from_secs(8), socket.send(frame)).await,
            Ok(Ok(()))
        ) {
            break;
        }
        frame = loop {
            let data = tokio::select! {
                update = rx.recv() => match update {
                    Ok(payload) if usb && payload.starts_with(r#"{"type":"init_state""#) => snapshot().await,
                    Ok(payload) => payload,
                    Err(tokio::sync::broadcast::error::RecvError::Lagged(_)) => {
                        rx = state.tx.subscribe();
                        snapshot().await
                    }
                    Err(tokio::sync::broadcast::error::RecvError::Closed) => return,
                },
                _ = changes.changed(), if admin => r#"{"type":"connections"}"#.to_owned(),
                _ = keepalive.tick() => r#"{"type":"ping"}"#.to_owned(),
                incoming = socket.recv() => match incoming {
                    Some(Ok(Message::Ping(bytes))) => break Message::Pong(bytes),
                    Some(Ok(Message::Text(text))) if text.trim() == "sync" => snapshot().await,
                    Some(Ok(Message::Close(_))) | None | Some(Err(_)) => break Message::Close(None),
                    _ => continue,
                }
            };
            break Message::Text(data.into());
        };
        if matches!(frame, Message::Close(_)) {
            break;
        }
    }
}

/// 外部/AI Webhook 通知接口：POST /api/notify
async fn notify_handler(
    State(state): State<Arc<AppState>>,
    Json(req): Json<NotifyRequest>,
) -> impl IntoResponse {
    let unread = req.unread.unwrap_or(true);
    let trigger_island = req.trigger_island.unwrap_or(unread);

    match state
        .set_webhook_badge(&req.app_id, unread, trigger_island)
        .await
    {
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
    let pomodoro = state.pomodoro_snapshot();
    let port = state.config.read().await.port;
    let autostart = tray::is_autostart_enabled();
    Json(serde_json::json!({
        "port": port,
        "config_error": state.config_error,
        "awake": state.is_awake(),
        "ws_clients": state.ws_client_count(),
        "usb_clients": state.usb_clients.load(Ordering::Relaxed),
        "bt_ready": state.is_bt_ready(),
        "bt_clients": state.bt_client_count(),
        "autostart": autostart,
        "theme": theme,
        "adb": adb,
        "lyrics": lyrics,
        "pomodoro": pomodoro,
    }))
}

/// 手动触发重建蓝牙监听与重连 ADB 端口转发
async fn adb_reconnect_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    state.trigger_bt_reset();
    let status = state.adb.connect_and_reverse().await;
    state.connections.send_replace(());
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

async fn screen_sleep_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    set_screen(&state, false).await
}

async fn screen_wake_handler(State(state): State<Arc<AppState>>) -> impl IntoResponse {
    set_screen(&state, true).await
}

async fn set_screen(state: &AppState, awake: bool) -> (StatusCode, Json<ApiOk>) {
    let _command = state.power_commands.lock().await;
    let online = state.bt_client_count()
        + state.usb_clients.load(Ordering::Relaxed)
        + state.ws_client_count()
        > 0;
    let adb = state.adb.status().await;
    if !adb.connected && !online {
        return (
            StatusCode::BAD_REQUEST,
            Json(ApiOk {
                ok: false,
                message: "请先连接副屏".into(),
            }),
        );
    }
    if online {
        state.broadcast_screen_power(awake);
    }
    let hardware = if !adb.connected {
        false
    } else if awake {
        state.adb.wake_screen().await.is_ok()
    } else {
        state.adb.sleep_screen().await.is_ok()
    };
    if !online && hardware {
        state.broadcast_screen_power(awake);
    }
    let message = match (hardware, awake) {
        (true, true) => "已发送亮屏指令",
        (true, false) => "已发送熄屏指令",
        (false, true) => "已恢复画面。若手机已息屏，请手动点亮",
        (false, false) => "已暂停副屏动画并显示黑屏",
    };
    if !online && !hardware {
        return (
            StatusCode::BAD_REQUEST,
            Json(ApiOk {
                ok: false,
                message: "USB 指令失败，请重新连接设备".into(),
            }),
        );
    }
    (
        StatusCode::OK,
        Json(ApiOk {
            ok: true,
            message: message.into(),
        }),
    )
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

/// 番茄钟运行态控制接口：POST /api/pomodoro/action
async fn pomodoro_action_handler(
    State(state): State<Arc<AppState>>,
    Json(req): Json<PomodoroActionRequest>,
) -> impl IntoResponse {
    match state
        .pomodoro_action(&req.action, req.label.as_deref())
        .await
    {
        Ok(pomodoro) => (
            StatusCode::OK,
            Json(serde_json::json!({
                "ok": true,
                "pomodoro": pomodoro,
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

/// 番茄钟配置更新接口：PUT /api/pomodoro/config
async fn pomodoro_config_handler(
    State(state): State<Arc<AppState>>,
    Json(cfg): Json<PomodoroConfig>,
) -> impl IntoResponse {
    match state.update_pomodoro_config(cfg).await {
        Ok(pomodoro) => (
            StatusCode::OK,
            Json(serde_json::json!({
                "ok": true,
                "pomodoro": pomodoro,
            })),
        ),
        Err(PomodoroConfigError::Invalid(err)) => (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({
                "ok": false,
                "message": err,
            })),
        ),
        Err(PomodoroConfigError::ReadOnly(err)) => (
            StatusCode::CONFLICT,
            Json(serde_json::json!({
                "ok": false,
                "message": err,
            })),
        ),
        Err(PomodoroConfigError::SaveFailed(err)) => (
            StatusCode::INTERNAL_SERVER_ERROR,
            Json(serde_json::json!({
                "ok": false,
                "message": err,
            })),
        ),
    }
}

/// 每次编辑使用独立文件名，取消编辑时旧规则仍引用原来的图标。
fn new_icon_name(stem: &str, ext: &str) -> String {
    static SEQ: AtomicU64 = AtomicU64::new(0);
    let now = std::time::SystemTime::now()
        .duration_since(std::time::UNIX_EPOCH)
        .unwrap_or_default();
    format!(
        "{stem}-{:x}-{:x}.{ext}",
        now.as_millis(),
        SEQ.fetch_add(1, Ordering::Relaxed)
    )
}

fn is_icon_file(file: &str) -> bool {
    !file.is_empty()
        && !file.contains("..")
        && !file.contains(['/', '\\', ':'])
        && matches!(guess_mime(file), "image/png" | "image/svg+xml")
}

fn valid_icon_bytes(ext: &str, body: &[u8]) -> bool {
    match ext {
        "png" => png::Decoder::new(body).read_info().is_ok_and(|mut reader| {
            let (w, h) = reader.info().size();
            if w > 4096 || h > 4096 || reader.output_buffer_size() > 16 * 1024 * 1024 {
                return false;
            }
            let mut pixels = vec![0; reader.output_buffer_size()];
            reader.next_frame(&mut pixels).is_ok()
        }),
        "svg" => std::str::from_utf8(body).is_ok_and(|s| {
            let lower = s.to_ascii_lowercase();
            lower.contains("<svg")
                && !["<script", "<foreignobject", "<!entity"]
                    .iter()
                    .any(|tag| lower.contains(tag))
        }),
        _ => false,
    }
}

/// 从指定 .exe 路径自动提取原生图标。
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

    let path = std::path::Path::new(&req.exe_path);
    if !path.is_absolute()
        || req.exe_path.starts_with(['\\', '/'])
        || !path
            .extension()
            .is_some_and(|ext| ext.eq_ignore_ascii_case("exe"))
    {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": "请选择本机的 .exe 文件" })),
        );
    }
    let filename = new_icon_name(&safe_id, "png");
    let out_path = state.data_dir.join("icons").join(&filename);
    let exe_path = req.exe_path;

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

    let check_ext = ext.clone();
    let check_body = body.clone();
    if !tokio::task::spawn_blocking(move || valid_icon_bytes(&check_ext, &check_body))
        .await
        .unwrap_or(false)
    {
        return (
            StatusCode::BAD_REQUEST,
            Json(serde_json::json!({ "ok": false, "message": "请使用有效的 PNG 或静态 SVG 图标" })),
        );
    }
    let safe_name = new_icon_name(&stem, &ext);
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
    if !is_icon_file(&file) {
        return StatusCode::BAD_REQUEST.into_response();
    }

    let disk_path = state.data_dir.join("icons").join(&file);
    if let Ok(bytes) = tokio::fs::read(&disk_path).await {
        return (
            [
                (header::CONTENT_TYPE, guess_mime(&file)),
                (
                    header::CONTENT_SECURITY_POLICY,
                    "sandbox; default-src 'none'; style-src 'unsafe-inline'",
                ),
            ],
            bytes,
        )
            .into_response();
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
