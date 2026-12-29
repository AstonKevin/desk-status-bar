use crate::state::{AppState, LyricState};
use std::fs;
use std::path::{Path, PathBuf};
use std::sync::Arc;
use tokio::runtime::Handle;

/// 单句带时间戳的同步歌词
#[derive(Debug, Clone)]
struct LyricLine {
    time_ms: u64,
    text: String,
}

/// 启动 QQ 音乐 WinRT SMTC 事件监听与单行歌词同步引擎（零轮询）
#[cfg(windows)]
pub fn start(state: Arc<AppState>, rt: Handle) {
    rt.spawn(async move {
        if let Err(err) = smtc_impl::run_smtc_engine(state).await {
            eprintln!("[qqmusic] SMTC 歌词引擎启动失败: {err}");
        }
    });
}

#[cfg(not(windows))]
pub fn start(_state: Arc<AppState>, _rt: Handle) {}

// ==================== LRC 解析与本地磁盘缓存 ====================

/// 解析标准 LRC 文本（支持单行多时间戳、[mm:ss.xx]/[mm:ss.xxx]、[offset:±ms]）
fn parse_lrc(raw: &str) -> Vec<LyricLine> {
    let offset_ms = raw
        .lines()
        .filter_map(|line| {
            line.trim()
                .trim_start_matches('\u{feff}')
                .strip_prefix("[offset:")?
                .strip_suffix(']')?
                .trim()
                .parse::<i64>()
                .ok()
        })
        .next_back()
        .unwrap_or(0);
    let mut entries: Vec<LyricLine> = Vec::new();
    // 日文歌词保留原汉字字形，其余统一转为简体中文
    let convert_to_simplified = !is_japanese_lyrics(raw);

    for raw_line in raw.lines() {
        let line = raw_line.trim().trim_start_matches('\u{feff}');
        if line.is_empty() {
            continue;
        }

        // 提取行首全部时间戳标签（如 [00:12.34][01:20.50]歌词）
        let mut cursor = line;
        let mut timestamps: Vec<u64> = Vec::new();
        while cursor.starts_with('[') {
            let Some(end_idx) = cursor.find(']') else {
                break;
            };
            let tag = &cursor[1..end_idx];
            if let Some(ms) = parse_lrc_timestamp(tag) {
                timestamps.push(ms);
                cursor = &cursor[end_idx + 1..];
            } else {
                break;
            }
        }

        if timestamps.is_empty() {
            continue;
        }

        let text = cursor.trim();
        // 过滤空白间奏占位与纯元数据行，防止单行歌词区出现突兀空白或闪烁
        if text.is_empty() {
            continue;
        }
        let normalized_text = if convert_to_simplified {
            to_simplified_chinese(text)
        } else {
            text.to_string()
        };

        for ts in timestamps {
            let adjusted = ts.saturating_add_signed(offset_ms.saturating_neg());
            entries.push(LyricLine {
                time_ms: adjusted,
                text: normalized_text.clone(),
            });
        }
    }

    entries.sort_by_key(|item| item.time_ms);
    // 同一时间戳若含双语翻译多行，保留第一条主歌词确保单行清晰不跳闪
    entries.dedup_by_key(|item| item.time_ms);
    entries
}

/// 判断整首歌词是否为日文歌（含至少 5 个平假名/片假名时保留日文汉字原形，排除中文常用中点）
fn is_japanese_lyrics(raw: &str) -> bool {
    let mut kana_count = 0usize;
    for ch in raw.chars() {
        if matches!(ch, '\u{3041}'..='\u{3096}' | '\u{30A1}'..='\u{30FA}' | '\u{30FC}') {
            kana_count += 1;
            if kana_count >= 5 {
                return true;
            }
        }
    }
    false
}

/// 当播放器延后上报真实曲目时长，或修正切歌残留旧时长时，判断是否需要按新时长重查歌词
#[cfg(any(windows, test))]
fn should_requery_for_duration(prev_secs: u64, next_secs: u64) -> bool {
    next_secs > 0 && (prev_secs == 0 || next_secs.abs_diff(prev_secs) >= 2)
}

/// 调用 Windows 原生 LCMapStringEx 将繁体中文转为简体中文（零额外词库与体积增量）
#[cfg(windows)]
fn to_simplified_chinese(text: &str) -> String {
    use windows::core::w;
    use windows::Win32::Foundation::LPARAM;
    use windows::Win32::Globalization::{LCMapStringEx, LCMAP_SIMPLIFIED_CHINESE};

    if text.is_ascii() {
        return text.to_string();
    }

    let src: Vec<u16> = text.encode_utf16().collect();
    if src.is_empty() {
        return String::new();
    }

    unsafe {
        let needed = LCMapStringEx(
            w!("zh-CN"),
            LCMAP_SIMPLIFIED_CHINESE,
            &src,
            None,
            None,
            None,
            LPARAM(0),
        );
        if needed <= 0 {
            return text.to_string();
        }

        let mut dst = vec![0u16; needed as usize];
        let written = LCMapStringEx(
            w!("zh-CN"),
            LCMAP_SIMPLIFIED_CHINESE,
            &src,
            Some(&mut dst),
            None,
            None,
            LPARAM(0),
        );
        if written <= 0 {
            return text.to_string();
        }

        dst.truncate(written as usize);
        String::from_utf16(&dst).unwrap_or_else(|_| text.to_string())
    }
}

#[cfg(not(windows))]
fn to_simplified_chinese(text: &str) -> String {
    text.to_string()
}

