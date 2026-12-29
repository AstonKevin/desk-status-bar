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
    assert!(s
        .update_pomodoro_config(PomodoroConfig {
            focus_minutes: 50,
            ..Default::default()
        })
        .await
        .is_err());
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
    let payload: serde_json::Value = serde_json::from_str(&events.try_recv().unwrap()).unwrap();
    // 校验 flatten 后 JSON 字段仍保持扁平结构，兼容副屏既有协议
    assert_eq!(payload["type"], "lyric_update");
    assert_eq!(payload["line"], "同一句");
    assert_eq!(payload["line_start_ms"], 1000);
    assert_eq!(payload["track_duration_ms"], 240000);
    assert!(payload.get("lyric").is_none());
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

#[test]
fn legacy_config_without_pomodoro_uses_defaults() {
    let d = TestDir::new();
    let legacy_json = r#"{
        "port": 8765,
        "theme": "island",
        "apps": []
    }"#;
    fs::write(d.0.join("config.json"), legacy_json).unwrap();
    let loaded = load_or_init_config(&d.0).unwrap();
    assert_eq!(loaded.pomodoro, PomodoroConfig::default());
    assert_eq!(loaded.pomodoro.focus_minutes, 25);
    assert_eq!(loaded.pomodoro.short_break_minutes, 5);
    assert_eq!(loaded.pomodoro.long_break_minutes, 15);
    assert_eq!(loaded.pomodoro.cycles_before_long_break, 4);
}

#[test]
fn pomodoro_config_validation_boundaries() {
    let valid_min = PomodoroConfig {
        focus_minutes: 1,
        short_break_minutes: 1,
        long_break_minutes: 1,
        cycles_before_long_break: 1,
    };
    assert!(valid_min.validate().is_ok());

    let valid_max = PomodoroConfig {
        focus_minutes: 180,
        short_break_minutes: 60,
        long_break_minutes: 90,
        cycles_before_long_break: 12,
    };
    assert!(valid_max.validate().is_ok());

    for invalid in [
        PomodoroConfig {
            focus_minutes: 0,
            ..Default::default()
        },
        PomodoroConfig {
            focus_minutes: 181,
            ..Default::default()
        },
        PomodoroConfig {
            short_break_minutes: 0,
            ..Default::default()
        },
        PomodoroConfig {
            short_break_minutes: 61,
            ..Default::default()
        },
        PomodoroConfig {
            long_break_minutes: 0,
            ..Default::default()
        },
        PomodoroConfig {
            long_break_minutes: 91,
            ..Default::default()
        },
        PomodoroConfig {
            cycles_before_long_break: 0,
            ..Default::default()
        },
        PomodoroConfig {
            cycles_before_long_break: 13,
            ..Default::default()
        },
    ] {
        assert!(invalid.validate().is_err());
    }
}

