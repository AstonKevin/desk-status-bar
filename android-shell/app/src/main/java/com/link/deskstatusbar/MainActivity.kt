package com.link.deskstatusbar

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.graphics.Color
import android.graphics.drawable.GradientDrawable
import android.os.Build
import android.os.Bundle
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.Gravity
import android.view.View
import android.view.ViewGroup
import android.view.WindowInsets
import android.view.WindowInsetsController
import android.view.WindowManager
import android.webkit.JavascriptInterface
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import android.window.OnBackInvokedCallback
import android.window.OnBackInvokedDispatcher
import org.json.JSONObject
import java.io.IOException

/**
 * 超轻量桌面副屏全屏 WebView 壳（离线资源内置 + 经典蓝牙 RFCOMM 直连版）：
 * - 零第三方 UI 库依赖，15 套副屏主题静态资源直接内置于 assets/web/ 本地零延迟加载
 * - 通过原生经典蓝牙 RFCOMM 与电脑通信，完全不占用 Wi-Fi、校园网名额或 USB 接口
 * - 强制横屏、沉浸式全屏铺满挖孔屏、电脑锁屏时自动纯黑休眠省电
 */
class MainActivity : Activity() {

    private lateinit var webView: WebView
    private lateinit var statusCapsule: TextView
    private lateinit var btClient: BluetoothClient

    private val mainHandler = Handler(Looper.getMainLooper())
    private val pendingLock = Any()
    private val pendingMessages = ArrayDeque<String>()

    @Volatile
    private var isWebReady: Boolean = false

    @Volatile
    private var isBtConnected: Boolean = false

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        configureWindow()
        setContentView(buildRootLayout())
        applyImmersiveMode()
        registerBackInterceptor()

        btClient = BluetoothClient(
            context = applicationContext,
            onStateChanged = { connected, statusText ->
                isBtConnected = connected
                mainHandler.post { updateStatusCapsule(connected, statusText) }
            },
            onMessageLine = { jsonLine ->
                dispatchMessageToWeb(jsonLine)
            }
        )

        webView.loadUrl(LOCAL_ENTRY_URL)
        ensureBluetoothPermissionAndStart()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        if (isBtConnected) {
            btClient.requestSync()
        }
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveMode()
        webView.onResume()
        if (isBtConnected) {
            btClient.requestSync()
        }
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onWindowFocusChanged(hasFocus: Boolean) {
        super.onWindowFocusChanged(hasFocus)
        if (hasFocus) {
            applyImmersiveMode()
        }
    }

    @Deprecated("Deprecated in Java")
    override fun onBackPressed() {
        // 纯视觉常驻副屏，拦截返回键防止误触退出
    }

    override fun onRequestPermissionsResult(
        requestCode: Int,
        permissions: Array<out String>,
        grantResults: IntArray
    ) {
        super.onRequestPermissionsResult(requestCode, permissions, grantResults)
        if (requestCode == REQ_BT_PERMISSION) {
            if (hasBluetoothConnectPermission()) {
                btClient.start()
            } else {
                updateStatusCapsule(false, "需授予「附近设备」权限以连蓝牙（点此重试）")
            }
        }
    }

    override fun onDestroy() {
        btClient.stop()
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.stopLoading()
        webView.clearHistory()
        webView.destroy()
        super.onDestroy()
    }

    private fun hasBluetoothConnectPermission(): Boolean {
        if (Build.VERSION.SDK_INT < Build.VERSION_CODES.S) return true
        return checkSelfPermission(Manifest.permission.BLUETOOTH_CONNECT) ==
            PackageManager.PERMISSION_GRANTED
    }