/// 解析 `mm:ss.xx` / `mm:ss.xxx` / `mm:ss:xx` / `mm:ss` 为毫秒
fn parse_lrc_timestamp(tag: &str) -> Option<u64> {
    let (min_part, rest) = tag.trim().split_once(':')?;
    let minutes: u64 = min_part.parse().ok()?;

    let (sec_part, frac_ms) =
        if let Some((s, frac)) = rest.split_once('.').or_else(|| rest.split_once(':')) {
            let digits: String = frac.chars().take_while(|c| c.is_ascii_digit()).collect();
            let ms = match digits.len() {
                0 => 0,
                1 => digits.parse::<u64>().ok()? * 100,
                2 => digits.parse::<u64>().ok()? * 10,
                _ => digits[..3].parse::<u64>().ok()?,
            };
            (s, ms)
        } else {
            (rest, 0)
        };

    let seconds: u64 = sec_part.parse().ok()?;
    if seconds >= 60 {
        return None;
    }
    minutes
        .checked_mul(60_000)?
        .checked_add(seconds.checked_mul(1_000)?)?
        .checked_add(frac_ms)
}

/// 在已排序的歌词列表中查找当前播放时间对应的单行索引
fn find_active_lyric_index(lines: &[LyricLine], pos_ms: u64) -> Option<usize> {
    if lines.is_empty() {
        return None;
    }
    let idx = lines.partition_point(|l| l.time_ms <= pos_ms);
    idx.checked_sub(1)
}

/// 生成安全的本地磁盘缓存路径（同一首歌不重复联网）
fn build_cache_path(cache_dir: &Path, title: &str, artist: &str, duration_secs: u64) -> PathBuf {
    let raw_key = format!("{} - {}", artist.trim(), title.trim());
    let hash = fnv1a_64(raw_key.to_ascii_lowercase().as_bytes());

    let mut safe: String = raw_key
        .chars()
        .map(|ch| match ch {
            '\\' | '/' | ':' | '*' | '?' | '"' | '<' | '>' | '|' => '_',
            c if c.is_control() => '_',
            c => c,
        })
        .take(48)
        .collect();
    safe = safe.trim().trim_end_matches('.').to_string();
    if safe.is_empty() {
        safe = "track".to_string();
    }

    // 同名歌曲的现场版和录音室版使用各自的时间轴，旧文件保持原样。
    cache_dir.join(format!("{safe}_{hash:016x}_{duration_secs}s.lrc"))
}

fn fnv1a_64(bytes: &[u8]) -> u64 {
    let mut hash: u64 = 0xcbf29ce484222325;
    for &b in bytes {
        hash ^= b as u64;
        hash = hash.wrapping_mul(0x100000001b3);
    }
    hash
}

fn load_cached_lrc(
    cache_dir: &Path,
    title: &str,
    artist: &str,
    duration_secs: u64,
) -> Option<String> {
    let path = build_cache_path(cache_dir, title, artist, duration_secs);
    let content = fs::read_to_string(path).ok()?;
    if content.trim().is_empty() {
        None
    } else {
        Some(content)
    }
}

fn save_cached_lrc(cache_dir: &Path, title: &str, artist: &str, duration_secs: u64, lrc: &str) {
    if lrc.trim().is_empty() {
        return;
    }
    let _ = fs::create_dir_all(cache_dir);
    let path = build_cache_path(cache_dir, title, artist, duration_secs);
    let _ = fs::write(path, lrc);
}

/// UTF-8 百分号 URL 编码（零额外依赖）
#[cfg(windows)]
fn url_encode(input: &str) -> String {
    let mut out = String::with_capacity(input.len() * 2);
    for byte in input.as_bytes() {
        match *byte {
            b'A'..=b'Z' | b'a'..=b'z' | b'0'..=b'9' | b'-' | b'_' | b'.' | b'~' => {
                out.push(*byte as char);
            }
            b' ' => out.push_str("%20"),
            b => {
                use std::fmt::Write;
                let _ = write!(&mut out, "%{b:02X}");
            }
        }
    }
    out
}

/// 清理曲名中的常见冗余后缀（如 " (Live)" / " - 电视剧插曲"），提升歌词匹配率
#[cfg(windows)]
fn clean_track_title(title: &str) -> String {
    let trimmed = title.trim();
    for sep in ["（", "(", " - "] {
        if let Some((head, _)) = trimmed.split_once(sep) {
            let candidate = head.trim();
            if candidate.chars().count() >= 2 {
                return candidate.to_string();
            }
        }
    }
    trimmed.to_string()
}

// ==================== Windows 原生 WinRT SMTC + WinHTTP ====================

#[cfg(windows)]
mod smtc_impl {
    use super::*;
    use crate::collectors::Subscription;
    use std::ffi::c_void;
    use std::time::{Duration, Instant, SystemTime, UNIX_EPOCH};
    use tokio::sync::mpsc;
    use windows::core::{w, PCWSTR};
    use windows::Foundation::TypedEventHandler;
    use windows::Media::Control::{
        GlobalSystemMediaTransportControlsSession,
        GlobalSystemMediaTransportControlsSessionManager,
        GlobalSystemMediaTransportControlsSessionPlaybackStatus,
    };
    use windows::Win32::Networking::WinHttp::{
        WinHttpCloseHandle, WinHttpConnect, WinHttpOpen, WinHttpOpenRequest, WinHttpQueryHeaders,
        WinHttpReadData, WinHttpReceiveResponse, WinHttpSendRequest, WinHttpSetTimeouts,
        INTERNET_DEFAULT_HTTPS_PORT, WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY, WINHTTP_FLAG_SECURE,
        WINHTTP_QUERY_FLAG_NUMBER, WINHTTP_QUERY_STATUS_CODE,
    };

    /// Unix Epoch (1970-01-01) 与 Windows FILETIME (1601-01-01) 的 100ns tick 差值
    const FILETIME_UNIX_DIFF_100NS: i64 = 116_444_736_000_000_000;

    #[derive(Debug)]
    enum SmtcSignal {
        SessionsChanged,
        MediaChanged,
        PlaybackChanged,
        TimelineChanged,
        LyricsReady { seq: u64, lines: Vec<LyricLine> },
    }