#[test]
fn pomodoro_state_machine_cycles_pause_resume_and_reset() {
    use crate::pomodoro::{PomodoroCore, PomodoroPhase, PomodoroStats, PomodoroStatus};
    use std::time::Instant;

    let cfg = PomodoroConfig {
        focus_minutes: 25,
        short_break_minutes: 5,
        long_break_minutes: 15,
        cycles_before_long_break: 2,
    };
    let day = "2026-12-23";
    let t0 = Instant::now();
    let mut core = PomodoroCore::new(cfg, PomodoroStats::empty(day));

    // 初始 idle 快照核验
    let init = core.snapshot_at(t0, day);
    assert!(!init.active);
    assert_eq!(init.status, PomodoroStatus::Idle);
    assert_eq!(init.phase, PomodoroPhase::Focus);
    assert_eq!(init.next_phase, PomodoroPhase::ShortBreak);
    assert_eq!(init.cycle, 1);
    assert_eq!(init.total_cycles, 2);
    assert_eq!(init.remaining_ms, 0);
    assert_eq!(init.total_ms, 25 * 60_000);
    assert_eq!(init.alert_seq, 0);

    // 启动第 1 轮专注并验证 40 个 Unicode 字符截断与去空白
    let long_title = format!("  {}  ", "专注写代码测试标题".repeat(8));
    let started = core
        .apply_action("start", Some(&long_title), t0, day)
        .unwrap();
    assert!(started.should_broadcast);
    assert!(started.state.active);
    assert_eq!(started.state.status, PomodoroStatus::Running);
    assert_eq!(started.state.phase, PomodoroPhase::Focus);
    assert_eq!(started.state.next_phase, PomodoroPhase::ShortBreak);
    assert_eq!(started.state.label.chars().count(), 40);
    assert_eq!(started.state.remaining_ms, 25 * 60_000);

    // 运行 10 秒后暂停，检查毫秒扣减并冻结剩余时间
    let t1 = t0 + Duration::from_secs(10);
    let paused = core.apply_action("pause", None, t1, day).unwrap();
    assert_eq!(paused.state.status, PomodoroStatus::Paused);
    assert_eq!(paused.state.remaining_ms, 25 * 60_000 - 10_000);

    // 暂停 30 秒后剩余时间必须保持冻结
    let t2 = t1 + Duration::from_secs(30);
    assert_eq!(core.snapshot_at(t2, day).remaining_ms, 25 * 60_000 - 10_000);

    // paused 时调用 start 等价于 resume，且支持顺带更新标题
    let resumed = core
        .apply_action("start", Some("深度写作"), t2, day)
        .unwrap();
    assert_eq!(resumed.state.status, PomodoroStatus::Running);
    assert_eq!(resumed.state.label, "深度写作");
    assert_eq!(resumed.state.remaining_ms, 25 * 60_000 - 10_000);

    // 推进到第 1 轮专注自然归零
    let t3 = t2 + Duration::from_millis(25 * 60_000 - 10_000);
    let done1 = core.complete_if_due(t3, day).unwrap();
    assert_eq!(done1.state.status, PomodoroStatus::Waiting);
    assert_eq!(done1.state.phase, PomodoroPhase::Focus);
    assert_eq!(done1.state.next_phase, PomodoroPhase::ShortBreak);
    assert_eq!(done1.state.remaining_ms, 0);
    assert_eq!(done1.state.alert_seq, 1);
    assert_eq!(done1.state.today_completed, 1);
    assert_eq!(done1.state.today_focus_minutes, 25);
    assert_eq!(done1.alert_title, "番茄专注完成");
    assert!(done1.stats_to_persist.is_some());

    // 进入短休息（轮次保持 1/2）
    let sb = core.apply_action("next", None, t3, day).unwrap();
    assert_eq!(sb.state.status, PomodoroStatus::Running);
    assert_eq!(sb.state.phase, PomodoroPhase::ShortBreak);
    assert_eq!(sb.state.next_phase, PomodoroPhase::Focus);
    assert_eq!(sb.state.cycle, 1);
    assert_eq!(sb.state.total_ms, 5 * 60_000);

    // 短休息自然归零（不计入专注统计，但 alert_seq +1）
    let t4 = t3 + Duration::from_secs(5 * 60);
    let done_sb = core.complete_if_due(t4, day).unwrap();
    assert_eq!(done_sb.state.status, PomodoroStatus::Waiting);
    assert_eq!(done_sb.state.alert_seq, 2);
    assert_eq!(done_sb.state.today_completed, 1);
    assert_eq!(done_sb.state.today_focus_minutes, 25);
    assert_eq!(done_sb.alert_title, "休息时间结束");
    assert!(done_sb.stats_to_persist.is_none());

    // waiting 时调用 start 等价于 next -> 进入第 2/2 轮专注，next_phase 变为 long_break
    let focus2 = core.apply_action("start", None, t4, day).unwrap();
    assert_eq!(focus2.state.phase, PomodoroPhase::Focus);
    assert_eq!(focus2.state.cycle, 2);
    assert_eq!(focus2.state.next_phase, PomodoroPhase::LongBreak);

    // 第 2 轮专注自然完成
    let t5 = t4 + Duration::from_secs(25 * 60);
    let done2 = core.complete_if_due(t5, day).unwrap();
    assert_eq!(done2.state.alert_seq, 3);
    assert_eq!(done2.state.today_completed, 2);
    assert_eq!(done2.state.today_focus_minutes, 50);
    assert_eq!(done2.state.next_phase, PomodoroPhase::LongBreak);

    // 进入长休息（轮次保持 2/2）
    let lb = core.apply_action("next", None, t5, day).unwrap();
    assert_eq!(lb.state.phase, PomodoroPhase::LongBreak);
    assert_eq!(lb.state.cycle, 2);
    assert_eq!(lb.state.total_ms, 15 * 60_000);

    // 长休息自然完成后进入新一轮专注，cycle 归 1
    let t6 = t5 + Duration::from_secs(15 * 60);
    let _ = core.complete_if_due(t6, day).unwrap();
    let focus3 = core.apply_action("next", None, t6, day).unwrap();
    assert_eq!(focus3.state.phase, PomodoroPhase::Focus);
    assert_eq!(focus3.state.cycle, 1);
    assert_eq!(focus3.state.next_phase, PomodoroPhase::ShortBreak);

    // reset 恢复 idle，清空 label，但保留今日统计与 alert_seq
    let reset = core.apply_action("reset", None, t6, day).unwrap();
    assert!(!reset.state.active);
    assert_eq!(reset.state.status, PomodoroStatus::Idle);
    assert_eq!(reset.state.remaining_ms, 0);
    assert_eq!(reset.state.label, "");
    assert_eq!(reset.state.today_completed, 2);
    assert_eq!(reset.state.today_focus_minutes, 50);
    assert_eq!(reset.state.alert_seq, 4);
}

