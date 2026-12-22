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
        // 兼容 Android 9+，完美适配目标设备 TYH632M（Android 12 / API 31），按交付约定锁定 SDK 34
        minSdk = 28
        targetSdk = 34
        versionCode = 3
        versionName = "0.3.0"
    }

    sourceSets {
        getByName("main") {
            assets.srcDir(layout.buildDirectory.dir("generated/webAssets"))
        }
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
            // 开启 R8 代码与资源极限压缩
            isMinifyEnabled = true
            isShrinkResources = true
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
            // 本地个人副屏自用：默认复用 debug 签名，assembleRelease 后可直接 adb install
            signingConfig = signingConfigs.getByName("debug")
            vcsInfo {
                include = false
            }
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
                "kotlin-tooling-metadata.json",
                "DebugProbesKt.bin"
            )
        }
    }

    // 不打包依赖/版本控制元数据，避免泄露本地提交信息并节省体积
    dependenciesInfo {
        includeInApk = false
        includeInBundle = false
    }

    // 本项目按交付约定锁定 Android SDK 34（兼容 Android 9~14 与 TYH632M）
    lint {
        disable += "OldTargetApi"
    }
}

// 严格零第三方 UI 库依赖（不引入 AppCompat / Material / Compose / AndroidX）
dependencies {
}

// 打包前自动将 web-display/dist 离线同步至 APK 的 assets/web/ 目录
val webDist = rootProject.file("../web-display/dist")
val verifyWebDisplay by tasks.registering {
    doLast {
        val index = webDist.resolve("index.html")
        val hint = "请先执行 npm --prefix web-display run build 重新构建副屏"
        check(index.isFile) { "缺少副屏首页。$hint" }
        val assets = Regex("""(?:src|href)=["']([^"']+\.(?:js|css))["']""")
            .findAll(index.readText()).map { it.groupValues[1].removePrefix("./").trimStart('/') }.toList()
        check(assets.any { it.endsWith(".js") } && assets.any { it.endsWith(".css") }) { hint }
        assets.forEach { check(webDist.resolve(it).length() > 0) { "缺少副屏资源 $it。$hint" } }
        val publicDir = rootProject.file("../web-display/public")
        publicDir.walkTopDown().filter { it.isFile }.forEach { file ->
            val name = file.relativeTo(publicDir)
            check(webDist.resolve(name).length() == file.length()) { "副屏资源不完整 $name。$hint" }
        }
    }
}

val syncWebDisplayAssets by tasks.registering(Sync::class) {
    dependsOn(verifyWebDisplay)
    from(webDist)
    into(layout.buildDirectory.dir("generated/webAssets/web"))
}

tasks.named("preBuild") {
    dependsOn(syncWebDisplayAssets)
}