    struct AttachedSession {
        session: GlobalSystemMediaTransportControlsSession,
        media_token: i64,
        playback_token: i64,
        timeline_token: i64,
    }

    impl Drop for AttachedSession {
        fn drop(&mut self) {
            let _ = self.session.RemoveMediaPropertiesChanged(self.media_token);
            let _ = self.session.RemovePlaybackInfoChanged(self.playback_token);
            let _ = self
                .session
                .RemoveTimelinePropertiesChanged(self.timeline_token);
        }
    }

    #[derive(Default)]
    struct TrackLyrics {
        title: String,
        artist: String,
        duration_secs: u64,
        seq: u64,
        lines: Vec<LyricLine>,
        resolved: bool,
    }

    #[derive(Default)]
    struct PlaybackSnapshot {
        title: String,
        artist: String,
        playing: bool,
        position_ms: u64,
        duration_ms: u64,
        synced_at: Option<Instant>,
        /// 当前 SMTC 会话是否上报了有效时间线（旧版 QQ 音乐恒为 0）
        has_timeline: bool,
        /// 上次读到的 SMTC LastUpdatedTime（100ns FILETIME），用于防止暂停恢复时误加暂停空闲时长
        last_tl_updated_ut: i64,
        /// 上次读到的 SMTC 原始 Position（毫秒）
        last_tl_raw_pos_ms: u64,
    }

    #[derive(Default)]
    struct TimelineRefreshResult {
        seek_detected: bool,
        playback_toggled: bool,
    }

    impl PlaybackSnapshot {
        fn current_position_ms(&self) -> u64 {
            let base = self.position_ms;
            if !self.playing {
                return base;
            }
            let elapsed = self
                .synced_at
                .map(|t| t.elapsed().as_millis() as u64)
                .unwrap_or(0);
            let pos = base.saturating_add(elapsed);
            if self.duration_ms > 0 {
                pos.min(self.duration_ms)
            } else {
                pos
            }
        }
    }

    pub async fn run_smtc_engine(state: Arc<AppState>) -> Result<(), String> {
        let manager = tokio::task::spawn_blocking(|| {
            GlobalSystemMediaTransportControlsSessionManager::RequestAsync()?.get()
        })
        .await
        .map_err(|e| format!("请求 SMTC 线程异常: {e}"))?
        .map_err(|e| format!("获取 SMTC SessionManager 失败: {e}"))?;

        let (tx, mut rx) = mpsc::unbounded_channel::<SmtcSignal>();

        // 监听会话列表与焦点变更（捕获 QQ 音乐启动或关闭）
        let tx_sessions = tx.clone();
        let sessions_token = manager
            .SessionsChanged(&TypedEventHandler::new(move |_, _| {
                let _ = tx_sessions.send(SmtcSignal::SessionsChanged);
                Ok(())
            }))
            .map_err(|e| format!("订阅 SessionsChanged 失败: {e}"))?;

        let _sessions = Subscription(|| {
            let _ = manager.RemoveSessionsChanged(sessions_token);
        });
        let tx_current = tx.clone();
        let current_token = manager
            .CurrentSessionChanged(&TypedEventHandler::new(move |_, _| {
                let _ = tx_current.send(SmtcSignal::SessionsChanged);
                Ok(())
            }))
            .map_err(|e| format!("订阅 CurrentSessionChanged 失败: {e}"))?;

        let _current = Subscription(|| {
            let _ = manager.RemoveCurrentSessionChanged(current_token);
        });

        println!("[qqmusic] WinRT SMTC 零轮询监听已启动，等待 QQ 音乐播放事件");

        let cache_dir = state.data_dir.join("lyrics_cache");
        let mut attached: Option<AttachedSession> = None;
        let mut snapshot = PlaybackSnapshot::default();
        let mut track = TrackLyrics::default();
        let mut sync_seq: u64 = 0;

        // 初始扫描一次是否已在运行 QQ 音乐
        let _ = tx.send(SmtcSignal::SessionsChanged);

        loop {
            // 先依据当前播放进度同步一次单行歌词，并计算到下一句的精确睡眠时间
            let next_sleep_dur = sync_and_compute_next_wait(
                &state,
                &snapshot,
                &track.lines,
                track.resolved,
                sync_seq,
            )
            .await;

            // 暂停或无同步歌词时直接挂起等待事件（零定时器、0% CPU）
            let signal = match next_sleep_dur {
                Some(wait) => {
                    tokio::select! {
                        biased;
                        sig = rx.recv() => match sig {
                            Some(s) => s,
                            None => break,
                        },
                        _ = tokio::time::sleep(wait) => {
                            // 精准唤醒进入下一句歌词
                            continue;
                        }
                    }
                }
                None => match rx.recv().await {
                    Some(s) => s,
                    None => break,
                },
            };

            match signal {
                SmtcSignal::SessionsChanged => {
                    let target = find_qqmusic_session(&manager);
                    match (attached.as_ref(), target) {
                        (Some(cur), Some(found)) if same_session(&cur.session, &found) => {
                            // 仍为同一个 COM 会话对象：做无损校准（无有效时间线时绝不清零本地进度）
                            if refresh_all_session_info(
                                &cur.session,
                                &mut snapshot,
                                &mut track,
                                &cache_dir,
                                &tx,
                                false,
                            )
                            .await
                            {
                                sync_seq = sync_seq.wrapping_add(1);
                            }
                        }
                        (_, Some(found)) => {
                            // 首次附着或 QQ 音乐重建了新 SMTC 会话：解绑旧句柄并重新挂载全部事件
                            attached = None;
                            snapshot.last_tl_updated_ut = 0;
                            snapshot.last_tl_raw_pos_ms = 0;
                            if let Ok(new_attached) = attach_session(found, tx.clone()) {
                                refresh_all_session_info(
                                    &new_attached.session,
                                    &mut snapshot,
                                    &mut track,
                                    &cache_dir,
                                    &tx,
                                    false,
                                )
                                .await;
                                sync_seq = sync_seq.wrapping_add(1);
                                attached = Some(new_attached);
                            }
                        }
                        (Some(_), None) => {
                            // QQ 音乐已关闭：解除绑定并立刻收起副屏歌词
                            attached = None;
                            snapshot = PlaybackSnapshot::default();
                            track.lines.clear();
                            track.resolved = false;
                            track.title.clear();
                            track.artist.clear();
                            track.duration_secs = 0;
                            track.seq = track.seq.wrapping_add(1);
                            sync_seq = sync_seq.wrapping_add(1);
                            state
                                .update_lyrics(LyricState {
                                    sync_seq,
                                    ..LyricState::default()
                                })
                                .await;
                        }
                        (None, None) => {}
                    }
                }
                SmtcSignal::MediaChanged => {
                    if let Some(ref cur) = attached {
                        if refresh_all_session_info(
                            &cur.session,
                            &mut snapshot,
                            &mut track,
                            &cache_dir,
                            &tx,
                            true,
                        )
                        .await
                        {
                            sync_seq = sync_seq.wrapping_add(1);
                        }
                    }
                }
                SmtcSignal::PlaybackChanged | SmtcSignal::TimelineChanged => {
                    if let Some(ref cur) = attached {
                        let refresh = refresh_playback_and_timeline(&cur.session, &mut snapshot);
                        if refresh.seek_detected || refresh.playback_toggled {
                            sync_seq = sync_seq.wrapping_add(1);
                        }
                        let duration_updated = !snapshot.title.is_empty()
                            && should_requery_for_duration(
                                track.duration_secs,
                                snapshot.duration_ms / 1000,
                            );
                        // 某些 QQ 音乐版本切歌时先发 Timeline/Playback 再发 Media（补读空歌名），
                        // 或 Media 先到达而真实总时长滞后通过 Timeline 上报（按真实时长重查歌词）
                        if ((snapshot.title.is_empty() && snapshot.playing) || duration_updated)
                            && refresh_all_session_info(
                                &cur.session,
                                &mut snapshot,
                                &mut track,
                                &cache_dir,
                                &tx,
                                false,
                            )
                            .await
                        {
                            sync_seq = sync_seq.wrapping_add(1);
                        }
                    }
                }
                SmtcSignal::LyricsReady { seq, lines } => {
                    if seq == track.seq {
                        track.lines = lines;
                        track.resolved = true;
                        sync_seq = sync_seq.wrapping_add(1);
                    }
                }
            }
        }

        Ok(())
    }