#[test]
fn pomodoro_skip_and_reset_never_increment_stats_or_alert_seq() {
    use crate::pomodoro::{PomodoroCore, PomodoroPhase, PomodoroStats, PomodoroStatus};
    use std::time::Instant;

    let day = "2026-12-23";
    let t0 = Instant::now();
    let mut core = PomodoroCore::new(PomodoroConfig::default(), PomodoroStats::empty(day));

    // idle 下 skip 无操作
    let idle_skip = core.apply_action("skip", None, t0, day).unwrap();
    assert!(!idle_skip.should_broadcast);
    assert_eq!(idle_skip.state.status, PomodoroStatus::Idle);

    // 启动专注后直接 skip -> 进入短休息，不计统计、alert_seq 不变
    core.apply_action("start", Some("测试跳过"), t0, day)
        .unwrap();
    let skipped = core.apply_action("skip", None, t0, day).unwrap();
    assert!(skipped.should_broadcast);
    assert_eq!(skipped.state.status, PomodoroStatus::Running);
    assert_eq!(skipped.state.phase, PomodoroPhase::ShortBreak);
    assert_eq!(skipped.state.cycle, 1);
    assert_eq!(skipped.state.today_completed, 0);
    assert_eq!(skipped.state.today_focus_minutes, 0);
    assert_eq!(skipped.state.alert_seq, 0);

    // 跳过短休息 -> 进入第 2 轮专注
    let skipped2 = core.apply_action("skip", None, t0, day).unwrap();
    assert_eq!(skipped2.state.phase, PomodoroPhase::Focus);
    assert_eq!(skipped2.state.cycle, 2);
    assert_eq!(skipped2.state.today_completed, 0);
    assert_eq!(skipped2.state.alert_seq, 0);

    // reset 也不计入统计
    let reset = core.apply_action("reset", None, t0, day).unwrap();
    assert_eq!(reset.state.status, PomodoroStatus::Idle);
    assert_eq!(reset.state.today_completed, 0);
    assert_eq!(reset.state.alert_seq, 0);
}

