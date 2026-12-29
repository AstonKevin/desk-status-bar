//! Windows 原生系统托盘（Shell_NotifyIconW）、番茄钟到点提醒与开机自启注册表管理
//! 零额外第三方托盘/音频依赖，复用隐藏消息窗口实现极致小体积与低内存

use crate::pomodoro::PomodoroState;

#[cfg(windows)]
pub const WM_TRAYICON: u32 = 0x8001; // WM_APP + 1

#[cfg(windows)]
pub const CMD_OPEN_ADMIN: usize = 1001;
#[cfg(windows)]
pub const CMD_RECONNECT_ADB: usize = 1002;
#[cfg(windows)]
pub const CMD_TOGGLE_AUTOSTART: usize = 1003;
#[cfg(windows)]
pub const CMD_EXIT: usize = 1004;
#[cfg(windows)]
pub const CMD_LAUNCH_APP: usize = 1005;

pub const CMD_POMO_START: usize = 1010;
pub const CMD_POMO_PAUSE: usize = 1011;
pub const CMD_POMO_RESUME: usize = 1012;
pub const CMD_POMO_NEXT: usize = 1013;
pub const CMD_POMO_SKIP: usize = 1014;
pub const CMD_POMO_RESET: usize = 1015;

/// 托盘番茄钟动态菜单项描述（纯数据结构，方便单元测试校验各状态菜单）
#[derive(Debug, Clone, PartialEq, Eq)]
pub struct PomodoroMenuItem {
    pub cmd_id: usize,
    pub label: String,
    pub disabled: bool,
}

/// 根据当前番茄钟快照构造托盘右键动态快捷菜单项
pub fn build_pomodoro_menu_items(pomo: &PomodoroState) -> Vec<PomodoroMenuItem> {
    let stage_text = match pomo.phase.as_str() {
        "focus" => format!("专注 {}/{}", pomo.cycle, pomo.total_cycles),
        "short_break" => format!("短休息 {}/{}", pomo.cycle, pomo.total_cycles),
        "long_break" => "长休息".to_string(),
        _ => "专注".to_string(),
    };
    let time_text = format_remaining_clock(pomo.remaining_ms);

    match pomo.status.as_str() {
        "running" => vec![
            PomodoroMenuItem {
                cmd_id: 0,
                label: format!("番茄钟：{stage_text} · {time_text}"),
                disabled: true,
            },
            PomodoroMenuItem {
                cmd_id: CMD_POMO_PAUSE,
                label: "暂停番茄钟".to_string(),
                disabled: false,
            },
            PomodoroMenuItem {
                cmd_id: CMD_POMO_SKIP,
                label: "跳过当前阶段".to_string(),
                disabled: false,
            },
            PomodoroMenuItem {
                cmd_id: CMD_POMO_RESET,
                label: "结束番茄钟".to_string(),
                disabled: false,
            },
        ],
        "paused" => vec![
            PomodoroMenuItem {
                cmd_id: 0,
                label: format!("番茄钟：已暂停 · {stage_text} · {time_text}"),
                disabled: true,
            },
            PomodoroMenuItem {
                cmd_id: CMD_POMO_RESUME,
                label: "继续番茄钟".to_string(),
                disabled: false,
            },
            PomodoroMenuItem {
                cmd_id: CMD_POMO_SKIP,
                label: "跳过当前阶段".to_string(),
                disabled: false,
            },
            PomodoroMenuItem {
                cmd_id: CMD_POMO_RESET,
                label: "结束番茄钟".to_string(),
                disabled: false,
            },
        ],
        "waiting" => {
            let status_hint = if pomo.phase == "focus" {
                "番茄钟：专注完成，等待确认"
            } else {
                "番茄钟：休息结束，等待确认"
            };
            let next_label = match pomo.next_phase.as_str() {
                "short_break" => "开始短休息",
                "long_break" => "开始长休息",
                _ => "开始下一轮专注",
            };
            vec![
                PomodoroMenuItem {
                    cmd_id: 0,
                    label: status_hint.to_string(),
                    disabled: true,
                },
                PomodoroMenuItem {
                    cmd_id: CMD_POMO_NEXT,
                    label: next_label.to_string(),
                    disabled: false,
                },
                PomodoroMenuItem {
                    cmd_id: CMD_POMO_RESET,
                    label: "结束番茄钟".to_string(),
                    disabled: false,
                },
            ]
        }
        _ => vec![PomodoroMenuItem {
            cmd_id: CMD_POMO_START,
            label: "开始番茄专注".to_string(),
            disabled: false,
        }],
    }
}