    /// 推送当前句歌词（含句内精确已播进度与纯音乐状态）并计算距离下一句切换的精确等待时间
    async fn sync_and_compute_next_wait(
        state: &Arc<AppState>,
        snapshot: &PlaybackSnapshot,
        lines: &[LyricLine],
        lyrics_resolved: bool,
        sync_seq: u64,
    ) -> Option<Duration> {
        if !snapshot.playing {
            state
                .update_lyrics(LyricState {
                    sync_seq,
                    ..LyricState::default()
                })
                .await;
            return None;
        }

        let pos_ms = snapshot.current_position_ms();

        if lines.is_empty() {
            // 仅在歌词检索已确认无同步歌词后才置 instrumental=true，避免切歌加载瞬间闪烁
            state
                .update_lyrics(LyricState {
                    playing: true,
                    instrumental: lyrics_resolved,
                    line: String::new(),
                    line_start_ms: 0,
                    title: snapshot.title.clone(),
                    artist: snapshot.artist.clone(),
                    duration_ms: 0,
                    line_total_ms: 0,
                    line_elapsed_ms: 0,
                    track_pos_ms: pos_ms,
                    track_duration_ms: snapshot.duration_ms,
                    sync_seq,
                })
                .await;
            return None;
        }

        let active_idx = find_active_lyric_index(lines, pos_ms);

        let next_idx = match active_idx {
            Some(i) => i + 1,
            None => 0,
        };
        let next_line = lines.get(next_idx);

        if let Some(idx) = active_idx {
            let line_start_ms = lines[idx].time_ms;
            let line_end_ms = if let Some(next) = next_line {
                next.time_ms
            } else if snapshot.duration_ms > line_start_ms {
                line_start_ms.saturating_add(
                    snapshot
                        .duration_ms
                        .saturating_sub(line_start_ms)
                        .clamp(3000, 10000),
                )
            } else {
                line_start_ms.saturating_add(5000)
            };

            let line_total_ms = line_end_ms.saturating_sub(line_start_ms).max(800);
            let line_elapsed_ms = pos_ms.saturating_sub(line_start_ms).min(line_total_ms);
            let remaining_ms = line_end_ms.saturating_sub(pos_ms);

            state
                .update_lyrics(LyricState {
                    playing: true,
                    instrumental: false,
                    line: lines[idx].text.clone(),
                    line_start_ms,
                    title: snapshot.title.clone(),
                    artist: snapshot.artist.clone(),
                    duration_ms: remaining_ms,
                    line_total_ms,
                    line_elapsed_ms,
                    track_pos_ms: pos_ms,
                    track_duration_ms: snapshot.duration_ms,
                    sync_seq,
                })
                .await;
        } else {
            // 前奏尚未进入第一句歌词：若距第一句 >= 2.8 秒，优雅展开物理丝弦共振舞台
            let wait_to_first = next_line
                .map(|n| n.time_ms.saturating_sub(pos_ms))
                .unwrap_or(0);
            state
                .update_lyrics(LyricState {
                    playing: true,
                    instrumental: wait_to_first >= 2800,
                    line: String::new(),
                    line_start_ms: 0,
                    title: snapshot.title.clone(),
                    artist: snapshot.artist.clone(),
                    duration_ms: 0,
                    line_total_ms: 0,
                    line_elapsed_ms: 0,
                    track_pos_ms: pos_ms,
                    track_duration_ms: snapshot.duration_ms,
                    sync_seq,
                })
                .await;
        }

        let next_line = next_line?;
        let delta_ms = next_line.time_ms.saturating_sub(pos_ms).max(40);
        Some(Duration::from_millis(delta_ms))
    }