#[test]
fn pomodoro_stats_rollover_across_days_and_atomic_persistence() {
    use crate::pomodoro::{load_stats_for_date, save_stats, PomodoroCore, PomodoroStats};
    use std::time::Instant;

    let d = TestDir::new();
    let day1 = "2026-12-23";
    let day2 = "2026-12-24";

    let stats_day1 = PomodoroStats {
        date: day1.to_string(),
        completed_pomodoros: 3,
        total_focus_seconds: 4500,
    };
    save_stats(&d.0, &stats_day1).unwrap();
    assert!(d.0.join("pomodoro_stats.json").exists());
    assert!(!d.0.join("pomodoro_stats.json.tmp").exists());
    assert!(!d.0.join("config.json.bak").exists());

    // 当日加载保留统计，跨日加载自动归零
    assert_eq!(load_stats_for_date(&d.0, day1), stats_day1);
    let rolled = load_stats_for_date(&d.0, day2);
    assert_eq!(rolled.date, day2);
    assert_eq!(rolled.completed_pomodoros, 0);
    assert_eq!(rolled.total_focus_seconds, 0);

    // 运行态跨日读取快照自动归零，随后完成一轮专注按新自然日重新累计
    let t0 = Instant::now();
    let mut core = PomodoroCore::new(PomodoroConfig::default(), stats_day1);
    assert_eq!(core.snapshot_at(t0, day1).today_completed, 3);
    assert_eq!(core.snapshot_at(t0, day1).today_focus_minutes, 75);

    core.apply_action("start", None, t0, day1).unwrap();
    let mid_snap = core.snapshot_at(t0 + Duration::from_secs(5), day2);
    assert_eq!(mid_snap.today_completed, 0);
    assert_eq!(mid_snap.today_focus_minutes, 0);

    let done = core
        .complete_if_due(t0 + Duration::from_secs(25 * 60), day2)
        .unwrap();
    assert_eq!(done.state.today_completed, 1);
    assert_eq!(done.state.today_focus_minutes, 25);
    let persisted = done.stats_to_persist.unwrap();
    save_stats(&d.0, &persisted).unwrap();
    assert_eq!(load_stats_for_date(&d.0, day2).completed_pomodoros, 1);
    assert_eq!(load_stats_for_date(&d.0, day2).total_focus_seconds, 1500);
}

#[test]
fn pomodoro_running_config_update_applies_on_next_phase() {
    use crate::pomodoro::{PomodoroCore, PomodoroPhase, PomodoroStats, PomodoroStatus};
    use std::time::Instant;

    let day = "2026-12-23";
    let t0 = Instant::now();
    let mut core = PomodoroCore::new(PomodoroConfig::default(), PomodoroStats::empty(day));

    // idle 时更新配置立即刷新 total_ms 与 total_cycles
    let idle_cfg = PomodoroConfig {
        focus_minutes: 30,
        short_break_minutes: 6,
        long_break_minutes: 20,
        cycles_before_long_break: 3,
    };
    let snap = core.update_config(idle_cfg, t0, day);
    assert_eq!(snap.total_ms, 30 * 60_000);
    assert_eq!(snap.total_cycles, 3);

    // 启动运行后 10 秒，修改配置绝不打断当前倒计时剩余时间
    core.apply_action("start", None, t0, day).unwrap();
    let t1 = t0 + Duration::from_secs(10);
    let updated_cfg = PomodoroConfig {
        focus_minutes: 45,
        short_break_minutes: 8,
        long_break_minutes: 25,
        cycles_before_long_break: 2,
    };
    let mid = core.update_config(updated_cfg.clone(), t1, day);
    assert_eq!(mid.status, PomodoroStatus::Running);
    assert_eq!(mid.total_ms, 30 * 60_000);
    assert_eq!(mid.remaining_ms, 30 * 60_000 - 10_000);
    assert_eq!(mid.total_cycles, 3);
    assert_eq!(mid.config, updated_cfg);

    // 进入下一阶段（短休息）时新配置生效
    let next_sb = core.apply_action("skip", None, t1, day).unwrap();
    assert_eq!(next_sb.state.phase, PomodoroPhase::ShortBreak);
    assert_eq!(next_sb.state.total_ms, 8 * 60_000);
    assert_eq!(next_sb.state.total_cycles, 2);

    // 再进入专注阶段时，新专注时长与轮数生效
    let next_focus = core.apply_action("skip", None, t1, day).unwrap();
    assert_eq!(next_focus.state.phase, PomodoroPhase::Focus);
    assert_eq!(next_focus.state.total_ms, 45 * 60_000);
    assert_eq!(next_focus.state.cycle, 2);
    assert_eq!(next_focus.state.total_cycles, 2);
    assert_eq!(next_focus.state.next_phase, PomodoroPhase::LongBreak);
}