fn format_remaining_clock(remaining_ms: u64) -> String {
    let total_secs = remaining_ms.div_ceil(1000);
    if total_secs >= 3600 {
        let h = total_secs / 3600;
        let m = (total_secs % 3600) / 60;
        let s = total_secs % 60;
        format!("{h:02}:{m:02}:{s:02}")
    } else {
        let m = total_secs / 60;
        let s = total_secs % 60;
        format!("{m:02}:{s:02}")
    }
}

/// 在内存中合成柔和正弦淡入淡出双音和弦 WAV（16-bit 单声道 22050 Hz，零外部文件依赖）
pub fn build_soft_chime_wav() -> Vec<u8> {
    const SAMPLE_RATE: u32 = 22_050;
    const DURATION_MS: u32 = 760;
    const NUM_SAMPLES: usize = (SAMPLE_RATE as usize * DURATION_MS as usize) / 1000;
    const DATA_BYTES: u32 = (NUM_SAMPLES * 2) as u32;
    const RIFF_SIZE: u32 = 36 + DATA_BYTES;

    let mut wav = Vec::with_capacity(44 + DATA_BYTES as usize);
    wav.extend_from_slice(b"RIFF");
    wav.extend_from_slice(&RIFF_SIZE.to_le_bytes());
    wav.extend_from_slice(b"WAVE");
    wav.extend_from_slice(b"fmt ");
    wav.extend_from_slice(&16u32.to_le_bytes()); // PCM fmt 块大小
    wav.extend_from_slice(&1u16.to_le_bytes()); // 线性 PCM
    wav.extend_from_slice(&1u16.to_le_bytes()); // 单声道
    wav.extend_from_slice(&SAMPLE_RATE.to_le_bytes());
    wav.extend_from_slice(&(SAMPLE_RATE * 2).to_le_bytes()); // 字节率
    wav.extend_from_slice(&2u16.to_le_bytes()); // 块对齐
    wav.extend_from_slice(&16u16.to_le_bytes()); // 位深
    wav.extend_from_slice(b"data");
    wav.extend_from_slice(&DATA_BYTES.to_le_bytes());

    let tau = std::f64::consts::TAU;
    let total_sec = DURATION_MS as f64 / 1000.0;

    for i in 0..NUM_SAMPLES {
        let t = i as f64 / SAMPLE_RATE as f64;
        let mut sample = 0.0f64;

        // 音符 1（C5 523.25 Hz + 轻泛音 C6），柔和起音并自然衰减
        if t < 0.48 {
            let attack = (t / 0.015).min(1.0);
            let decay = (-t * 6.5).exp();
            let env = attack * decay;
            sample += env * (0.16 * (tau * 523.25 * t).sin() + 0.025 * (tau * 1046.5 * t).sin());
        }

        // 音符 2（E5 659.25 Hz + G5 783.99 Hz 温暖大三度叠音），延迟 150ms 轻柔接续
        let t2 = t - 0.15;
        if t2 >= 0.0 {
            let attack = (t2 / 0.018).min(1.0);
            let decay = (-t2 * 5.2).exp();
            let env = attack * decay;
            sample += env * (0.15 * (tau * 659.25 * t2).sin() + 0.08 * (tau * 783.99 * t2).sin());
        }

        // 结尾 45ms 平滑淡出至绝对零点，彻底避免爆音或咔哒声
        let tail_start = total_sec - 0.045;
        if t > tail_start {
            let fade = ((total_sec - t) / 0.045).clamp(0.0, 1.0);
            sample *= fade;
        }

        let quantized = (sample.clamp(-0.85, 0.85) * i16::MAX as f64).round() as i16;
        wav.extend_from_slice(&quantized.to_le_bytes());
    }

    wav
}