    /// 从所有 SMTC 会话中锁定 QQ 音乐（优先选正在播放的 QQMusic 会话）
    fn find_qqmusic_session(
        manager: &GlobalSystemMediaTransportControlsSessionManager,
    ) -> Option<GlobalSystemMediaTransportControlsSession> {
        let sessions = manager.GetSessions().ok()?;
        let count = sessions.Size().ok()?;
        let mut fallback: Option<GlobalSystemMediaTransportControlsSession> = None;

        for idx in 0..count {
            let Ok(session) = sessions.GetAt(idx) else {
                continue;
            };
            let aumid = session
                .SourceAppUserModelId()
                .map(|s| s.to_string().to_ascii_lowercase())
                .unwrap_or_default();

            if !aumid.contains("qqmusic") {
                continue;
            }

            let is_playing = session
                .GetPlaybackInfo()
                .and_then(|info| info.PlaybackStatus())
                .map(|st| st == GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing)
                .unwrap_or(false);

            if is_playing {
                return Some(session);
            }
            if fallback.is_none() {
                fallback = Some(session);
            }
        }
        fallback
    }

    /// 通过 COM 对象身份判断是否为同一个 SMTC 会话实例（防止同名进程重建会话后漏挂回调）
    fn same_session(
        a: &GlobalSystemMediaTransportControlsSession,
        b: &GlobalSystemMediaTransportControlsSession,
    ) -> bool {
        a == b
    }

    fn attach_session(
        session: GlobalSystemMediaTransportControlsSession,
        tx: mpsc::UnboundedSender<SmtcSignal>,
    ) -> Result<AttachedSession, String> {
        let tx_m = tx.clone();
        let media_token = session
            .MediaPropertiesChanged(&TypedEventHandler::new(move |_, _| {
                let _ = tx_m.send(SmtcSignal::MediaChanged);
                Ok(())
            }))
            .map_err(|e| format!("订阅 MediaPropertiesChanged 失败: {e}"))?;

        let tx_p = tx.clone();
        let playback_token = session
            .PlaybackInfoChanged(&TypedEventHandler::new(move |_, _| {
                let _ = tx_p.send(SmtcSignal::PlaybackChanged);
                Ok(())
            }))
            .map_err(|e| {
                let _ = session.RemoveMediaPropertiesChanged(media_token);
                format!("订阅 PlaybackInfoChanged 失败: {e}")
            })?;

        let tx_t = tx;
        let timeline_token = session
            .TimelinePropertiesChanged(&TypedEventHandler::new(move |_, _| {
                let _ = tx_t.send(SmtcSignal::TimelineChanged);
                Ok(())
            }))
            .map_err(|e| {
                let _ = session.RemovePlaybackInfoChanged(playback_token);
                let _ = session.RemoveMediaPropertiesChanged(media_token);
                format!("订阅 TimelinePropertiesChanged 失败: {e}")
            })?;

        Ok(AttachedSession {
            session,
            media_token,
            playback_token,
            timeline_token,
        })
    }

    /// 刷新曲目元数据与播放时间线；返回是否需要递增 sync_seq 主动校准副屏
    async fn refresh_all_session_info(
        session: &GlobalSystemMediaTransportControlsSession,
        snapshot: &mut PlaybackSnapshot,
        track: &mut TrackLyrics,
        cache_dir: &Path,
        tx: &mpsc::UnboundedSender<SmtcSignal>,
        from_media_event: bool,
    ) -> bool {
        let prev_tl_ut = snapshot.last_tl_updated_ut;
        let prev_tl_raw_pos = snapshot.last_tl_raw_pos_ms;
        let refresh = refresh_playback_and_timeline(session, snapshot);
        let mut need_resync = refresh.seek_detected || refresh.playback_toggled;

        if let Ok(op) = session.TryGetMediaPropertiesAsync() {
            if let Ok(Ok(props)) = tokio::task::spawn_blocking(move || op.get()).await {
                let title = props.Title().map(|s| s.to_string()).unwrap_or_default();
                let artist = props.Artist().map(|s| s.to_string()).unwrap_or_default();
                snapshot.title = title.trim().to_string();
                snapshot.artist = artist.trim().to_string();
            }
        }

        if snapshot.title.is_empty() {
            return need_resync;
        }

        let same_song = snapshot.title == track.title && snapshot.artist == track.artist;

        // 切歌瞬间若 SMTC 时间线尚未刷新（仍残留上一首旧快照），同步清零位置与时长，
        // 防止用上一首歌的时长过滤掉新歌歌词或写入错误缓存，待新歌 TimelineChanged 到来后再精准校准
        if !same_song {
            let stale_timeline = prev_tl_ut != 0
                && snapshot.last_tl_updated_ut == prev_tl_ut
                && snapshot.last_tl_raw_pos_ms == prev_tl_raw_pos;
            if !snapshot.has_timeline || stale_timeline {
                snapshot.position_ms = 0;
                if stale_timeline {
                    snapshot.duration_ms = 0;
                }
                snapshot.synced_at = if snapshot.playing {
                    Some(Instant::now())
                } else {
                    None
                };
            }
        }

        let duration_secs = snapshot.duration_ms / 1000;
        if same_song && !should_requery_for_duration(track.duration_secs, duration_secs) {
            // 无 SMTC 时间线且单曲循环播完重播时：若已超过末句歌词 4 秒仍收到 MediaChanged，归零重唱
            if from_media_event && !snapshot.has_timeline {
                if let Some(last) = track.lines.last() {
                    if snapshot.current_position_ms() > last.time_ms.saturating_add(4000) {
                        snapshot.position_ms = 0;
                        snapshot.synced_at = if snapshot.playing {
                            Some(Instant::now())
                        } else {
                            None
                        };
                        need_resync = true;
                    }
                }
            }
            return need_resync;
        }

        track.title = snapshot.title.clone();
        track.artist = snapshot.artist.clone();
        track.duration_secs = duration_secs;
        track.seq = track.seq.wrapping_add(1);
        track.lines.clear();
        track.resolved = false;

        let seq = track.seq;
        let title = snapshot.title.clone();
        let artist = snapshot.artist.clone();
        let dir = cache_dir.to_path_buf();
        let tx_ready = tx.clone();

        // 切歌时在阻塞线程池异步匹配本地缓存或公开 LRC 接口，绝不阻塞 SMTC 事件主循环
        tokio::task::spawn_blocking(move || {
            let lines = fetch_or_load_lrc(&dir, &title, &artist, duration_secs).unwrap_or_default();
            if lines.is_empty() {
                println!("[qqmusic] 未匹配到同步歌词: {} - {}", title, artist);
            } else {
                println!(
                    "[qqmusic] 已就绪 {} 句同步歌词: {} - {}",
                    lines.len(),
                    title,
                    artist
                );
            }
            let _ = tx_ready.send(SmtcSignal::LyricsReady { seq, lines });
        });

        true
    }