#[tokio::test]
async fn pomodoro_scheduler_runs_while_locked_and_persists_across_restart() {
    let d = TestDir::new();
    let s = d.state();
    pomodoro::start_scheduler(s.clone());

    // 模拟电脑锁屏状态（awake = false），后台倒计时必须照常运行不暂停
    s.broadcast_screen_power(false);
    let mut events = s.tx.subscribe();

    s.pomodoro_action("start", Some("锁屏专注")).await.unwrap();
    let first_msg: serde_json::Value = serde_json::from_str(&events.recv().await.unwrap()).unwrap();
    assert_eq!(first_msg["type"], "pomodoro_update");
    assert_eq!(first_msg["pomodoro"]["status"], "running");

    // 缩短当前阶段时长至 45ms 以验证真实 tokio::time::sleep_until 到期链路
    s.pomodoro.with_core_for_test(|core| {
        core.force_phase_duration_for_test(45, std::time::Instant::now());
    });

    // 等待后台零轮询定时器触发自然到期并广播 PomodoroUpdate
    let completed_msg: serde_json::Value = tokio::time::timeout(Duration::from_secs(2), async {
        loop {
            let raw = events.recv().await.unwrap();
            let val: serde_json::Value = serde_json::from_str(&raw).unwrap();
            if val["type"] == "pomodoro_update" && val["pomodoro"]["status"] == "waiting" {
                break val;
            }
        }
    })
    .await
    .expect("锁屏状态下番茄钟未按时自然到期");

    assert!(!s.is_awake());
    assert_eq!(completed_msg["pomodoro"]["status"], "waiting");
    assert_eq!(completed_msg["pomodoro"]["alert_seq"], 1);
    assert_eq!(completed_msg["pomodoro"]["remaining_ms"], 0);
    assert_eq!(completed_msg["pomodoro"]["today_completed"], 1);

    // 等待落盘完成并检查独立文件已写入，且不污染 config.json
    tokio::time::sleep(Duration::from_millis(40)).await;
    assert!(d.0.join("pomodoro_stats.json").exists());

    // 模拟电脑解锁后获取完整快照，验证未读 alert_seq 与 waiting 状态保留
    s.broadcast_screen_power(true);
    let init_json: serde_json::Value = serde_json::from_str(&s.build_init_payload().await).unwrap();
    assert_eq!(init_json["awake"], true);
    assert_eq!(init_json["pomodoro"]["status"], "waiting");
    assert_eq!(init_json["pomodoro"]["alert_seq"], 1);

    // 模拟服务重启：运行态恢复 idle，但保留自定义配置与当日统计
    s.update_pomodoro_config(PomodoroConfig {
        focus_minutes: 35,
        short_break_minutes: 7,
        long_break_minutes: 18,
        cycles_before_long_break: 3,
    })
    .await
    .unwrap();
    s.shutdown.notify_one();

    let restarted = d.state();
    let snap = restarted.pomodoro_snapshot();
    assert!(!snap.active);
    assert_eq!(snap.status, crate::pomodoro::PomodoroStatus::Idle);
    assert_eq!(snap.total_ms, 35 * 60_000);
    assert_eq!(snap.total_cycles, 3);
    assert_eq!(snap.today_completed, 1);
    assert_eq!(snap.config.focus_minutes, 35);
}