/// 番茄钟到点 PC 端提醒：发送原生系统托盘气泡通知并播放柔和短提示音
#[cfg(windows)]
pub fn notify_pomodoro_completed(title: &str, body: &str) {
    win32_tray::show_balloon_notification(title, body);
    win32_audio::play_soft_chime();
}

#[cfg(not(windows))]
pub fn notify_pomodoro_completed(_title: &str, _body: &str) {}

/// 查询当前是否已开启 Windows 开机自启
#[cfg(windows)]
pub fn is_autostart_enabled() -> bool {
    win32_registry::is_enabled()
}

#[cfg(not(windows))]
pub fn is_autostart_enabled() -> bool {
    false
}

/// 设置或取消 Windows 开机自启（写入 HKCU\...\Run\DeskStatusBar）
#[cfg(windows)]
pub fn set_autostart_enabled(enable: bool) -> Result<(), String> {
    win32_registry::set_enabled(enable)
}

#[cfg(not(windows))]
pub fn set_autostart_enabled(_enable: bool) -> Result<(), String> {
    Err("仅 Windows 支持开机自启".to_string())
}

/// 在系统默认浏览器中打开 PC 管理台（不另开桌面窗口省内存）
#[cfg(windows)]
pub fn open_admin_in_browser(port: u16) {
    use windows::core::{w, PCWSTR};
    use windows::Win32::UI::Shell::ShellExecuteW;
    use windows::Win32::UI::WindowsAndMessaging::SW_SHOWNORMAL;

    let url = format!("http://127.0.0.1:{port}/admin");
    let url_w: Vec<u16> = url.encode_utf16().chain(std::iter::once(0)).collect();
    unsafe {
        ShellExecuteW(
            None,
            w!("open"),
            PCWSTR(url_w.as_ptr()),
            PCWSTR::null(),
            PCWSTR::null(),
            SW_SHOWNORMAL,
        );
    }
}

#[cfg(windows)]
pub mod win32_tray {
    use super::*;
    use std::ffi::c_void;
    use std::mem::size_of;
    use std::sync::atomic::{AtomicUsize, Ordering};
    use windows::core::{w, PCWSTR};
    use windows::Win32::Foundation::{HWND, LPARAM, POINT, WPARAM};
    use windows::Win32::Graphics::Gdi::{CreateBitmap, DeleteObject, HGDIOBJ};
    use windows::Win32::UI::Shell::{
        Shell_NotifyIconW, NIF_ICON, NIF_INFO, NIF_MESSAGE, NIF_TIP, NIIF_INFO, NIIF_NOSOUND,
        NIM_ADD, NIM_DELETE, NIM_MODIFY, NOTIFYICONDATAW,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        AppendMenuW, CreateIconIndirect, CreatePopupMenu, DestroyIcon, DestroyMenu, GetCursorPos,
        PostMessageW, SetForegroundWindow, TrackPopupMenu, HICON, ICONINFO, MF_CHECKED,
        MF_DISABLED, MF_GRAYED, MF_SEPARATOR, MF_STRING, TPM_BOTTOMALIGN, TPM_LEFTALIGN,
        TPM_RIGHTBUTTON, WM_NULL,
    };

    const TRAY_ICON_ID: u32 = 1;

    /// 保存已注册托盘图标所属的隐藏消息窗口句柄，供后台安全发送气泡通知
    static TRAY_HWND: AtomicUsize = AtomicUsize::new(0);

    /// 向任务栏托盘区注册程序图标（内置代码绘制 16x16 黑曜石灵动岛图标，无需外挂 .ico）
    pub unsafe fn add_tray_icon(hwnd: HWND) -> Option<HICON> {
        let icon = create_embedded_tray_icon()?;
        let mut nid = build_notify_data(hwnd);
        nid.uFlags = NIF_MESSAGE | NIF_ICON | NIF_TIP;
        nid.uCallbackMessage = WM_TRAYICON;
        nid.hIcon = icon;

        let tip = "Desk Status Bar";
        for (slot, code_unit) in nid.szTip.iter_mut().zip(tip.encode_utf16()) {
            *slot = code_unit;
        }

        if Shell_NotifyIconW(NIM_ADD, &nid).as_bool() {
            TRAY_HWND.store(hwnd.0 as usize, Ordering::Release);
            Some(icon)
        } else {
            let _ = DestroyIcon(icon);
            None
        }
    }

