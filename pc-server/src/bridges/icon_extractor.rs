use serde::Serialize;
use std::path::Path;

/// 当前运行中可见窗口信息（供管理端「一键扫描添加软件」）
#[derive(Debug, Clone, Serialize)]
pub struct RunningAppEntry {
    pub process_name: String,
    pub title: String,
    pub exe_path: String,
    pub is_browser: bool,
}

/// 扫描当前桌面所有可见应用窗口与浏览器 PWA 标签页
#[cfg(windows)]
pub fn list_running_apps() -> Vec<RunningAppEntry> {
    win32_impl::enumerate_visible_apps()
}

#[cfg(not(windows))]
pub fn list_running_apps() -> Vec<RunningAppEntry> {
    Vec::new()
}

/// 从指定 .exe 路径提取原生图标并编码为紧凑 PNG 文件
#[cfg(windows)]
pub fn extract_exe_icon_png(exe_path: &str, out_png_path: &Path) -> Result<(), String> {
    win32_impl::extract_icon_to_png(exe_path, out_png_path)
}

#[cfg(not(windows))]
pub fn extract_exe_icon_png(_exe_path: &str, _out_png_path: &Path) -> Result<(), String> {
    Err("仅 Windows 支持提取 .exe 图标".to_string())
}

#[cfg(windows)]
mod win32_impl {
    use super::RunningAppEntry;
    use std::collections::HashSet;
    use std::ffi::c_void;
    use std::fs::{self, File};
    use std::io::BufWriter;
    use std::mem::size_of;
    use std::path::Path;
    use windows::core::{BOOL, PCWSTR, PWSTR};
    use windows::Win32::Foundation::{CloseHandle, HWND, LPARAM};
    use windows::Win32::Graphics::Gdi::{
        CreateCompatibleDC, DeleteDC, DeleteObject, GetDIBits, GetObjectW, BITMAP, BITMAPINFO,
        BITMAPINFOHEADER, DIB_RGB_COLORS, HBITMAP, HDC, HGDIOBJ,
    };
    use windows::Win32::System::Threading::{
        OpenProcess, QueryFullProcessImageNameW, PROCESS_NAME_FORMAT,
        PROCESS_QUERY_LIMITED_INFORMATION,
    };
    use windows::Win32::UI::Shell::ExtractIconExW;
    use windows::Win32::UI::WindowsAndMessaging::{
        DestroyIcon, EnumWindows, GetIconInfo, GetWindowTextW, GetWindowThreadProcessId,
        IsWindowVisible, HICON, ICONINFO,
    };

    const BROWSER_NAMES: &[&str] = &[
        "chrome.exe",
        "msedge.exe",
        "brave.exe",
        "firefox.exe",
        "opera.exe",
        "arc.exe",
        "vivaldi.exe",
    ];

    const IGNORED_SYSTEM_SHELLS: &[&str] = &[
        "textinputhost.exe",
        "shellexperiencehost.exe",
        "startmenuexperiencehost.exe",
        "searchhost.exe",
        "lockapp.exe",
        "systemsettings.exe",
        "applicationframehost.exe",
        "desk-status-bar.exe",
    ];

    struct EnumState {
        entries: Vec<RunningAppEntry>,
        seen_keys: HashSet<String>,
        self_pid: u32,
    }

    pub fn enumerate_visible_apps() -> Vec<RunningAppEntry> {
        let mut state = EnumState {
            entries: Vec::new(),
            seen_keys: HashSet::new(),
            self_pid: std::process::id(),
        };

        unsafe {
            let _ = EnumWindows(
                Some(enum_window_cb),
                LPARAM(&mut state as *mut EnumState as isize),
            );
        }

        state
            .entries
            .sort_by(|a, b| a.process_name.to_lowercase().cmp(&b.process_name.to_lowercase()));
        state.entries
    }