#[tokio::test]
async fn pomodoro_api_routes_readonly_409_and_unread_preservation() {
    let d = TestDir::new();
    let s = d.state();

    // 先点亮微信未读，验证修改番茄钟配置绝不破坏既有通知状态
    s.set_app_badge("wechat", true, false).await.unwrap();

    // 1. status 接口包含完整 pomodoro 契约字段
    let status_resp = system_status_handler(State(s.clone()))
        .await
        .into_response();
    assert_eq!(status_resp.status(), StatusCode::OK);
    let status_body = axum::body::to_bytes(status_resp.into_body(), usize::MAX)
        .await
        .unwrap();
    let status_json: serde_json::Value = serde_json::from_slice(&status_body).unwrap();
    let pomo = &status_json["pomodoro"];
    assert_eq!(pomo["active"], false);
    assert_eq!(pomo["status"], "idle");
    assert_eq!(pomo["phase"], "focus");
    assert_eq!(pomo["next_phase"], "short_break");
    assert_eq!(pomo["cycle"], 1);
    assert_eq!(pomo["total_cycles"], 4);
    assert_eq!(pomo["remaining_ms"], 0);
    assert_eq!(pomo["total_ms"], 1_500_000);
    assert_eq!(pomo["label"], "");
    assert_eq!(pomo["alert_seq"], 0);
    assert_eq!(pomo["today_completed"], 0);
    assert_eq!(pomo["today_focus_minutes"], 0);
    assert_eq!(pomo["config"]["focus_minutes"], 25);

    // 2. action 接口：合法动作 200，非法动作 400
    let ok_resp = pomodoro_action_handler(
        State(s.clone()),
        Json(PomodoroActionRequest {
            action: "start".into(),
            label: Some("联调接口".into()),
        }),
    )
    .await
    .into_response();
    assert_eq!(ok_resp.status(), StatusCode::OK);
    let ok_bytes = axum::body::to_bytes(ok_resp.into_body(), usize::MAX)
        .await
        .unwrap();
    let ok_json: serde_json::Value = serde_json::from_slice(&ok_bytes).unwrap();
    assert_eq!(ok_json["ok"], true);
    assert_eq!(ok_json["pomodoro"]["status"], "running");
    assert_eq!(ok_json["pomodoro"]["label"], "联调接口");

    let bad_action = pomodoro_action_handler(
        State(s.clone()),
        Json(PomodoroActionRequest {
            action: "unknown_cmd".into(),
            label: None,
        }),
    )
    .await
    .into_response();
    assert_eq!(bad_action.status(), StatusCode::BAD_REQUEST);

    // 3. config 接口：越界参数 400，合法参数 200 且保留微信未读状态
    let bad_cfg = pomodoro_config_handler(
        State(s.clone()),
        Json(PomodoroConfig {
            focus_minutes: 0,
            ..Default::default()
        }),
    )
    .await
    .into_response();
    assert_eq!(bad_cfg.status(), StatusCode::BAD_REQUEST);

    let mut events = s.tx.subscribe();
    let good_cfg = pomodoro_config_handler(
        State(s.clone()),
        Json(PomodoroConfig {
            focus_minutes: 40,
            short_break_minutes: 10,
            long_break_minutes: 20,
            cycles_before_long_break: 3,
        }),
    )
    .await
    .into_response();
    assert_eq!(good_cfg.status(), StatusCode::OK);
    let ev: serde_json::Value = serde_json::from_str(&events.try_recv().unwrap()).unwrap();
    assert_eq!(ev["type"], "pomodoro_update");
    assert_eq!(ev["pomodoro"]["config"]["focus_minutes"], 40);
    // 微信未读必须完好无损
    let unread = s.unread_rules().await;
    assert_eq!(unread.len(), 1);
    assert_eq!(unread[0].id, "wechat");

    // 4. config_error 只读态返回 409 Conflict
    let mut ro = AppState::new(
        AppConfig::default(),
        d.0.clone(),
        Arc::new(AdbBridge::new(None, config::DEFAULT_PORT)),
    );
    ro.config_error = Some("配置格式损坏".into());
    let ro_state = Arc::new(ro);
    let ro_resp = pomodoro_config_handler(State(ro_state), Json(PomodoroConfig::default()))
        .await
        .into_response();
    assert_eq!(ro_resp.status(), StatusCode::CONFLICT);
}