    /// 干净移除托盘图标并释放图标资源（防止退出残留幽灵图标）
    pub unsafe fn remove_tray_icon(hwnd: HWND, icon: Option<HICON>) {
        TRAY_HWND.store(0, Ordering::Release);
        let nid = build_notify_data(hwnd);
        let _ = Shell_NotifyIconW(NIM_DELETE, &nid);
        if let Some(hicon) = icon {
            if !hicon.0.is_null() {
                let _ = DestroyIcon(hicon);
            }
        }
    }

    /// 通过现有托盘图标句柄发送原生 Windows 气泡通知（静音标识避免刺耳系统默认提示音）
    pub fn show_balloon_notification(title: &str, body: &str) {
        let raw_hwnd = TRAY_HWND.load(Ordering::Acquire);
        if raw_hwnd == 0 {
            return;
        }
        unsafe {
            let mut nid = build_notify_data(HWND(raw_hwnd as *mut c_void));
            nid.uFlags = NIF_INFO;
            nid.dwInfoFlags = NIIF_INFO | NIIF_NOSOUND;
            write_utf16_fixed(&mut nid.szInfoTitle, title);
            write_utf16_fixed(&mut nid.szInfo, body);
            let _ = Shell_NotifyIconW(NIM_MODIFY, &nid);
        }
    }

    fn write_utf16_fixed(dst: &mut [u16], text: &str) {
        if dst.is_empty() {
            return;
        }
        let max_units = dst.len() - 1;
        let mut written = 0usize;
        let mut buf = [0u16; 2];
        for ch in text.chars() {
            let encoded = ch.encode_utf16(&mut buf);
            if written + encoded.len() > max_units {
                break;
            }
            dst[written..written + encoded.len()].copy_from_slice(encoded);
            written += encoded.len();
        }
        dst[written] = 0;
    }

    /// 在鼠标当前位置弹出托盘右键菜单（含番茄钟动态快捷区）
    pub unsafe fn show_context_menu(hwnd: HWND, pomo: &PomodoroState) {
        let Ok(menu) = CreatePopupMenu() else {
            return;
        };

        let _ = AppendMenuW(menu, MF_STRING, CMD_OPEN_ADMIN, w!("打开管理端"));
        let _ = AppendMenuW(menu, MF_STRING, CMD_LAUNCH_APP, w!("拉起手机副屏"));
        let _ = AppendMenuW(menu, MF_STRING, CMD_RECONNECT_ADB, w!("重连蓝牙和 USB"));

        let auto_flags = if is_autostart_enabled() {
            MF_STRING | MF_CHECKED
        } else {
            MF_STRING
        };
        let _ = AppendMenuW(menu, auto_flags, CMD_TOGGLE_AUTOSTART, w!("开机自启"));

        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());
        for item in build_pomodoro_menu_items(pomo) {
            let wide: Vec<u16> = item
                .label
                .encode_utf16()
                .chain(std::iter::once(0))
                .collect();
            let flags = if item.disabled {
                MF_STRING | MF_GRAYED | MF_DISABLED
            } else {
                MF_STRING
            };
            let _ = AppendMenuW(menu, flags, item.cmd_id, PCWSTR(wide.as_ptr()));
        }

        let _ = AppendMenuW(menu, MF_SEPARATOR, 0, PCWSTR::null());
        let _ = AppendMenuW(menu, MF_STRING, CMD_EXIT, w!("退出"));