    fn refresh_playback_and_timeline(
        session: &GlobalSystemMediaTransportControlsSession,
        snapshot: &mut PlaybackSnapshot,
    ) -> TimelineRefreshResult {
        let was_playing = snapshot.playing;
        let mut now_playing = was_playing;
        if let Ok(info) = session.GetPlaybackInfo() {
            if let Ok(status) = info.PlaybackStatus() {
                match status {
                    GlobalSystemMediaTransportControlsSessionPlaybackStatus::Playing => {
                        now_playing = true;
                    }
                    GlobalSystemMediaTransportControlsSessionPlaybackStatus::Changing => {
                        // 切歌或缓冲过渡态保持原状态，避免副屏误判掉线
                    }
                    _ => {
                        now_playing = false;
                    }
                }
            }
        }

        let prev_pos_ms = snapshot.current_position_ms();
        let playback_toggled = now_playing != was_playing;

        let mut has_valid_timeline = false;
        let mut raw_pos_ms = 0u64;
        let mut end_ms = 0u64;
        let mut updated_ut = 0i64;

        if let Ok(tl) = session.GetTimelineProperties() {
            raw_pos_ms = tl
                .Position()
                .map(|t| (t.Duration / 10_000).max(0) as u64)
                .unwrap_or(0);
            end_ms = tl
                .EndTime()
                .map(|t| (t.Duration / 10_000).max(0) as u64)
                .unwrap_or(0);
            updated_ut = tl.LastUpdatedTime().map(|t| t.UniversalTime).unwrap_or(0);

            has_valid_timeline =
                end_ms > 0 || raw_pos_ms > 0 || updated_ut > FILETIME_UNIX_DIFF_100NS;
        }

        if has_valid_timeline {
            snapshot.has_timeline = true;
            let tl_changed = updated_ut != snapshot.last_tl_updated_ut
                || raw_pos_ms != snapshot.last_tl_raw_pos_ms;

            // 仅在持续播放或时间线刚更新时才做 LastUpdatedTime 差值补偿，防止暂停恢复瞬间把暂停时长算进去
            let mut calibrated_pos = raw_pos_ms;
            if now_playing && (was_playing || tl_changed) && updated_ut > FILETIME_UNIX_DIFF_100NS {
                let now_ft = current_filetime_100ns();
                let diff_100ns = now_ft - updated_ut;
                if (0..=21_600_000_000_000).contains(&diff_100ns) {
                    calibrated_pos = raw_pos_ms.saturating_add((diff_100ns / 10_000) as u64);
                }
            }

            if end_ms > 0 {
                calibrated_pos = calibrated_pos.min(end_ms);
            }

            let jump_ms = calibrated_pos.abs_diff(prev_pos_ms);
            let seek_detected = was_playing && now_playing && jump_ms >= 600;

            snapshot.playing = now_playing;
            snapshot.position_ms = calibrated_pos;
            snapshot.duration_ms = end_ms;
            snapshot.synced_at = if now_playing {
                Some(Instant::now())
            } else {
                None
            };
            snapshot.last_tl_updated_ut = updated_ut;
            snapshot.last_tl_raw_pos_ms = raw_pos_ms;

            TimelineRefreshResult {
                seek_detected,
                playback_toggled,
            }
        } else {
            // SMTC 未上报有效时间线（如旧版 QQ 音乐 Position/EndTime 恒为 0）：
            // 保护本地计时进度，暂停时冻结、恢复时续接、无关会话刷新绝不清零
            snapshot.has_timeline = false;
            snapshot.playing = now_playing;
            if was_playing && !now_playing {
                snapshot.position_ms = prev_pos_ms;
                snapshot.synced_at = None;
            } else if now_playing && (!was_playing || snapshot.synced_at.is_none()) {
                snapshot.synced_at = Some(Instant::now());
            }

            TimelineRefreshResult {
                seek_detected: false,
                playback_toggled,
            }
        }
    }

    fn current_filetime_100ns() -> i64 {
        let dur = SystemTime::now()
            .duration_since(UNIX_EPOCH)
            .unwrap_or_default();
        let unix_100ns = (dur.as_secs() as i64) * 10_000_000 + (dur.subsec_nanos() as i64) / 100;
        unix_100ns + FILETIME_UNIX_DIFF_100NS
    }

    // ==================== 级联歌词检索（缓存 -> LRCLIB -> 网易云兜底） ====================

