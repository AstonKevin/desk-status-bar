import org.jetbrains.kotlin.gradle.dsl.JvmTarget

plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.link.deskstatusbar"
    compileSdk = 34

    defaultConfig {
        applicationId = "com.link.deskstatusbar"
        // 兼容 Android 9+，完美适配目标设备 TYH632M（Android 12 / API 31）
        minSdk = 28
        targetSdk = 34
        versionCode = 1
        versionName = "0.1.0"
    }

    // 关闭所有不需要的生成特性，进一步压榨 APK 体积
    buildFeatures {
        buildConfig = false
        viewBinding = false
        aidl = false
        renderScript = false
        resValues = false
        shaders = false
    }

    buildTypes {
        release {
            // 开启 R8 代码与资源极限压缩（目标 APK < 1 MB）
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            // 本地个人副屏自用：默认复用 debug 签名，assembleRelease 后可直接 adb install
            signingConfig = signingConfigs.getByName("debug")
        }
        debug {
            isMinifyEnabled = false
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlin {
        compilerOptions {
            jvmTarget.set(JvmTarget.JVM_17)
        }
    }

    // 剥离冗余元数据文件，进一步缩减体积
    packaging {
        resources {
            excludes += setOf(
                "META-INF/*.kotlin_module",
                "META-INF/AL2.0",
                "META-INF/LGPL2.1",
                "META-INF/versions/**",
                "kotlin/**",
                "DebugProbesKt.bin"
            )
        }
    }
}

// 严格零第三方 UI 库依赖（不引入 AppCompat / Material / Compose / AndroidX）
dependencies {
}
