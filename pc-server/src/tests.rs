use super::*;
use crate::config::{save_config, AppConfig};
use crate::state::LyricState;
use std::fs;
use std::path::PathBuf;
use std::sync::atomic::{AtomicUsize, Ordering};

struct TestDir(PathBuf);

impl TestDir {
    fn new() -> Self {
        static COUNT: AtomicUsize = AtomicUsize::new(0);
        let path = std::env::temp_dir().join(format!(
            "dsb-test-{}-{}",
            std::process::id(),
            COUNT.fetch_add(1, Ordering::Relaxed)
        ));
        fs::create_dir(&path).unwrap();
        Self(path)
    }

    fn state(&self) -> Arc<AppState> {
        let cfg = load_or_init_config(&self.0).unwrap();
        let adb = Arc::new(AdbBridge::new(None, cfg.port));
        Arc::new(AppState::new(cfg, self.0.clone(), adb))
    }
}

impl Drop for TestDir {
    fn drop(&mut self) {
        let _ = fs::remove_dir_all(&self.0);
    }
}

#[test]
fn invalid_config_is_never_overwritten() {
    let d = TestDir::new();
    let path = d.0.join("config.json");
    for bad in [r#"{"apps":[{"id":"custom"}]}"#, "{"] {
        fs::write(&path, bad).unwrap();
        assert!(load_or_init_config(&d.0).is_err());
        assert!(save_config(&d.0, &AppConfig::default()).is_err());
        assert_eq!(fs::read_to_string(&path).unwrap(), bad);
    }
}

#[tokio::test]
async fn failed_commit_keeps_all_views_unchanged() {
    let d = TestDir::new();
    let s = d.state();
    s.set_app_badge("qq", true, false).await.unwrap();
    let before = s.build_init_payload().await;
    let mut events = s.tx.subscribe();
    fs::create_dir(d.0.join("config.json.tmp")).unwrap();
    assert!(s.set_theme("changan").await.is_err());
    let mut rule = s.config.read().await.apps[0].clone();
    rule.name = "改名".into();
    assert!(s.update_app("wechat", rule.clone()).await.is_err());
    rule.id = "extra".into();
    assert!(s.add_app(rule).await.is_err());
    assert!(s.delete_app("qq").await.is_err());
    assert_eq!(before, s.build_init_payload().await);
    assert!(events.try_recv().is_err());
    assert_eq!(load_or_init_config(&d.0).unwrap().theme, "island");
}

#[tokio::test(flavor = "multi_thread", worker_threads = 4)]
async fn simultaneous_commits_match_disk_backup_and_broadcast() {
    let d = TestDir::new();
    let s = d.state();
    for _ in 0..12 {
        let mut jobs = Vec::new();
        let mut events = s.tx.subscribe();
        for id in ["lange", "whale", "changan", "deco", "lunar", "mesa"] {
            let st = s.clone();
            jobs.push(tokio::spawn(async move { st.set_theme(id).await }));
        }
        for job in jobs {
            job.await.unwrap().unwrap();
        }
        let mut themes = vec![];
        while let Ok(payload) = events.try_recv() {
            let data: serde_json::Value = serde_json::from_str(&payload).unwrap();
            themes.push(data["theme"].as_str().unwrap().to_string());
        }
        let last = themes.last().unwrap();
        assert_eq!(*last, s.current_theme().await);
        assert_eq!(*last, d.state().current_theme().await);
        let backup: AppConfig =
            serde_json::from_slice(&fs::read(d.0.join("config.json.bak")).unwrap()).unwrap();
        assert_eq!(backup.theme, themes[themes.len() - 2]);
    }
}

#[tokio::test]
async fn disabled_webhook_cannot_set_or_clear_local_alerts() {
    let d = TestDir::new();
    let s = d.state();
    let mut rule = s.config.read().await.apps[0].clone();
    rule.channels.webhook = false;
    s.update_app("wechat", rule).await.unwrap();
    for unread in [true, false] {
        let result = notify_handler(
            State(s.clone()),
            Json(NotifyRequest {
                app_id: "wechat".into(),
                unread: Some(unread),
                trigger_island: None,
            }),
        )
        .await
        .into_response();
        assert!(result.status().is_client_error());
        assert_eq!(s.unread_rules().await.is_empty(), unread);
        s.set_app_badge("wechat", true, false).await.unwrap();
    }
}