    fn parse_non_empty_lrc(raw: &str) -> Option<Vec<LyricLine>> {
        let lines = parse_lrc(raw);
        if lines.is_empty() {
            None
        } else {
            Some(lines)
        }
    }

    /// 检索并仅解析一次 LRC，避免对每首中文歌重复执行 Win32 繁简转换
    fn fetch_or_load_lrc(
        cache_dir: &Path,
        title: &str,
        artist: &str,
        duration_secs: u64,
    ) -> Option<Vec<LyricLine>> {
        // 1. 优先命中本地磁盘缓存（同一首歌绝不重复联网）
        if let Some(lines) = load_cached_lrc(cache_dir, title, artist, duration_secs)
            .and_then(|r| parse_non_empty_lrc(&r))
        {
            return Some(lines);
        }

        // 2. 主源：LRCLIB 开放同步歌词 API（精准匹配 -> 关键词搜索）
        if let Some((raw, lines)) = fetch_from_lrclib(title, artist, duration_secs) {
            save_cached_lrc(cache_dir, title, artist, duration_secs, &raw);
            return Some(lines);
        }

        // 3. 中文曲库兜底：网易云公开歌词接口
        if let Some((raw, lines)) = fetch_from_netease(title, artist, duration_secs) {
            save_cached_lrc(cache_dir, title, artist, duration_secs, &raw);
            return Some(lines);
        }

        None
    }

    fn matches_track(
        title: &str,
        artist: &str,
        seconds: u64,
        name: &str,
        performer: &str,
        duration: f64,
    ) -> bool {
        if seconds > 0 && duration > 0.0 && (duration - seconds as f64).abs() > 5.0 {
            return false;
        }
        let normalized = |s: &str| {
            to_simplified_chinese(s)
                .to_lowercase()
                .replace(char::is_whitespace, "")
        };
        let name_matches =
            normalized(&clean_track_title(title)) == normalized(&clean_track_title(name));
        let a = normalized(artist);
        let b = normalized(performer);
        name_matches && (a.is_empty() || (!b.is_empty() && (a.contains(&b) || b.contains(&a))))
    }

    #[test]
    fn filter_different_recordings() {
        assert!(matches_track("夜航", "测试", 180, "夜航", "测试", 181.5));
        assert!(matches_track(
            "晴天",
            "周杰伦",
            269,
            "晴天",
            "周杰倫",
            269.0
        ));
        assert!(!matches_track("夜航", "测试", 180, "夜航", "测试", 237.0));
        assert!(!matches_track("夜航", "测试", 180, "夜航", "其他", 177.0));
        assert!(!matches_track("夜航", "测试", 180, "夜行", "测试", 177.0));
    }

    fn fetch_from_lrclib(
        title: &str,
        artist: &str,
        duration_secs: u64,
    ) -> Option<(String, Vec<LyricLine>)> {
        let clean_title = clean_track_title(title);

        // 2a. 精确检索 /api/get
        let mut get_path = format!(
            "/api/get?track_name={}&artist_name={}",
            url_encode(&clean_title),
            url_encode(artist)
        );
        if duration_secs > 0 {
            get_path.push_str(&format!("&duration={duration_secs}"));
        }

        if let Some(body) = winhttp_https_get("lrclib.net", &get_path, None) {
            if let Ok(json) = serde_json::from_str::<serde_json::Value>(&body) {
                if let Some(synced) = json.get("syncedLyrics").and_then(|v| v.as_str()) {
                    if let Some(lines) = parse_non_empty_lrc(synced) {
                        return Some((synced.to_string(), lines));
                    }
                }
            }
        }

        // 2b. 宽松搜索 /api/search
        let query = format!("{clean_title} {artist}");
        let search_path = format!("/api/search?q={}", url_encode(query.trim()));
        if let Some(body) = winhttp_https_get("lrclib.net", &search_path, None) {
            if let Ok(serde_json::Value::Array(items)) =
                serde_json::from_str::<serde_json::Value>(&body)
            {
                for item in items {
                    if !matches_track(
                        title,
                        artist,
                        duration_secs,
                        item["trackName"].as_str().unwrap_or_default(),
                        item["artistName"].as_str().unwrap_or_default(),
                        item["duration"].as_f64().unwrap_or_default(),
                    ) {
                        continue;
                    }
                    if let Some(synced) = item.get("syncedLyrics").and_then(|v| v.as_str()) {
                        if let Some(lines) = parse_non_empty_lrc(synced) {
                            return Some((synced.to_string(), lines));
                        }
                    }
                }
            }
        }

        None
    }

    fn fetch_from_netease(
        title: &str,
        artist: &str,
        duration_secs: u64,
    ) -> Option<(String, Vec<LyricLine>)> {
        let clean_title = clean_track_title(title);
        let query = format!("{clean_title} {artist}");
        let search_path = format!(
            "/api/search/get/web?s={}&type=1&limit=5",
            url_encode(query.trim())
        );

        let extra_headers = "Referer: https://music.163.com/\r\n";
        let search_body = winhttp_https_get("music.163.com", &search_path, Some(extra_headers))?;
        let search_json: serde_json::Value = serde_json::from_str(&search_body).ok()?;
        let songs = search_json.pointer("/result/songs")?.as_array()?;

        for song in songs {
            let Some(artists) = song["artists"].as_array() else {
                continue;
            };
            let performer = artists
                .iter()
                .filter_map(|a| a["name"].as_str())
                .collect::<Vec<_>>()
                .join("/");
            if !matches_track(
                title,
                artist,
                duration_secs,
                song["name"].as_str().unwrap_or_default(),
                &performer,
                song["duration"].as_f64().unwrap_or_default() / 1000.0,
            ) {
                continue;
            }
            let Some(song_id) = song.get("id").and_then(|v| v.as_u64()) else {
                continue;
            };
            let lyric_path = format!("/api/song/lyric?id={song_id}&lv=1&tv=0");
            let Some(lyric_body) =
                winhttp_https_get("music.163.com", &lyric_path, Some(extra_headers))
            else {
                continue;
            };
            let Ok(lyric_json) = serde_json::from_str::<serde_json::Value>(&lyric_body) else {
                continue;
            };
            if let Some(lrc) = lyric_json.pointer("/lrc/lyric").and_then(|v| v.as_str()) {
                if let Some(lines) = parse_non_empty_lrc(lrc) {
                    return Some((lrc.to_string(), lines));
                }
            }
        }

        None
    }