    unsafe extern "system" fn enum_window_cb(hwnd: HWND, lparam: LPARAM) -> BOOL {
        if !IsWindowVisible(hwnd).as_bool() {
            return BOOL(1);
        }

        let mut title_buf = [0u16; 256];
        let title_len = GetWindowTextW(hwnd, &mut title_buf);
        if title_len <= 0 {
            return BOOL(1);
        }
        let title = String::from_utf16_lossy(&title_buf[..title_len as usize])
            .trim()
            .to_string();
        if title.is_empty() {
            return BOOL(1);
        }

        let state = &mut *(lparam.0 as *mut EnumState);

        let mut pid: u32 = 0;
        GetWindowThreadProcessId(hwnd, Some(&mut pid));
        if pid == 0 || pid == state.self_pid {
            return BOOL(1);
        }

        let Some(exe_path) = query_exe_path(pid) else {
            return BOOL(1);
        };
        let Some(process_name) = Path::new(&exe_path)
            .file_name()
            .map(|n| n.to_string_lossy().to_string())
        else {
            return BOOL(1);
        };

        let proc_lower = process_name.to_ascii_lowercase();
        if IGNORED_SYSTEM_SHELLS.iter().any(|s| *s == proc_lower) {
            return BOOL(1);
        }

        let is_browser = BROWSER_NAMES.iter().any(|b| *b == proc_lower);
        // 浏览器窗口按「进程+标题」保留不同 PWA/标签页；普通客户端按进程名去重
        let dedup_key = if is_browser {
            format!("{proc_lower}|{}", title.to_ascii_lowercase())
        } else {
            proc_lower
        };

        if state.seen_keys.insert(dedup_key) {
            state.entries.push(RunningAppEntry {
                process_name,
                title,
                exe_path,
                is_browser,
            });
        }

        BOOL(1)
    }

    unsafe fn query_exe_path(pid: u32) -> Option<String> {
        let handle = OpenProcess(PROCESS_QUERY_LIMITED_INFORMATION, false, pid).ok()?;
        let mut buf = [0u16; 1024];
        let mut len = buf.len() as u32;
        let ok = QueryFullProcessImageNameW(
            handle,
            PROCESS_NAME_FORMAT(0),
            PWSTR(buf.as_mut_ptr()),
            &mut len,
        )
        .is_ok();
        let _ = CloseHandle(handle);

        if ok && len > 0 {
            Some(String::from_utf16_lossy(&buf[..len as usize]))
        } else {
            None
        }
    }

    struct IconGuard(HICON);
    impl Drop for IconGuard {
        fn drop(&mut self) {
            if !self.0 .0.is_null() {
                unsafe {
                    let _ = DestroyIcon(self.0);
                }
            }
        }
    }

    struct BitmapGuard(HBITMAP);
    impl Drop for BitmapGuard {
        fn drop(&mut self) {
            if !self.0 .0.is_null() {
                unsafe {
                    let _ = DeleteObject(HGDIOBJ(self.0 .0));
                }
            }
        }
    }

    struct DcGuard(HDC);
    impl Drop for DcGuard {
        fn drop(&mut self) {
            if !self.0 .0.is_null() {
                unsafe {
                    let _ = DeleteDC(self.0);
                }
            }
        }
    }