    private fun ensureBluetoothPermissionAndStart() {
        if (hasBluetoothConnectPermission()) {
            btClient.start()
        } else if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.S) {
            updateStatusCapsule(false, "请允许「附近设备」权限以连接电脑蓝牙…")
            requestPermissions(arrayOf(Manifest.permission.BLUETOOTH_CONNECT), REQ_BT_PERMISSION)
        }
    }

    private fun configureWindow() {
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        setShowWhenLocked(true)
        setTurnScreenOn(true)

        val attrs = window.attributes
        attrs.layoutInDisplayCutoutMode = if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
        } else {
            WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
        window.attributes = attrs
    }

    private fun applyImmersiveMode() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.statusBars() or WindowInsets.Type.navigationBars())
                controller.systemBarsBehavior =
                    WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE
            }
        } else {
            @Suppress("DEPRECATION")
            window.decorView.systemUiVisibility = (
                View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    or View.SYSTEM_UI_FLAG_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN
                    or View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION
                    or View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                )
        }
    }

    private fun registerBackInterceptor() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.TIRAMISU) {
            onBackInvokedDispatcher.registerOnBackInvokedCallback(
                OnBackInvokedDispatcher.PRIORITY_DEFAULT,
                OnBackInvokedCallback {
                    // 拦截系统返回手势，保持副屏常驻
                }
            )
        }
    }

    @SuppressLint("SetJavaScriptEnabled", "JavascriptInterface")
    private fun buildRootLayout(): FrameLayout {
        val root = FrameLayout(this).apply {
            setBackgroundColor(Color.BLACK)
            layoutParams = ViewGroup.LayoutParams(
                ViewGroup.LayoutParams.MATCH_PARENT,
                ViewGroup.LayoutParams.MATCH_PARENT
            )
        }

        webView = WebView(this).apply {
            setBackgroundColor(Color.BLACK)
            overScrollMode = View.OVER_SCROLL_NEVER
            isHorizontalScrollBarEnabled = false
            isVerticalScrollBarEnabled = false
            isLongClickable = false
            setOnLongClickListener { true }

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                cacheMode = WebSettings.LOAD_NO_CACHE
                useWideViewPort = true
                loadWithOverviewMode = true
                setSupportZoom(false)
                builtInZoomControls = false
                displayZoomControls = false
                mediaPlaybackRequiresUserGesture = true
                allowFileAccess = false
                allowContentAccess = false
            }

            addJavascriptInterface(NativeJsBridge(), "DsbBridge")

            // 拦截虚拟本地域名 http://dsb.local/* 直接从内置 assets/web/ 离线提供资源
            webViewClient = object : WebViewClient() {
                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    val uri = request?.url ?: return null
                    if (!LOCAL_HOST.equals(uri.host, ignoreCase = true)) {
                        return null
                    }
                    val rawPath = uri.path?.trimStart('/').orEmpty()
                    val assetRel = if (rawPath.isEmpty()) "index.html" else rawPath
                    return serveOfflineAsset(assetRel)
                }
            }
        }

        // 仅在蓝牙未连接或待授权时于底部极克制显示，连上瞬间自动隐去
        statusCapsule = TextView(this).apply {
            text = "正在初始化蓝牙连接…"
            setTextColor(0x99F5F5F7.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 12f)
            gravity = Gravity.CENTER
            setPadding(dp(16), dp(7), dp(16), dp(7))
            background = GradientDrawable().apply {
                shape = GradientDrawable.RECTANGLE
                cornerRadius = dp(20).toFloat()
                setColor(0xCC141416.toInt())
                setStroke(dp(1), 0x1FFFFFFF)
            }
            setOnClickListener {
                if (!hasBluetoothConnectPermission()) {
                    ensureBluetoothPermissionAndStart()
                }
            }
        }

        val webParams = FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        val capsuleParams = FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.BOTTOM or Gravity.CENTER_HORIZONTAL
        ).apply {
            bottomMargin = dp(12)
        }

        root.addView(webView, webParams)
        root.addView(statusCapsule, capsuleParams)
        return root
    }

    private fun serveOfflineAsset(relativePath: String): WebResourceResponse {
        val clean = relativePath.replace("..", "")
        return try {
            val stream = assets.open("web/$clean")
            WebResourceResponse(guessMime(clean), "utf-8", stream)
        } catch (_: IOException) {
            WebResourceResponse(
                "text/plain",
                "utf-8",
                404,
                "Not Found",
                emptyMap(),
                "".byteInputStream()
            )
        }
    }

    private fun guessMime(path: String): String {
        return when (path.substringAfterLast('.', "").lowercase()) {
            "html" -> "text/html"
            "js", "mjs" -> "application/javascript"
            "css" -> "text/css"
            "svg" -> "image/svg+xml"
            "png" -> "image/png"
            "webp" -> "image/webp"
            "ico" -> "image/x-icon"
            "json" -> "application/json"
            "ttf" -> "font/ttf"
            "woff2" -> "font/woff2"
            else -> "application/octet-stream"
        }
    }

    private fun updateStatusCapsule(connected: Boolean, text: String) {
        if (connected) {
            statusCapsule.visibility = View.GONE
        } else {
            statusCapsule.text = text
            statusCapsule.visibility = View.VISIBLE
        }
    }

    private fun dispatchMessageToWeb(jsonLine: String) {
        if (!isWebReady) {
            synchronized(pendingLock) {
                if (!isWebReady) {
                    if (pendingMessages.size > 32) {
                        pendingMessages.removeFirst()
                    }
                    pendingMessages.addLast(jsonLine)
                    return
                }
            }
        }
        evalMessageOnMain(jsonLine)
    }

    private fun evalMessageOnMain(jsonLine: String) {
        val quoted = JSONObject.quote(jsonLine)
        mainHandler.post {
            if (!isDestroyed && !isFinishing) {
                webView.evaluateJavascript(
                    "window.__dsbOnMessage && window.__dsbOnMessage($quoted);",
                    null
                )
            }
        }
    }

    private inner class NativeJsBridge {
        @JavascriptInterface
        fun onWebReady() {
            val backlog: List<String>
            synchronized(pendingLock) {
                isWebReady = true
                backlog = pendingMessages.toList()
                pendingMessages.clear()
            }
            for (msg in backlog) {
                evalMessageOnMain(msg)
            }
            if (isBtConnected) {
                btClient.requestSync()
            }
        }

        @JavascriptInterface
        fun requestSync() {
            if (isBtConnected) {
                btClient.requestSync()
            }
        }

        @JavascriptInterface
        fun onScreenPower(awake: Boolean) {
            mainHandler.post {
                if (awake) {
                    window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                } else {
                    window.clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
                }
            }
        }
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }

    companion object {
        private const val LOCAL_HOST = "dsb.local"
        private const val LOCAL_ENTRY_URL = "http://dsb.local/"
        private const val REQ_BT_PERMISSION = 1001
    }
}
