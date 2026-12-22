package com.link.deskstatusbar

import android.Manifest
import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
import android.content.pm.PackageManager
import android.content.res.Configuration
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
 * - 零第三方 UI 库依赖，21 套副屏主题静态资源直接内置于 assets/web/ 本地零延迟加载
 * - 优先通过经典蓝牙通信，断开时可经 USB 本地转发接收数据
 * - 强制横屏、沉浸式全屏铺满挖孔屏、电脑锁屏时自动纯黑休眠省电
 */
class MainActivity : Activity() {

    private lateinit var webView: WebView
    private lateinit var statusCapsule: TextView
    private lateinit var btClient: BluetoothClient

    private val mainHandler = Handler(Looper.getMainLooper())
    private val pendingMessages = ArrayDeque<String>()
    private var isWebReady = false
    private var isBtConnected = false
    private var isUsbConnected = false
    private var isAwake = true
    private var connectionHint = "正在连接电脑…"

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)

        configureWindow()
        setContentView(buildRootLayout())
        applyImmersiveMode()
        // 首帧挂载后再补调一次，确保系统栏在视图附着窗口后彻底收起
        window.decorView.post {
            if (!isDestroyed && !isFinishing) {
                applyImmersiveMode()
            }
        }
        registerBackInterceptor()

        btClient = BluetoothClient(
            context = applicationContext,
            onStateChanged = { connected, statusText ->
                mainHandler.post {
                    if (isDestroyed || isFinishing) return@post
                    if (isBtConnected != connected) {
                        isBtConnected = connected
                        if (connected) {
                            isUsbConnected = false
                        }
                        pendingMessages.clear()
                        notifyBluetoothState()
                    }
                    updateStatusCapsule(statusText)
                }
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
        if (hasBluetoothConnectPermission()) {
            // 若用户从系统设置手动授予权限后返回，此处可立即拉起蓝牙客户端
            btClient.start()
        }
        if (isBtConnected) {
            btClient.requestSync()
        }
    }

    override fun onPause() {
        super.onPause()
        webView.onPause()
    }

    override fun onConfigurationChanged(newConfig: Configuration) {
        super.onConfigurationChanged(newConfig)
        applyImmersiveMode()
        window.decorView.post {
            if (!isDestroyed && !isFinishing) {
                applyImmersiveMode()
            }
        }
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
                updateStatusCapsule("需授予「附近设备」权限以连蓝牙（点此重试）")
            }
        }
    }

    override fun onDestroy() {
        btClient.stop()
        isWebReady = false
        mainHandler.removeCallbacksAndMessages(null)
        webView.removeJavascriptInterface("DsbBridge")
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
            updateStatusCapsule("请允许「附近设备」权限以连接电脑蓝牙…")
            requestPermissions(arrayOf(Manifest.permission.BLUETOOTH_CONNECT), REQ_BT_PERMISSION)
        }
    }

    private fun configureWindow() {
        window.addFlags(
            WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON
                or WindowManager.LayoutParams.FLAG_DRAWS_SYSTEM_BAR_BACKGROUNDS
        )
        setShowWhenLocked(true)
        setTurnScreenOn(true)

        window.statusBarColor = Color.TRANSPARENT
        window.navigationBarColor = Color.TRANSPARENT
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.Q) {
            window.isStatusBarContrastEnforced = false
            window.isNavigationBarContrastEnforced = false
        }
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            // 在 setContentView 前关闭系统栏自动留白，防止横屏右侧导航栏挤窄 WebView 宽度
            window.setDecorFitsSystemWindows(false)
        }

        val attrs = window.attributes
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            attrs.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_ALWAYS
            attrs.fitInsetsTypes = 0
            attrs.isFitInsetsIgnoringVisibility = true
        } else {
            attrs.layoutInDisplayCutoutMode =
                WindowManager.LayoutParams.LAYOUT_IN_DISPLAY_CUTOUT_MODE_SHORT_EDGES
        }
        window.attributes = attrs
    }

    private fun applyImmersiveMode() {
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
            window.setDecorFitsSystemWindows(false)
            window.insetsController?.let { controller ->
                controller.hide(WindowInsets.Type.systemBars())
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
            setOnApplyWindowInsetsListener { view, insets ->
                // 副屏铺满整块物理屏：强制归零内边距并消费系统栏 Insets，避免横屏右侧留黑边
                if (view.paddingLeft != 0 || view.paddingTop != 0 || view.paddingRight != 0 || view.paddingBottom != 0) {
                    view.setPadding(0, 0, 0, 0)
                }
                if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.R) {
                    WindowInsets.CONSUMED
                } else {
                    @Suppress("DEPRECATION")
                    insets.consumeSystemWindowInsets()
                }
            }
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
                override fun shouldOverrideUrlLoading(view: WebView, request: WebResourceRequest): Boolean {
                    val uri = request.url
                    return !isLocalOrigin(uri.scheme, uri.host, uri.port)
                }

                override fun shouldInterceptRequest(
                    view: WebView?,
                    request: WebResourceRequest?
                ): WebResourceResponse? {
                    val uri = request?.url ?: return null
                    if (uri.scheme.equals("data", ignoreCase = true)) {
                        return null
                    }
                    if (!isLocalOrigin(uri.scheme, uri.host, uri.port)) {
                        return emptyResponse(403, "Forbidden")
                    }
                    val rawPath = uri.path?.trimStart('/').orEmpty()
                    val assetRel = if (rawPath.isEmpty()) "index.html" else rawPath
                    return serveOfflineAsset(assetRel)
                }
            }
        }

        // 连接成功或副屏休眠时隐藏状态提示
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

    private fun isLocalOrigin(scheme: String?, host: String?, port: Int): Boolean {
        return scheme.equals("http", ignoreCase = true) &&
            LOCAL_HOST.equals(host, ignoreCase = true) &&
            port == -1
    }

    private fun emptyResponse(statusCode: Int, reasonPhrase: String): WebResourceResponse {
        return WebResourceResponse(
            "text/plain",
            "utf-8",
            statusCode,
            reasonPhrase,
            emptyMap(),
            "".byteInputStream()
        )
    }

    private fun serveOfflineAsset(relativePath: String): WebResourceResponse {
        val clean = relativePath.trim('/')
        if ('\\' in clean || hasUnsafePathSegment(clean)) {
            return emptyResponse(403, "Forbidden")
        }
        val target = if (clean.isEmpty()) "index.html" else clean
        return try {
            val mime = guessMime(target)
            val encoding = if (isTextMime(mime)) "utf-8" else null
            WebResourceResponse(mime, encoding, assets.open("web/$target"))
        } catch (_: IOException) {
            emptyResponse(404, "Not Found")
        }
    }

    private fun hasUnsafePathSegment(path: String): Boolean {
        var start = 0
        while (start < path.length) {
            val slash = path.indexOf('/', start)
            val end = if (slash < 0) path.length else slash
            val len = end - start
            if (len == 1 && path[start] == '.') return true
            if (len == 2 && path[start] == '.' && path[start + 1] == '.') return true
            if (slash < 0) break
            start = slash + 1
        }
        return false
    }

    private fun isTextMime(mime: String): Boolean {
        return mime.startsWith("text/") ||
            mime == "application/javascript" ||
            mime == "application/json" ||
            mime == "image/svg+xml"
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

    private fun updateStatusCapsule(text: String = connectionHint) {
        connectionHint = text
        statusCapsule.text = text
        statusCapsule.visibility =
            if (isBtConnected || isUsbConnected || !isAwake) View.GONE else View.VISIBLE
    }

    private fun notifyBluetoothState() {
        if (isWebReady) {
            webView.evaluateJavascript("window.__dsbBluetooth && window.__dsbBluetooth($isBtConnected)", null)
        }
    }

    // 就绪事件、积压队列与实时帧都在主线程按到达顺序处理。
    private fun dispatchMessageToWeb(jsonLine: String) {
        mainHandler.post {
            if (isDestroyed || isFinishing || !isBtConnected) return@post
            if (isWebReady) {
                evalMessageOnMain(jsonLine)
            } else {
                if (pendingMessages.size >= 32) pendingMessages.removeFirst()
                pendingMessages.addLast(jsonLine)
            }
        }
    }

    private fun evalMessageOnMain(jsonLine: String) {
        val quoted = JSONObject.quote(jsonLine)
        webView.evaluateJavascript("window.__dsbOnMessage && window.__dsbOnMessage($quoted)", null)
    }

    private inner class NativeJsBridge {
        @JavascriptInterface
        fun onWebReady() {
            mainHandler.post {
                if (isDestroyed || isFinishing) return@post
                isWebReady = true
                notifyBluetoothState()
                while (pendingMessages.isNotEmpty()) evalMessageOnMain(pendingMessages.removeFirst())
                if (isBtConnected) btClient.requestSync()
            }
        }

        @JavascriptInterface
        fun onUsbConnection(connected: Boolean) {
            mainHandler.post {
                if (isDestroyed || isFinishing) return@post
                isUsbConnected = connected && !isBtConnected
                updateStatusCapsule()
            }
        }

        @JavascriptInterface
        fun requestSync() {
            btClient.requestSync()
        }

        @JavascriptInterface
        fun onScreenPower(awake: Boolean) {
            mainHandler.post {
                if (isDestroyed || isFinishing) return@post
                isAwake = awake
                updateStatusCapsule()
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