#[tokio::test]
async fn snapshots_recover_power_state_and_repeated_lines() {
    let d = TestDir::new();
    let s = d.state();
    for awake in [false, true] {
        s.broadcast_screen_power(awake);
        for json in [
            s.build_init_payload().await,
            s.build_bt_init_payload().await,
        ] {
            assert_eq!(
                serde_json::from_str::<serde_json::Value>(&json).unwrap()["awake"],
                awake
            );
        }
    }
    let mut line = LyricState {
        playing: true,
        line: "同一句".into(),
        line_start_ms: 1000,
        ..Default::default()
    };
    s.update_lyrics(line.clone()).await;
    let mut events = s.tx.subscribe();
    line.track_duration_ms = 240000;
    s.update_lyrics(line.clone()).await;
    assert!(events.try_recv().is_ok());
    line.line_start_ms = 3300;
    s.update_lyrics(line.clone()).await;
    assert!(events.try_recv().is_ok());
    s.update_lyrics(line).await;
    assert!(events.try_recv().is_err());
}

#[tokio::test]
async fn empty_browser_titles_do_not_match_unrelated_tabs() {
    let d = TestDir::new();
    let s = d.state();
    let mut rule = s.config.read().await.apps[3].clone();
    rule.title_keywords.clear();
    assert!(!collectors::window_monitor::matches_window_rule(
        &rule,
        "chrome.exe",
        "天气预报"
    ));
    assert!(s.update_app("gemini", rule).await.is_err());
}

#[test]
fn icon_names_are_isolated_and_files_are_checked() {
    assert_ne!(new_icon_name("qq", "png"), new_icon_name("qq", "png"));
    assert!(is_icon_file("my-icon.svg"));
    for bad in [
        "",
        "demo.txt",
        "D:pic.png",
        "../config.json",
        "dir/test.svg",
    ] {
        assert!(!is_icon_file(bad));
    }
    assert!(valid_icon_bytes("svg", b"<svg/>"));
    assert!(!valid_icon_bytes("svg", b"<svg><script/></svg>"));
    assert!(!valid_icon_bytes("png", b"wrong"));
}

#[tokio::test]
async fn repeated_theme_and_failed_write_preserve_backup() {
    let d = TestDir::new();
    let s = d.state();
    // 首次切换到 changan，.bak 保留初始的 island
    s.set_theme("changan").await.unwrap();
    let bak_before = fs::read_to_string(d.0.join("config.json.bak")).unwrap();
    assert_eq!(
        serde_json::from_str::<AppConfig>(&bak_before)
            .unwrap()
            .theme,
        "island"
    );

    // 重复设置当前主题应广播轻量的 theme_update，且不覆写 .bak
    let mut events = s.tx.subscribe();
    s.set_theme("changan").await.unwrap();
    let msg: serde_json::Value = serde_json::from_str(&events.try_recv().unwrap()).unwrap();
    assert_eq!(msg["type"], "theme_update");
    assert_eq!(msg["theme"], "changan");
    assert_eq!(
        fs::read_to_string(d.0.join("config.json.bak")).unwrap(),
        bak_before
    );

    // 临时配置写入失败时，已有 .bak 也必须保持原样
    fs::create_dir(d.0.join("config.json.tmp")).unwrap();
    assert!(s.set_theme("lunar").await.is_err());
    assert_eq!(
        fs::read_to_string(d.0.join("config.json.bak")).unwrap(),
        bak_before
    );
}

#[test]
fn ws_client_guard_always_releases_count() {
    let d = TestDir::new();
    let s = d.state();
    let changes = s.connections.subscribe();
    {
        s.usb_clients.fetch_add(1, Ordering::Relaxed);
        let _guard = WsClientGuard {
            state: &s,
            count: &s.usb_clients,
        };
        assert_eq!(s.usb_clients.load(Ordering::Relaxed), 1);
    }
    assert_eq!(s.usb_clients.load(Ordering::Relaxed), 0);
    assert!(changes.has_changed().unwrap());
}

#[tokio::test]
#[ignore = "需安装 Node.js 22 以上版本"]
async fn local_protocol() {
    let d = TestDir::new();
    let state = d.state();
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let service = tokio::spawn(async move {
        axum::serve(listener, app_router(state)).await.unwrap();
    });
    let result = tokio::process::Command::new("node")
        .arg("../web-display/tests/protocol.mjs")
        .arg(format!("http://{addr}"))
        .kill_on_drop(true)
        .status()
        .await;
    service.abort();
    assert!(result.unwrap().success());
}
