package com.link.deskstatusbar

import android.annotation.SuppressLint
import android.app.Activity
import android.content.Intent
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
import android.webkit.WebResourceError
import android.webkit.WebResourceRequest
import android.webkit.WebResourceResponse
import android.webkit.WebSettings
import android.webkit.WebView
import android.webkit.WebViewClient
import android.widget.FrameLayout
import android.widget.TextView
import android.window.OnBackInvokedCallback
import android.window.OnBackInvokedDispatcher

/**
 * 超轻量桌面副屏全屏 WebView 壳：
 * - 直接继承原生 android.app.Activity，零第三方库依赖
 * - 强制横屏、沉浸式全屏（隐藏状态栏与导航条、铺满挖孔屏）、唤醒常亮
 * - 加载 http://127.0.0.1:8765/，PC 端未启动或断连时纯黑优雅等待并自动重试
 */
class MainActivity : Activity() {

    private lateinit var webView: WebView
    private lateinit var waitingCapsule: TextView

    private val mainHandler = Handler(Looper.getMainLooper())
    private var targetUrl: String = DEFAULT_URL
    private var isForeground: Boolean = false
    private var isPageLoaded: Boolean = false
    private var hasMainFrameError: Boolean = false
    private var retryScheduled: Boolean = false

    private val retryRunnable = Runnable {
        retryScheduled = false
        if (isForeground && !isPageLoaded) {
            loadTargetPage()
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        targetUrl = resolveTargetUrl(intent)

        configureWindow()
        setContentView(buildRootLayout())
        applyImmersiveMode()
        registerBackInterceptor()
    }

    override fun onNewIntent(intent: Intent) {
        super.onNewIntent(intent)
        setIntent(intent)
        val nextUrl = resolveTargetUrl(intent)
        if (nextUrl != targetUrl || !isPageLoaded) {
            targetUrl = nextUrl
            isPageLoaded = false
            loadTargetPage()
        }
    }

    override fun onStart() {
        super.onStart()
        isForeground = true
        webView.onResume()
        // 屏幕重新点亮或返回前台时，若尚未连上 PC 服务则立即重试一次
        if (!isPageLoaded) {
            cancelRetry()
            loadTargetPage()
        }
    }

    override fun onResume() {
        super.onResume()
        applyImmersiveMode()
    }

    override fun onStop() {
        super.onStop()
        isForeground = false
        cancelRetry()
        // 电脑锁屏触发手机熄屏后立即暂停 WebView 渲染与重试，实现 0 CPU 占用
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
        // 纯视觉只看不点副屏，拦截返回键防止误触退出
    }

    override fun onDestroy() {
        cancelRetry()
        (webView.parent as? ViewGroup)?.removeView(webView)
        webView.stopLoading()
        webView.clearHistory()
        webView.destroy()
        super.onDestroy()
    }

    private fun resolveTargetUrl(intent: Intent?): String {
        val custom = intent?.getStringExtra(EXTRA_URL)?.trim()
        return if (!custom.isNullOrEmpty()) custom else DEFAULT_URL
    }

    private fun configureWindow() {
        // 唤醒后保持屏幕常亮；PC 锁屏发送 KEYCODE_SLEEP 时系统仍会正常熄屏
        window.addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON)
        // 配合 PC 解锁 KEYCODE_WAKEUP 立刻亮屏直达状态条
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
                    // 拦截系统返回手势，保持常驻副屏不退出
                }
            )
        }
    }

    @SuppressLint("SetJavaScriptEnabled")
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
            visibility = View.INVISIBLE
            overScrollMode = View.OVER_SCROLL_NEVER
            isHorizontalScrollBarEnabled = false
            isVerticalScrollBarEnabled = false
            isLongClickable = false
            setOnLongClickListener { true }

            settings.apply {
                javaScriptEnabled = true
                domStorageEnabled = true
                // 禁用缓存，确保 PC 端前端迭代后重新加载立即生效，无需重装 APK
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

            webViewClient = object : WebViewClient() {
                override fun onPageStarted(
                    view: WebView?,
                    url: String?,
                    favicon: android.graphics.Bitmap?
                ) {
                    hasMainFrameError = false
                }

                override fun onReceivedError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    error: WebResourceError?
                ) {
                    if (request?.isForMainFrame == true) {
                        handleConnectionLost()
                    }
                }

                override fun onReceivedHttpError(
                    view: WebView?,
                    request: WebResourceRequest?,
                    errorResponse: WebResourceResponse?
                ) {
                    if (request?.isForMainFrame == true && (errorResponse?.statusCode ?: 0) >= 500) {
                        handleConnectionLost()
                    }
                }

                override fun onPageFinished(view: WebView?, url: String?) {
                    if (!hasMainFrameError) {
                        isPageLoaded = true
                        cancelRetry()
                        webView.visibility = View.VISIBLE
                        waitingCapsule.visibility = View.GONE
                    }
                }
            }
        }

        // 服务未启动或 USB adb reverse 未建立时的纯黑克制等待提示胶囊
        waitingCapsule = TextView(this).apply {
            text = "等待连接电脑端…"
            setTextColor(0x88F5F5F7.toInt())
            setTextSize(TypedValue.COMPLEX_UNIT_SP, 14f)
            gravity = Gravity.CENTER
            setPadding(dp(22), dp(12), dp(22), dp(12))
            background = GradientDrawable().apply {
                shape = GradientDrawable.RECTANGLE
                cornerRadius = dp(24).toFloat()
                setColor(0xFF141416.toInt())
                setStroke(dp(1), 0x14FFFFFF)
            }
        }

        val webParams = FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.MATCH_PARENT,
            ViewGroup.LayoutParams.MATCH_PARENT
        )
        val capsuleParams = FrameLayout.LayoutParams(
            ViewGroup.LayoutParams.WRAP_CONTENT,
            ViewGroup.LayoutParams.WRAP_CONTENT,
            Gravity.CENTER
        )

        root.addView(webView, webParams)
        root.addView(waitingCapsule, capsuleParams)
        return root
    }

    private fun loadTargetPage() {
        hasMainFrameError = false
        webView.stopLoading()
        webView.loadUrl(targetUrl)
    }

    private fun handleConnectionLost() {
        hasMainFrameError = true
        isPageLoaded = false
        // 隐藏系统默认白色错误页，展示纯黑等待胶囊
        webView.visibility = View.INVISIBLE
        waitingCapsule.visibility = View.VISIBLE
        scheduleRetry()
    }

    private fun scheduleRetry() {
        if (!isForeground || retryScheduled) return
        retryScheduled = true
        mainHandler.postDelayed(retryRunnable, RETRY_INTERVAL_MS)
    }

    private fun cancelRetry() {
        retryScheduled = false
        mainHandler.removeCallbacks(retryRunnable)
    }

    private fun dp(value: Int): Int {
        return TypedValue.applyDimension(
            TypedValue.COMPLEX_UNIT_DIP,
            value.toFloat(),
            resources.displayMetrics
        ).toInt()
    }

    companion object {
        private const val DEFAULT_URL = "http://127.0.0.1:8765/"
        private const val EXTRA_URL = "url"
        private const val RETRY_INTERVAL_MS = 2500L
    }
}