        let mut pt = POINT::default();
        let _ = GetCursorPos(&mut pt);
        let _ = SetForegroundWindow(hwnd);
        let _ = TrackPopupMenu(
            menu,
            TPM_RIGHTBUTTON | TPM_BOTTOMALIGN | TPM_LEFTALIGN,
            pt.x,
            pt.y,
            None,
            hwnd,
            None,
        );
        let _ = PostMessageW(Some(hwnd), WM_NULL, WPARAM(0), LPARAM(0));
        let _ = DestroyMenu(menu);
    }

    fn build_notify_data(hwnd: HWND) -> NOTIFYICONDATAW {
        NOTIFYICONDATAW {
            cbSize: size_of::<NOTIFYICONDATAW>() as u32,
            hWnd: hwnd,
            uID: TRAY_ICON_ID,
            ..Default::default()
        }
    }

    /// 代码生成 16x16 32-bit BGRA 灵动岛胶囊托盘图标（零外置资源依赖）
    unsafe fn create_embedded_tray_icon() -> Option<HICON> {
        const SIZE: usize = 16;
        let mut bgra = [0u8; SIZE * SIZE * 4];

        for y in 0..SIZE {
            for x in 0..SIZE {
                let idx = (y * SIZE + x) * 4;
                // 居中绘制高 10px、宽 16px 的全圆角灵动岛胶囊
                let in_capsule = (3..=12).contains(&y) && {
                    let dy = (y as f32) - 7.5;
                    let dx = if x < 5 {
                        5.0 - (x as f32)
                    } else if x > 10 {
                        (x as f32) - 10.0
                    } else {
                        0.0
                    };
                    (dx * dx + dy * dy) <= 23.0
                };

                if !in_capsule {
                    continue;
                }

                // 默认深炭黑表面 #18181B
                let mut r: u8 = 0x18;
                let mut g: u8 = 0x18;
                let mut b: u8 = 0x1B;

                // 边缘高光描边
                let is_border = y == 3 || y == 12 || x == 0 || x == 15;
                if is_border {
                    r = 0x4E;
                    g = 0x4E;
                    b = 0x56;
                }

                // 左侧极简纯白时间横条
                if (y == 7 || y == 8) && (3..=8).contains(&x) {
                    r = 0xF5;
                    g = 0xF5;
                    b = 0xF7;
                }

                // 右侧亮蓝提醒微点 (#3186FF)
                if (7..=8).contains(&y) && (11..=12).contains(&x) {
                    r = 0x31;
                    g = 0x86;
                    b = 0xFF;
                }

                bgra[idx] = b;
                bgra[idx + 1] = g;
                bgra[idx + 2] = r;
                bgra[idx + 3] = 0xFF;
            }
        }

        let color_bmp = CreateBitmap(
            SIZE as i32,
            SIZE as i32,
            1,
            32,
            Some(bgra.as_ptr() as *const c_void),
        );
        if color_bmp.0.is_null() {
            return None;
        }

        // 单色掩码全 0（由 32-bit Alpha 通道决定透明度）
        let mask_bits = [0u8; SIZE * 2];
        let mask_bmp = CreateBitmap(
            SIZE as i32,
            SIZE as i32,
            1,
            1,
            Some(mask_bits.as_ptr() as *const c_void),
        );
        if mask_bmp.0.is_null() {
            let _ = DeleteObject(HGDIOBJ(color_bmp.0));
            return None;
        }

        let icon_info = ICONINFO {
            fIcon: true.into(),
            xHotspot: 0,
            yHotspot: 0,
            hbmMask: mask_bmp,
            hbmColor: color_bmp,
        };
        let icon = CreateIconIndirect(&icon_info).ok();

        let _ = DeleteObject(HGDIOBJ(color_bmp.0));
        let _ = DeleteObject(HGDIOBJ(mask_bmp.0));
        icon
    }
}

#[cfg(windows)]
mod win32_audio {
    use super::build_soft_chime_wav;
    use std::ffi::c_void;
    use std::sync::OnceLock;
    use windows::core::{s, w};
    use windows::Win32::System::LibraryLoader::{GetProcAddress, LoadLibraryW};

    type PlaySoundWFn = unsafe extern "system" fn(*const u16, *mut c_void, u32) -> i32;
    type MessageBeepFn = unsafe extern "system" fn(u32) -> i32;

    const SND_SYNC: u32 = 0x0000;
    const SND_NODEFAULT: u32 = 0x0002;
    const SND_MEMORY: u32 = 0x0004;
    const MB_ICONASTERISK: u32 = 0x0000_0040;

    static CHIME_WAV: OnceLock<Vec<u8>> = OnceLock::new();
    static PLAY_SOUND_W: OnceLock<Option<PlaySoundWFn>> = OnceLock::new();
    static MESSAGE_BEEP: OnceLock<Option<MessageBeepFn>> = OnceLock::new();

