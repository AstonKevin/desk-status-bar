//! Windows 原生系统托盘（Shell_NotifyIconW）与开机自启注册表管理
//! 零额外第三方托盘依赖，复用隐藏消息窗口实现极致小体积与低内存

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
    use windows::core::{w, PCWSTR};
    use windows::Win32::Foundation::{HWND, LPARAM, POINT, WPARAM};
    use windows::Win32::Graphics::Gdi::{CreateBitmap, DeleteObject, HGDIOBJ};
    use windows::Win32::UI::Shell::{
        Shell_NotifyIconW, NIF_ICON, NIF_MESSAGE, NIF_TIP, NIM_ADD, NIM_DELETE, NOTIFYICONDATAW,
    };
    use windows::Win32::UI::WindowsAndMessaging::{
        AppendMenuW, CreateIconIndirect, CreatePopupMenu, DestroyIcon, DestroyMenu, GetCursorPos,
        PostMessageW, SetForegroundWindow, TrackPopupMenu, HICON, ICONINFO, MF_CHECKED,
        MF_SEPARATOR, MF_STRING, TPM_BOTTOMALIGN, TPM_LEFTALIGN, TPM_RIGHTBUTTON, WM_NULL,
    };

    const TRAY_ICON_ID: u32 = 1;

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
            Some(icon)
        } else {
            let _ = DestroyIcon(icon);
            None
        }
    }

    /// 干净移除托盘图标并释放图标资源（防止退出残留幽灵图标）
    pub unsafe fn remove_tray_icon(hwnd: HWND, icon: Option<HICON>) {
        let nid = build_notify_data(hwnd);
        let _ = Shell_NotifyIconW(NIM_DELETE, &nid);
        if let Some(hicon) = icon {
            if !hicon.0.is_null() {
                let _ = DestroyIcon(hicon);
            }
        }
    }

    /// 在鼠标当前位置弹出托盘右键菜单
    pub unsafe fn show_context_menu(hwnd: HWND) {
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