    // ==================== 零额外依赖 WinHTTP HTTPS 客户端 ====================

    struct WinHttpHandle(*mut c_void);

    impl Drop for WinHttpHandle {
        fn drop(&mut self) {
            if !self.0.is_null() {
                unsafe {
                    let _ = WinHttpCloseHandle(self.0);
                }
            }
        }
    }

    fn winhttp_https_get(host: &str, path: &str, extra_headers: Option<&str>) -> Option<String> {
        unsafe {
            let hsession = WinHttpOpen(
                w!("DeskStatusBar/0.1"),
                WINHTTP_ACCESS_TYPE_AUTOMATIC_PROXY,
                PCWSTR::null(),
                PCWSTR::null(),
                0,
            );
            if hsession.is_null() {
                return None;
            }
            let _session_guard = WinHttpHandle(hsession);

            let host_w = crate::collectors::to_wide_null(host);
            let hconnect = WinHttpConnect(
                hsession,
                PCWSTR(host_w.as_ptr()),
                INTERNET_DEFAULT_HTTPS_PORT,
                0,
            );
            if hconnect.is_null() {
                return None;
            }
            let _connect_guard = WinHttpHandle(hconnect);

            let path_w = crate::collectors::to_wide_null(path);
            let hrequest = WinHttpOpenRequest(
                hconnect,
                w!("GET"),
                PCWSTR(path_w.as_ptr()),
                PCWSTR::null(),
                PCWSTR::null(),
                std::ptr::null(),
                WINHTTP_FLAG_SECURE,
            );
            if hrequest.is_null() {
                return None;
            }
            let _request_guard = WinHttpHandle(hrequest);

            let _ = WinHttpSetTimeouts(hrequest, 4000, 4000, 4000, 6000);

            let headers_w: Option<Vec<u16>> = extra_headers.map(|h| h.encode_utf16().collect());
            WinHttpSendRequest(hrequest, headers_w.as_deref(), None, 0, 0, 0).ok()?;
            WinHttpReceiveResponse(hrequest, std::ptr::null_mut()).ok()?;

            let mut status_code: u32 = 0;
            let mut status_len: u32 = std::mem::size_of::<u32>() as u32;
            let mut header_idx: u32 = 0;
            WinHttpQueryHeaders(
                hrequest,
                WINHTTP_QUERY_STATUS_CODE | WINHTTP_QUERY_FLAG_NUMBER,
                PCWSTR::null(),
                Some(&mut status_code as *mut u32 as *mut c_void),
                &mut status_len,
                &mut header_idx,
            )
            .ok()?;

            if status_code != 200 {
                return None;
            }

            let mut body = Vec::with_capacity(4096);
            let mut buf = [0u8; 4096];
            loop {
                let mut bytes_read: u32 = 0;
                WinHttpReadData(
                    hrequest,
                    buf.as_mut_ptr() as *mut c_void,
                    buf.len() as u32,
                    &mut bytes_read,
                )
                .ok()?;
                if bytes_read == 0 {
                    break;
                }
                body.extend_from_slice(&buf[..bytes_read as usize]);
                // 单条歌词响应安全上限 512 KB，防止异常大包占用内存
                if body.len() > 512 * 1024 {
                    break;
                }
            }

            String::from_utf8(body).ok()
        }
    }
}

#[test]
fn global_offset_applies_to_all_lines() {
    for raw in [
        "[offset:+500]\n[00:01.00][00:03.00]重复",
        "[00:01.00]重复\n[offset:+500]\n[00:03.00]重复",
        "[00:01.00][00:03.00]重复\n[offset:+500]",
    ] {
        let lines = parse_lrc(raw);
        assert_eq!(
            lines.iter().map(|l| l.time_ms).collect::<Vec<_>>(),
            [500, 2500]
        );
    }
    assert_eq!(parse_lrc("[00:01.2]测试\n[offset:-200]")[0].time_ms, 1400);
}

#[test]
fn cache_separates_performances_and_ignores_invalid_times() {
    let dir = Path::new("cache");
    assert_ne!(
        build_cache_path(dir, "测试", "乐队", 135),
        build_cache_path(dir, "测试", "乐队", 210)
    );
    assert!(parse_lrc("[00:70.0]测试\n[18446744073709551615:01]溢出").is_empty());
}

#[test]
fn japanese_kana_exempts_conversion_and_duration_requery_rules() {
    // 含至少 5 个假名的日文歌词保留原汉字字形
    let jp = "[00:01.00]君の名は夢を見るあいうえお";
    assert!(is_japanese_lyrics(jp));
    assert_eq!(parse_lrc(jp)[0].text, "君の名は夢を見るあいうえお");

    // 繁体中文歌词中多次出现中点符号不应误判为日文
    let zh = "[00:01.00]愛・夢・聽・說・寫・讀";
    assert!(!is_japanese_lyrics(zh));
    #[cfg(windows)]
    assert_eq!(parse_lrc(zh)[0].text, "爱・梦・听・说・写・读");

    // 延后上报真实时长或修正切歌残留时长触发重查，1 秒舍入抖动与归零不误触发
    assert!(should_requery_for_duration(0, 180));
    assert!(should_requery_for_duration(240, 180));
    assert!(!should_requery_for_duration(180, 181));
    assert!(!should_requery_for_duration(180, 0));
}
