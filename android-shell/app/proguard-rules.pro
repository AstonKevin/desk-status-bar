# R8 极致压缩规则：仅保留 Android 清单入口 Activity，其余交由 R8 全量裁剪
-keep public class com.link.deskstatusbar.MainActivity

# 去除 Kotlin 调试断言与空检查字符串以缩小体积
-assumenosideeffects class kotlin.jvm.internal.Intrinsics {
    public static void checkNotNull(...);
    public static void checkNotNullParameter(...);
    public static void checkNotNullExpressionValue(...);
    public static void checkExpressionValueIsNotNull(...);
}