#[test]
fn tray_dynamic_menu_and_soft_chime_wav_are_valid() {
    use crate::pomodoro::{PomodoroCore, PomodoroStats};
    use std::time::Instant;

    let day = "2026-12-23";
    let t0 = Instant::now();
    let mut core = PomodoroCore::new(
        PomodoroConfig {
            cycles_before_long_break: 2,
            ..Default::default()
        },
        PomodoroStats::empty(day),
    );

    // idle 菜单
    let m_idle = tray::build_pomodoro_menu_items(&core.snapshot_at(t0, day));
    assert_eq!(m_idle.len(), 1);
    assert_eq!(m_idle[0].cmd_id, tray::CMD_POMO_START);
    assert_eq!(m_idle[0].label, "开始番茄专注");

    // running 菜单
    let running = core.apply_action("start", None, t0, day).unwrap().state;
    let m_run = tray::build_pomodoro_menu_items(&running);
    assert!(m_run[0].disabled);
    assert_eq!(m_run[1].cmd_id, tray::CMD_POMO_PAUSE);
    assert_eq!(m_run[2].cmd_id, tray::CMD_POMO_SKIP);
    assert_eq!(m_run[3].cmd_id, tray::CMD_POMO_RESET);

    // paused 菜单
    let paused = core.apply_action("pause", None, t0, day).unwrap().state;
    let m_pause = tray::build_pomodoro_menu_items(&paused);
    assert!(m_pause[0].disabled);
    assert_eq!(m_pause[1].cmd_id, tray::CMD_POMO_RESUME);
    assert_eq!(m_pause[2].cmd_id, tray::CMD_POMO_SKIP);
    assert_eq!(m_pause[3].cmd_id, tray::CMD_POMO_RESET);

    // waiting -> 短休息菜单
    core.apply_action("resume", None, t0, day).unwrap();
    let w1 = core
        .complete_if_due(t0 + Duration::from_secs(25 * 60), day)
        .unwrap()
        .state;
    let m_w1 = tray::build_pomodoro_menu_items(&w1);
    assert_eq!(m_w1[1].cmd_id, tray::CMD_POMO_NEXT);
    assert_eq!(m_w1[1].label, "开始短休息");

    // waiting -> 下一轮专注菜单
    let t1 = t0 + Duration::from_secs(25 * 60);
    core.apply_action("next", None, t1, day).unwrap();
    let w2 = core
        .complete_if_due(t1 + Duration::from_secs(5 * 60), day)
        .unwrap()
        .state;
    let m_w2 = tray::build_pomodoro_menu_items(&w2);
    assert_eq!(m_w2[1].label, "开始下一轮专注");

    // waiting -> 长休息菜单
    let t2 = t1 + Duration::from_secs(5 * 60);
    core.apply_action("next", None, t2, day).unwrap();
    let w3 = core
        .complete_if_due(t2 + Duration::from_secs(25 * 60), day)
        .unwrap()
        .state;
    let m_w3 = tray::build_pomodoro_menu_items(&w3);
    assert_eq!(m_w3[1].label, "开始长休息");

    // 合成柔和 WAV 文件头与长度严格自洽
    let wav = tray::build_soft_chime_wav();
    assert!(wav.len() > 44);
    assert_eq!(&wav[0..4], b"RIFF");
    assert_eq!(&wav[8..12], b"WAVE");
    assert_eq!(&wav[36..40], b"data");
    let riff_size = u32::from_le_bytes(wav[4..8].try_into().unwrap()) as usize;
    let data_size = u32::from_le_bytes(wav[40..44].try_into().unwrap()) as usize;
    assert_eq!(riff_size + 8, wav.len());
    assert_eq!(data_size + 44, wav.len());
}