    /// 播放内存合成柔和短提示音；若 WinMM 不可用则安全降级为系统柔和提示音，绝不报错
    pub fn play_soft_chime() {
        let wav = CHIME_WAV.get_or_init(build_soft_chime_wav);
        let play_fn = *PLAY_SOUND_W.get_or_init(|| unsafe {
            let module = LoadLibraryW(w!("winmm.dll")).ok()?;
            let proc = GetProcAddress(module, s!("PlaySoundW"))?;
            Some(std::mem::transmute::<
                unsafe extern "system" fn() -> isize,
                PlaySoundWFn,
            >(proc))
        });

        if let Some(play_sound) = play_fn {
            let ok = unsafe {
                play_sound(
                    wav.as_ptr() as *const u16,
                    std::ptr::null_mut(),
                    SND_MEMORY | SND_SYNC | SND_NODEFAULT,
                )
            };
            if ok != 0 {
                return;
            }
        }

        let beep_fn = *MESSAGE_BEEP.get_or_init(|| unsafe {
            let module = LoadLibraryW(w!("user32.dll")).ok()?;
            let proc = GetProcAddress(module, s!("MessageBeep"))?;
            Some(std::mem::transmute::<
                unsafe extern "system" fn() -> isize,
                MessageBeepFn,
            >(proc))
        });
        if let Some(message_beep) = beep_fn {
            unsafe {
                let _ = message_beep(MB_ICONASTERISK);
            }
        }
    }
}

#[cfg(windows)]
mod win32_registry {
    use windows::core::{w, PCWSTR};
    use windows::Win32::Foundation::{ERROR_FILE_NOT_FOUND, ERROR_SUCCESS};
    use windows::Win32::System::Registry::{
        RegCloseKey, RegDeleteValueW, RegOpenKeyExW, RegQueryValueExW, RegSetValueExW, HKEY,
        HKEY_CURRENT_USER, KEY_READ, KEY_SET_VALUE, REG_SZ,
    };

    const RUN_SUBKEY: PCWSTR = w!("Software\\Microsoft\\Windows\\CurrentVersion\\Run");
    const VALUE_NAME: PCWSTR = w!("DeskStatusBar");

    pub fn is_enabled() -> bool {
        unsafe {
            let mut hkey = HKEY::default();
            if RegOpenKeyExW(HKEY_CURRENT_USER, RUN_SUBKEY, None, KEY_READ, &mut hkey)
                != ERROR_SUCCESS
            {
                return false;
            }
            let exists =
                RegQueryValueExW(hkey, VALUE_NAME, None, None, None, None) == ERROR_SUCCESS;
            let _ = RegCloseKey(hkey);
            exists
        }
    }

    pub fn set_enabled(enable: bool) -> Result<(), String> {
        unsafe {
            let mut hkey = HKEY::default();
            let open_err = RegOpenKeyExW(
                HKEY_CURRENT_USER,
                RUN_SUBKEY,
                None,
                KEY_SET_VALUE,
                &mut hkey,
            );
            if open_err != ERROR_SUCCESS {
                return Err(format!("打开自启注册表项失败: {:?}", open_err));
            }

            let op_res = if enable {
                let exe = std::env::current_exe().map_err(|e| format!("获取程序路径失败: {e}"))?;
                let cmd = format!("\"{}\"", exe.display());
                let wide: Vec<u16> = cmd.encode_utf16().chain(std::iter::once(0)).collect();
                let bytes = std::slice::from_raw_parts(
                    wide.as_ptr() as *const u8,
                    wide.len() * std::mem::size_of::<u16>(),
                );
                let err = RegSetValueExW(hkey, VALUE_NAME, None, REG_SZ, Some(bytes));
                if err == ERROR_SUCCESS {
                    Ok(())
                } else {
                    Err(format!("写入开机自启失败: {:?}", err))
                }
            } else {
                let err = RegDeleteValueW(hkey, VALUE_NAME);
                if err == ERROR_SUCCESS || err == ERROR_FILE_NOT_FOUND {
                    Ok(())
                } else {
                    Err(format!("取消开机自启失败: {:?}", err))
                }
            };

            let _ = RegCloseKey(hkey);
            op_res
        }
    }
}
