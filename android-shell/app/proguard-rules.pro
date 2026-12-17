# R8 极致压缩规则：仅保留 Android 清单入口 Activity 与 WebView 原生桥接方法
-keep public class com.link.deskstatusbar.MainActivity
-keepattributes *Annotation*
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# 去除 Kotlin 调试断言与空检查字符串以缩小体积
-assumenosideeffects class kotlin.jvm.internal.Intrinsics {
    public static void checkNotNull(...);
    public static void checkNotNullParameter(...);
    public static void checkNotNullExpressionValue(...);
    public static void checkExpressionValueIsNotNull(...);
}