#[tokio::test]
async fn pomodoro_http_router_end_to_end() {
    use tokio::io::{AsyncReadExt, AsyncWriteExt};

    let d = TestDir::new();
    let s = d.state();
    let listener = TcpListener::bind("127.0.0.1:0").await.unwrap();
    let addr = listener.local_addr().unwrap();
    let service = tokio::spawn(async move {
        axum::serve(listener, app_router(s)).await.unwrap();
    });

    async fn send_http(addr: SocketAddr, method: &str, path: &str, body: &str) -> (u16, String) {
        let mut stream = tokio::net::TcpStream::connect(addr).await.unwrap();
        let req = format!(
            "{method} {path} HTTP/1.1\r\nHost: 127.0.0.1:{}\r\nOrigin: http://127.0.0.1:{}\r\nContent-Type: application/json\r\nContent-Length: {}\r\nConnection: close\r\n\r\n{body}",
            addr.port(),
            addr.port(),
            body.len()
        );
        stream.write_all(req.as_bytes()).await.unwrap();
        let mut raw = String::new();
        stream.read_to_string(&mut raw).await.unwrap();
        let (head, resp_body) = raw.split_once("\r\n\r\n").unwrap();
        let status = head
            .lines()
            .next()
            .unwrap()
            .split_whitespace()
            .nth(1)
            .unwrap()
            .parse::<u16>()
            .unwrap();
        (status, resp_body.to_string())
    }

    let (code, body) = send_http(
        addr,
        "POST",
        "/api/pomodoro/action",
        r#"{"action":"start","label":"端到端测试"}"#,
    )
    .await;
    assert_eq!(code, 200);
    let val: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(val["ok"], true);
    assert_eq!(val["pomodoro"]["status"], "running");
    assert_eq!(val["pomodoro"]["label"], "端到端测试");

    let (code, body) = send_http(
        addr,
        "POST",
        "/api/pomodoro/action",
        r#"{"action":"set_label","label":"  新任务标题  "}"#,
    )
    .await;
    assert_eq!(code, 200);
    let val: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(val["pomodoro"]["label"], "新任务标题");

    let (code, _) = send_http(addr, "POST", "/api/pomodoro/action", r#"{"action":"bad"}"#).await;
    assert_eq!(code, 400);

    let (code, body) = send_http(
        addr,
        "PUT",
        "/api/pomodoro/config",
        r#"{"focus_minutes":30,"short_break_minutes":6,"long_break_minutes":18,"cycles_before_long_break":3}"#,
    )
    .await;
    assert_eq!(code, 200);
    let val: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(val["pomodoro"]["config"]["focus_minutes"], 30);

    let (code, body) = send_http(addr, "GET", "/api/system/status", "").await;
    assert_eq!(code, 200);
    let val: serde_json::Value = serde_json::from_str(&body).unwrap();
    assert_eq!(val["pomodoro"]["status"], "running");
    assert_eq!(val["pomodoro"]["config"]["cycles_before_long_break"], 3);

    service.abort();
}