    pub fn extract_icon_to_png(exe_path: &str, out_png_path: &Path) -> Result<(), String> {
        if exe_path.trim().is_empty() || !Path::new(exe_path).exists() {
            return Err("指定的 .exe 文件不存在".to_string());
        }

        let wide_path: Vec<u16> = exe_path.encode_utf16().chain(std::iter::once(0)).collect();
        let mut large_icon = HICON::default();

        unsafe {
            let count = ExtractIconExW(
                PCWSTR(wide_path.as_ptr()),
                0,
                Some(&mut large_icon),
                None,
                1,
            );
            if count == 0 || large_icon.0.is_null() {
                return Err("该可执行文件未包含可提取图标".to_string());
            }
            let _icon_guard = IconGuard(large_icon);

            let mut icon_info = ICONINFO::default();
            GetIconInfo(large_icon, &mut icon_info)
                .map_err(|e| format!("读取图标信息失败: {e}"))?;
            let _color_guard = BitmapGuard(icon_info.hbmColor);
            let _mask_guard = BitmapGuard(icon_info.hbmMask);

            if icon_info.hbmColor.0.is_null() {
                return Err("不支持纯单色图标格式".to_string());
            }

            let mut bmp = BITMAP::default();
            let got = GetObjectW(
                HGDIOBJ(icon_info.hbmColor.0),
                size_of::<BITMAP>() as i32,
                Some(&mut bmp as *mut BITMAP as *mut c_void),
            );
            if got == 0 || bmp.bmWidth <= 0 || bmp.bmHeight <= 0 {
                return Err("获取图标尺寸失败".to_string());
            }

            let width = bmp.bmWidth as u32;
            let height = bmp.bmHeight as u32;
            let pixel_count = (width as usize) * (height as usize);
            let mut bgra = vec![0u8; pixel_count * 4];

            let hdc = CreateCompatibleDC(None);
            if hdc.0.is_null() {
                return Err("创建 GDI 设备上下文失败".to_string());
            }
            let _dc_guard = DcGuard(hdc);

            let mut bmi = BITMAPINFO {
                bmiHeader: BITMAPINFOHEADER {
                    biSize: size_of::<BITMAPINFOHEADER>() as u32,
                    biWidth: width as i32,
                    // 负高度请求自顶向下像素排列，免去手动翻转
                    biHeight: -(height as i32),
                    biPlanes: 1,
                    biBitCount: 32,
                    // BI_RGB = 0（未压缩 BGRA）
                    biCompression: 0,
                    ..Default::default()
                },
                ..Default::default()
            };

            let copied = GetDIBits(
                hdc,
                icon_info.hbmColor,
                0,
                height,
                Some(bgra.as_mut_ptr() as *mut c_void),
                &mut bmi,
                DIB_RGB_COLORS,
            );
            if copied == 0 {
                return Err("提取图标位图像素失败".to_string());
            }

            // 兼容传统无 Alpha 通道图标：若所有 Alpha 均为 0，则结合掩码位图还原透明度
            let has_alpha = bgra.chunks_exact(4).any(|px| px[3] != 0);
            if !has_alpha && !icon_info.hbmMask.0.is_null() {
                let mut mask_bgra = vec![0u8; pixel_count * 4];
                let mask_ok = GetDIBits(
                    hdc,
                    icon_info.hbmMask,
                    0,
                    height,
                    Some(mask_bgra.as_mut_ptr() as *mut c_void),
                    &mut bmi,
                    DIB_RGB_COLORS,
                );
                if mask_ok != 0 {
                    for (px, mpx) in bgra.chunks_exact_mut(4).zip(mask_bgra.chunks_exact(4)) {
                        px[3] = if mpx[0] > 127 { 0 } else { 255 };
                    }
                } else {
                    for px in bgra.chunks_exact_mut(4) {
                        px[3] = 255;
                    }
                }
            }

            // BGRA -> RGBA
            let mut rgba = Vec::with_capacity(bgra.len());
            for px in bgra.chunks_exact(4) {
                rgba.extend_from_slice(&[px[2], px[1], px[0], px[3]]);
            }

            if let Some(parent) = out_png_path.parent() {
                fs::create_dir_all(parent).map_err(|e| format!("创建图标目录失败: {e}"))?;
            }

            let file = File::create(out_png_path).map_err(|e| format!("创建 PNG 文件失败: {e}"))?;
            let writer = BufWriter::new(file);
            let mut encoder = png::Encoder::new(writer, width, height);
            encoder.set_color(png::ColorType::Rgba);
            encoder.set_depth(png::BitDepth::Eight);
            let mut png_writer = encoder
                .write_header()
                .map_err(|e| format!("写入 PNG 头部失败: {e}"))?;
            png_writer
                .write_image_data(&rgba)
                .map_err(|e| format!("写入 PNG 数据失败: {e}"))?;
        }

        Ok(())
    }
}
