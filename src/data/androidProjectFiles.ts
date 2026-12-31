import { LANGUAGES } from './languages';
import type { KeyboardConfig } from '../types/keyboard';

export function buildConfigJsonString(config: KeyboardConfig): string {
  const topNumberMode = config.showNumberRow
    ? 'row'
    : config.showSymbolHints
      ? 'hints'
      : 'off';

  const safeConfig = {
    schemaVersion: 3,
    appName: 'My Keyboard',
    packageName: 'com.typecraft.ime',
    themeId: config.themeId,
    colors: config.colors,
    wallpaper: {
      presetId: 'none',
      hasCustomWallpaper: Boolean(config.backgroundImage),
      dimPercent: config.backgroundDim,
      blurRadius: config.backgroundBlur,
      fitMode: 'crop',
      version: 0,
    },
    layout: {
      keyHeightDp: config.keyHeight,
      keyWidthPercent: 100,
      keyRadiusDp: config.keyRadius,
      keyShape: config.keyShape,
      horizontalGapDp: config.horizontalGap,
      verticalGapDp: config.verticalGap,
      sideMarginDp: 2,
      bottomPaddingDp: config.bottomPadding,
      numberRowScalePercent: config.numberRowCompact ? 78 : 100,
      keyBorderWidthDp: config.keyBorderWidth,
      keyBorderStyle: 'solid',
      keyOpacityPercent: config.keyOpacity,
      keyShadow: config.keyShadow,
      keyShadowStrength: 55,
      keyShadowOffsetDp: 2,
      handedMode: config.handedMode,
      topNumberMode,
      showNumberRow: config.showNumberRow,
      numberRowCompact: config.numberRowCompact,
      showToolbar: config.showToolbar,
      toolbarHeightDp: 42,
      toolbarOpacityPercent: 100,
      showSymbolHints: config.showSymbolHints,
      showAllKeyHints: false,
      showKeyPopup: config.showKeyPopup,
      keyPressFlash: true,
      keyPressScale: true,
      showCommaKey: config.showCommaKey,
      showPeriodKey: config.showPeriodKey,
      showGlobeKey: config.showGlobeKey,
      showEmojiKey: config.showEmojiKey,
      spacebarLabelMode: config.spacebarLabelMode,
      spacebarGestureMode: config.spacebarGestureMode,
      longPressMs: config.longPressMs,
    },
    typography: {
      keycapFont: config.keycapFont,
      keyLabelSp: config.keyLabelSize,
      keyLabelBold: config.keyFontWeight >= 600,
      hintLabelSp: 9.5,
      hintPosition: 'right',
      textCaseMode: config.uppercaseKeys ? 'upper' : 'smart',
      keyLabelShadow: false,
      outputTextStyle: config.outputTextStyle,
      uppercaseKeys: config.uppercaseKeys,
    },
    gestures: {
      glideEnabled: config.glideEnabled,
      showGlideTrail: config.showGlideTrail,
      trailStyle: config.trailStyle,
      trailWidthDp: config.trailWidth,
      trailOpacityPercent: 90,
      trailFadeMs: config.trailFadeMs,
      autoSpaceAfterGlide: config.autoSpaceAfterGlide,
      swipeSpacebarCursor: config.swipeSpacebarCursor,
      swipeBackspaceDeleteWord: config.swipeBackspaceDeleteWord,
      autoCapitalize: config.autoCapitalize,
      doubleSpacePeriod: true,
    },
    feedback: {
      soundEnabled: config.soundProfile !== 'off',
      soundProfile: config.soundProfile === 'off' ? 'off' : 'click',
      soundVolumePercent: config.soundVolume,
      hapticDurationMs: config.hapticMs,
    },
    languages: {
      primaryLanguage: config.primaryLanguage,
      enabledLanguages: config.enabledLanguages,
      autoCorrect: config.autoCorrect,
      showPredictions: config.showPredictions,
      customWords: config.customWords.map((w) => ({
        word: w.word,
        language: w.language,
        shortcut: w.shortcut || null,
      })),
    },
  };
  return JSON.stringify(safeConfig, null, 2);
}

function buildMultilingualDictionaryJson(config: KeyboardConfig): string {
  const dict: Record<string, { name: string; nativeName: string; locale: string; words: string[]; bigrams: Record<string, string[]> }> = {};
  for (const [code, lang] of Object.entries(LANGUAGES)) {
    const customForLang = config.customWords
      .filter((cw) => cw.language === code && !cw.word.includes(' '))
      .map((cw) => cw.word);
    dict[code] = {
      name: lang.name,
      nativeName: lang.nativeName,
      locale: lang.speechLocale,
      words: Array.from(new Set([...customForLang, ...lang.words])),
      bigrams: lang.bigrams,
    };
  }
  return JSON.stringify(dict, null, 2);
}

export function generateAndroidProjectFiles(config: KeyboardConfig): Record<string, string> {
  const configJson = buildConfigJsonString(config);
  const dictJson = buildMultilingualDictionaryJson(config);

  const subtypesXml = Object.entries(LANGUAGES)
    .map(([code, lang]) => {
      return `    <subtype
        android:label="${lang.name} (${lang.nativeName})"
        android:imeSubtypeLocale="${lang.speechLocale.replace('-', '_')}"
        android:imeSubtypeMode="keyboard"
        android:imeSubtypeExtraValue="lang=${code}" />`;
    })
    .join('\n');

  return {
    'settings.gradle.kts': `pluginManagement {
    repositories {
        google()
        mavenCentral()
        gradlePluginPortal()
    }
}

dependencyResolutionManagement {
    repositoriesMode.set(RepositoriesMode.FAIL_ON_PROJECT_REPOS)
    repositories {
        google()
        mavenCentral()
    }
}

rootProject.name = "MyKeyboard"
include(":app")
`,

    'build.gradle.kts': `plugins {
    id("com.android.application") version "8.7.2" apply false
    id("org.jetbrains.kotlin.android") version "2.0.21" apply false
}
`,

    'gradle.properties': `org.gradle.jvmargs=-Xmx2048m -Dfile.encoding=UTF-8
android.useAndroidX=true
kotlin.code.style=official
android.nonTransitiveRClass=true
`,

    'app/build.gradle.kts': `plugins {
    id("com.android.application")
    id("org.jetbrains.kotlin.android")
}

android {
    namespace = "com.typecraft.ime"
    compileSdk = 35

    defaultConfig {
        applicationId = "com.typecraft.ime"
        minSdk = 24
        targetSdk = 35
        versionCode = 4
        versionName = "3.1.0"
    }

    buildTypes {
        release {
            isMinifyEnabled = false
            proguardFiles(
                getDefaultProguardFile("proguard-android-optimize.txt"),
                "proguard-rules.pro"
            )
        }
        debug {
            applicationIdSuffix = ".debug"
            isDebuggable = true
        }
    }

    compileOptions {
        sourceCompatibility = JavaVersion.VERSION_17
        targetCompatibility = JavaVersion.VERSION_17
    }

    kotlinOptions {
        jvmTarget = "17"
    }
}

dependencies {
    implementation("androidx.core:core-ktx:1.15.0")
    implementation("androidx.appcompat:appcompat:1.7.0")
    implementation("com.google.android.material:material:1.12.0")
}
`,

    'app/proguard-rules.pro': `-keep class com.typecraft.ime.** { *; }
`,

    'app/src/main/AndroidManifest.xml': `<?xml version="1.0" encoding="utf-8"?>
<manifest xmlns:android="http://schemas.android.com/apk/res/android">

    <uses-permission android:name="android.permission.RECORD_AUDIO" />
    <uses-permission android:name="android.permission.VIBRATE" />

    <application
        android:allowBackup="true"
        android:icon="@mipmap/ic_launcher"
        android:roundIcon="@mipmap/ic_launcher_round"
        android:label="@string/app_name"
        android:supportsRtl="true"
        android:theme="@style/Theme.TypeCraft">

        <activity
            android:name=".MainActivity"
            android:exported="true"
            android:windowSoftInputMode="adjustResize"
            android:label="@string/app_name">
            <intent-filter>
                <action android:name="android.intent.action.MAIN" />
                <category android:name="android.intent.category.LAUNCHER" />
            </intent-filter>
        </activity>

        <!-- FileProvider for sending real animated GIFs & PNG Stickers to WhatsApp/Instagram/Telegram -->
        <provider
            android:name="androidx.core.content.FileProvider"
            android:authorities="\${applicationId}.fileprovider"
            android:exported="false"
            android:grantUriPermissions="true">
            <meta-data
                android:name="android.support.FILE_PROVIDER_PATHS"
                android:resource="@xml/file_paths" />
        </provider>

        <!-- System Keyboard InputMethodService -->
        <service
            android:name=".TypeCraftIME"
            android:exported="true"
            android:label="@string/ime_name"
            android:permission="android.permission.BIND_INPUT_METHOD">
            <intent-filter>
                <action android:name="android.view.InputMethod" />
            </intent-filter>
            <meta-data
                android:name="android.view.im"
                android:resource="@xml/method" />
        </service>
    </application>
</manifest>
`,

    'app/src/main/res/xml/file_paths.xml': `<?xml version="1.0" encoding="utf-8"?>
<paths xmlns:android="http://schemas.android.com/apk/res/android">
    <cache-path name="gifs" path="gifs/" />
    <cache-path name="stickers" path="stickers/" />
    <files-path name="wallpapers" path="." />
</paths>
`,

    'app/src/main/res/xml/method.xml': `<?xml version="1.0" encoding="utf-8"?>
<input-method xmlns:android="http://schemas.android.com/apk/res/android"
    android:settingsActivity="com.typecraft.ime.MainActivity">
${subtypesXml}
</input-method>
`,

    'app/src/main/res/values/strings.xml': `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <string name="app_name">My Keyboard</string>
    <string name="ime_name">My Keyboard (MK)</string>
</resources>
`,

    'app/src/main/res/drawable/ic_launcher_background.xml': `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:fillColor="#08101F"
        android:pathData="M0,0h108v108h-108z" />
    <path
        android:fillColor="#112A54"
        android:fillAlpha="0.55"
        android:pathData="M54,10A44,44 0 1,1 53.9,10z" />
</vector>
`,

    'app/src/main/res/drawable/ic_launcher_foreground.xml': `<?xml version="1.0" encoding="utf-8"?>
<vector xmlns:android="http://schemas.android.com/apk/res/android"
    android:width="108dp"
    android:height="108dp"
    android:viewportWidth="108"
    android:viewportHeight="108">
    <path
        android:pathData="M24,74L24,34L33,34L44,54L55,34L64,34L64,74M69,34L69,74M69,55L86,34M74,49L87,74"
        android:strokeWidth="10"
        android:strokeColor="#2563EB"
        android:strokeAlpha="0.45"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:pathData="M24,74L24,34L33,34L44,54L55,34L64,34L64,74M69,34L69,74M69,55L86,34M74,49L87,74"
        android:strokeWidth="5.5"
        android:strokeColor="#38BDF8"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
    <path
        android:pathData="M24,74L24,34L33,34L44,54L55,34L64,34L64,74M69,34L69,74M69,55L86,34M74,49L87,74"
        android:strokeWidth="2.2"
        android:strokeColor="#E0F2FE"
        android:strokeLineCap="round"
        android:strokeLineJoin="round" />
</vector>
`,

    'app/src/main/res/mipmap-anydpi-v26/ic_launcher.xml': `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,

    'app/src/main/res/mipmap-anydpi-v26/ic_launcher_round.xml': `<?xml version="1.0" encoding="utf-8"?>
<adaptive-icon xmlns:android="http://schemas.android.com/apk/res/android">
    <background android:drawable="@drawable/ic_launcher_background" />
    <foreground android:drawable="@drawable/ic_launcher_foreground" />
</adaptive-icon>
`,

    'app/src/main/res/values/themes.xml': `<?xml version="1.0" encoding="utf-8"?>
<resources>
    <style name="Theme.TypeCraft" parent="Theme.Material3.DayNight.NoActionBar">
        <item name="colorPrimary">${config.colors.accentBg}</item>
    </style>
</resources>
`,

    'app/src/main/assets/typecraft_config.json': configJson,

    'app/src/main/assets/dictionaries.json': dictJson,

    'app/src/main/java/com/typecraft/ime/ThemeConfig.kt': `package com.typecraft.ime

import android.content.Context
import android.graphics.Color
import org.json.JSONArray
import org.json.JSONObject

data class ThemePreset(
    val id: String,
    val name: String,
    val canvasBg: Int,
    val keyBg: Int,
    val keyPressedBg: Int,
    val modifierBg: Int,
    val keyText: Int,
    val hintText: Int,
    val accentBg: Int,
    val accentText: Int,
    val toolbarBg: Int,
    val borderColor: Int,
    val trailColor: Int,
    val keyBorderWidthDp: Float,
    val keyShadow: Boolean
)

data class WallpaperPreset(
    val id: String,
    val name: String,
    val startHex: String,
    val endHex: String,
    val accentHex: String
)

data class ThemeConfig(
    val themeId: String,
    val canvasBg: Int,
    val keyBg: Int,
    val keyPressedBg: Int,
    val modifierBg: Int,
    val keyText: Int,
    val hintText: Int,
    val accentBg: Int,
    val accentText: Int,
    val toolbarBg: Int,
    val borderColor: Int,
    val trailColor: Int,
    // Wallpaper
    val wallpaperPresetId: String,
    val hasCustomWallpaper: Boolean,
    val wallpaperDimPercent: Int,
    val wallpaperBlurRadius: Int,
    val wallpaperFitMode: String,
    val wallpaperVersion: Long,
    // Key size & layout
    val keyHeightDp: Float,
    val keyWidthPercent: Int,
    val keyRadiusDp: Float,
    val keyShape: String,
    val horizontalGapDp: Float,
    val verticalGapDp: Float,
    val sideMarginDp: Float,
    val bottomPaddingDp: Float,
    val numberRowScalePercent: Int,
    // Key boundaries & shadows
    val keyBorderWidthDp: Float,
    val keyBorderStyle: String,
    val keyOpacityPercent: Int,
    val keyShadow: Boolean,
    val keyShadowStrength: Int,
    val keyShadowOffsetDp: Float,
    // Layout & bars
    val handedMode: String,
    val topNumberMode: String,
    val numberRowCompact: Boolean,
    val showToolbar: Boolean,
    val toolbarHeightDp: Int,
    val toolbarOpacityPercent: Int,
    val showAllKeyHints: Boolean,
    val showKeyPopup: Boolean,
    val keyPressFlash: Boolean,
    val keyPressScale: Boolean,
    val showCommaKey: Boolean,
    val showPeriodKey: Boolean,
    val showGlobeKey: Boolean,
    val showEmojiKey: Boolean,
    val spacebarLabelMode: String,
    val spacebarGestureMode: String,
    val longPressMs: Long,
    // Typography
    val keycapFont: String,
    val keyLabelSp: Float,
    val keyLabelBold: Boolean,
    val hintLabelSp: Float,
    val hintPosition: String,
    val textCaseMode: String,
    val keyLabelShadow: Boolean,
    val outputTextStyle: String,
    // Gestures & glide
    val glideEnabled: Boolean,
    val showGlideTrail: Boolean,
    val trailStyle: String,
    val trailWidthDp: Float,
    val trailOpacityPercent: Int,
    val trailFadeMs: Long,
    val autoSpaceAfterGlide: Boolean,
    val swipeSpacebarCursor: Boolean,
    val swipeBackspaceDeleteWord: Boolean,
    val autoCapitalize: Boolean,
    val doubleSpacePeriod: Boolean,
    // Sound & haptic
    val soundProfile: String,
    val soundVolumePercent: Int,
    val hapticDurationMs: Long,
    // Language & predictions
    val primaryLanguage: String,
    val enabledLanguages: List<String>,
    val autoCorrect: Boolean,
    val showPredictions: Boolean
) {
    val showNumberRow: Boolean get() = topNumberMode == "row"
    val showSymbolHints: Boolean get() = topNumberMode == "hints"
    val uppercaseKeys: Boolean get() = textCaseMode == "upper"
    val soundEnabled: Boolean get() = soundProfile != "off"

    fun applyPreset(preset: ThemePreset): ThemeConfig = copy(
        themeId = preset.id,
        canvasBg = preset.canvasBg,
        keyBg = preset.keyBg,
        keyPressedBg = preset.keyPressedBg,
        modifierBg = preset.modifierBg,
        keyText = preset.keyText,
        hintText = preset.hintText,
        accentBg = preset.accentBg,
        accentText = preset.accentText,
        toolbarBg = preset.toolbarBg,
        borderColor = preset.borderColor,
        trailColor = preset.trailColor,
        keyBorderWidthDp = preset.keyBorderWidthDp,
        keyShadow = preset.keyShadow
    )

    fun toJson(): String {
        val c = JSONObject().apply {
            put("canvasBg", colorToHex(canvasBg))
            put("keyBg", colorToHex(keyBg))
            put("keyPressedBg", colorToHex(keyPressedBg))
            put("modifierBg", colorToHex(modifierBg))
            put("keyText", colorToHex(keyText))
            put("hintText", colorToHex(hintText))
            put("accentBg", colorToHex(accentBg))
            put("accentText", colorToHex(accentText))
            put("toolbarBg", colorToHex(toolbarBg))
            put("borderColor", colorToHex(borderColor))
            put("trailColor", colorToHex(trailColor))
        }
        val wp = JSONObject().apply {
            put("presetId", wallpaperPresetId)
            put("hasCustomWallpaper", hasCustomWallpaper)
            put("dimPercent", wallpaperDimPercent)
            put("blurRadius", wallpaperBlurRadius)
            put("fitMode", wallpaperFitMode)
            put("version", wallpaperVersion)
        }
        val l = JSONObject().apply {
            put("keyHeightDp", keyHeightDp.toDouble())
            put("keyWidthPercent", keyWidthPercent)
            put("keyRadiusDp", keyRadiusDp.toDouble())
            put("keyShape", keyShape)
            put("horizontalGapDp", horizontalGapDp.toDouble())
            put("verticalGapDp", verticalGapDp.toDouble())
            put("sideMarginDp", sideMarginDp.toDouble())
            put("bottomPaddingDp", bottomPaddingDp.toDouble())
            put("numberRowScalePercent", numberRowScalePercent)
            put("keyBorderWidthDp", keyBorderWidthDp.toDouble())
            put("keyBorderStyle", keyBorderStyle)
            put("keyOpacityPercent", keyOpacityPercent)
            put("keyShadow", keyShadow)
            put("keyShadowStrength", keyShadowStrength)
            put("keyShadowOffsetDp", keyShadowOffsetDp.toDouble())
            put("handedMode", handedMode)
            put("topNumberMode", topNumberMode)
            put("showNumberRow", showNumberRow)
            put("numberRowCompact", numberRowCompact)
            put("showToolbar", showToolbar)
            put("toolbarHeightDp", toolbarHeightDp)
            put("toolbarOpacityPercent", toolbarOpacityPercent)
            put("showSymbolHints", showSymbolHints)
            put("showAllKeyHints", showAllKeyHints)
            put("showKeyPopup", showKeyPopup)
            put("keyPressFlash", keyPressFlash)
            put("keyPressScale", keyPressScale)
            put("showCommaKey", showCommaKey)
            put("showPeriodKey", showPeriodKey)
            put("showGlobeKey", showGlobeKey)
            put("showEmojiKey", showEmojiKey)
            put("spacebarLabelMode", spacebarLabelMode)
            put("spacebarGestureMode", spacebarGestureMode)
            put("longPressMs", longPressMs)
        }
        val t = JSONObject().apply {
            put("keycapFont", keycapFont)
            put("keyLabelSp", keyLabelSp.toDouble())
            put("keyLabelBold", keyLabelBold)
            put("hintLabelSp", hintLabelSp.toDouble())
            put("hintPosition", hintPosition)
            put("textCaseMode", textCaseMode)
            put("keyLabelShadow", keyLabelShadow)
            put("outputTextStyle", outputTextStyle)
            put("uppercaseKeys", uppercaseKeys)
        }
        val g = JSONObject().apply {
            put("glideEnabled", glideEnabled)
            put("showGlideTrail", showGlideTrail)
            put("trailStyle", trailStyle)
            put("trailWidthDp", trailWidthDp.toDouble())
            put("trailOpacityPercent", trailOpacityPercent)
            put("trailFadeMs", trailFadeMs)
            put("autoSpaceAfterGlide", autoSpaceAfterGlide)
            put("swipeSpacebarCursor", swipeSpacebarCursor)
            put("swipeBackspaceDeleteWord", swipeBackspaceDeleteWord)
            put("autoCapitalize", autoCapitalize)
            put("doubleSpacePeriod", doubleSpacePeriod)
        }
        val f = JSONObject().apply {
            put("soundEnabled", soundEnabled)
            put("soundProfile", soundProfile)
            put("soundVolumePercent", soundVolumePercent)
            put("hapticDurationMs", hapticDurationMs)
        }
        val langArr = JSONArray()
        enabledLanguages.forEach { langArr.put(it) }
        val lang = JSONObject().apply {
            put("primaryLanguage", primaryLanguage)
            put("enabledLanguages", langArr)
            put("autoCorrect", autoCorrect)
            put("showPredictions", showPredictions)
        }
        return JSONObject().apply {
            put("schemaVersion", 3)
            put("themeId", themeId)
            put("colors", c)
            put("wallpaper", wp)
            put("layout", l)
            put("typography", t)
            put("gestures", g)
            put("feedback", f)
            put("languages", lang)
        }.toString()
    }

    companion object {
        const val PREFS_NAME = "my_keyboard_prefs"
        private const val KEY_CONFIG_JSON = "saved_config_json"
        private const val KEY_CUSTOM_THEMES = "saved_custom_themes_json"

        val ALL_LANGUAGES = listOf(
            "en" to "English",
            "hi" to "Hindi",
            "es" to "Spanish",
            "fr" to "French",
            "de" to "German",
            "ar" to "Arabic",
            "pt" to "Portuguese",
            "ja" to "Japanese"
        )

        val PRESETS = listOf(
            ThemePreset(
                id = "obsidian-slate", name = "Obsidian",
                canvasBg = Color.parseColor("#12161D"), keyBg = Color.parseColor("#232A36"),
                keyPressedBg = Color.parseColor("#374254"), modifierBg = Color.parseColor("#1A2029"),
                keyText = Color.parseColor("#F1F5F9"), hintText = Color.parseColor("#8A96A8"),
                accentBg = Color.parseColor("#2563EB"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#0E1218"), borderColor = Color.parseColor("#313B4B"),
                trailColor = Color.parseColor("#60A5FA"), keyBorderWidthDp = 1f, keyShadow = true
            ),
            ThemePreset(
                id = "chalk-minimal", name = "Chalk",
                canvasBg = Color.parseColor("#E6E9EE"), keyBg = Color.parseColor("#FFFFFF"),
                keyPressedBg = Color.parseColor("#DCE2EB"), modifierBg = Color.parseColor("#D4DAE3"),
                keyText = Color.parseColor("#111827"), hintText = Color.parseColor("#64748B"),
                accentBg = Color.parseColor("#111827"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#EEF0F4"), borderColor = Color.parseColor("#CBD2DC"),
                trailColor = Color.parseColor("#2563EB"), keyBorderWidthDp = 0.5f, keyShadow = true
            ),
            ThemePreset(
                id = "arctic-frost", name = "Arctic",
                canvasBg = Color.parseColor("#DFEBF4"), keyBg = Color.parseColor("#F6FAFD"),
                keyPressedBg = Color.parseColor("#CBE0F0"), modifierBg = Color.parseColor("#C4D9EA"),
                keyText = Color.parseColor("#0E2439"), hintText = Color.parseColor("#4F6D87"),
                accentBg = Color.parseColor("#0284C7"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#EAF3FA"), borderColor = Color.parseColor("#BDD5E8"),
                trailColor = Color.parseColor("#0284C7"), keyBorderWidthDp = 1f, keyShadow = false
            ),
            ThemePreset(
                id = "forest-moss", name = "Forest",
                canvasBg = Color.parseColor("#131A16"), keyBg = Color.parseColor("#202B24"),
                keyPressedBg = Color.parseColor("#314237"), modifierBg = Color.parseColor("#18211C"),
                keyText = Color.parseColor("#ECF3EE"), hintText = Color.parseColor("#87A090"),
                accentBg = Color.parseColor("#16A34A"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#0F1512"), borderColor = Color.parseColor("#2D3D33"),
                trailColor = Color.parseColor("#4ADE80"), keyBorderWidthDp = 1f, keyShadow = true
            ),
            ThemePreset(
                id = "sunset-copper", name = "Sunset",
                canvasBg = Color.parseColor("#1E1513"), keyBg = Color.parseColor("#2E211D"),
                keyPressedBg = Color.parseColor("#46322C"), modifierBg = Color.parseColor("#251A17"),
                keyText = Color.parseColor("#FBF1ED"), hintText = Color.parseColor("#B79388"),
                accentBg = Color.parseColor("#EA580C"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#17100E"), borderColor = Color.parseColor("#422E28"),
                trailColor = Color.parseColor("#FB923C"), keyBorderWidthDp = 1f, keyShadow = true
            ),
            ThemePreset(
                id = "midnight-indigo", name = "Indigo",
                canvasBg = Color.parseColor("#121324"), keyBg = Color.parseColor("#1F223D"),
                keyPressedBg = Color.parseColor("#32365E"), modifierBg = Color.parseColor("#181A30"),
                keyText = Color.parseColor("#EEF0FF"), hintText = Color.parseColor("#8E93C4"),
                accentBg = Color.parseColor("#4F46E5"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#0E0F1D"), borderColor = Color.parseColor("#2E3257"),
                trailColor = Color.parseColor("#818CF8"), keyBorderWidthDp = 1f, keyShadow = true
            ),
            ThemePreset(
                id = "paper-warm", name = "Paper",
                canvasBg = Color.parseColor("#EAE4DA"), keyBg = Color.parseColor("#FAF7F2"),
                keyPressedBg = Color.parseColor("#DFD6C7"), modifierBg = Color.parseColor("#D8CEBD"),
                keyText = Color.parseColor("#2A251D"), hintText = Color.parseColor("#756C5E"),
                accentBg = Color.parseColor("#B45309"), accentText = Color.parseColor("#FFFFFF"),
                toolbarBg = Color.parseColor("#F2EDE4"), borderColor = Color.parseColor("#CFC4B2"),
                trailColor = Color.parseColor("#D97706"), keyBorderWidthDp = 1f, keyShadow = true
            ),
            ThemePreset(
                id = "carbon-amber", name = "Carbon",
                canvasBg = Color.parseColor("#0D0E10"), keyBg = Color.parseColor("#1A1C20"),
                keyPressedBg = Color.parseColor("#2C3038"), modifierBg = Color.parseColor("#141518"),
                keyText = Color.parseColor("#F5F5F4"), hintText = Color.parseColor("#9CA3AF"),
                accentBg = Color.parseColor("#D97706"), accentText = Color.parseColor("#0B0C0E"),
                toolbarBg = Color.parseColor("#090A0B"), borderColor = Color.parseColor("#2A2D34"),
                trailColor = Color.parseColor("#FBBF24"), keyBorderWidthDp = 1f, keyShadow = false
            )
        )

        val WALLPAPER_PRESETS = listOf(
            WallpaperPreset("none", "None", "#12161D", "#12161D", "#2563EB"),
            WallpaperPreset("aurora", "Aurora", "#0B122B", "#0E4D64", "#22D3EE"),
            WallpaperPreset("cyber", "Cyber", "#140A26", "#2E0F4E", "#EC4899"),
            WallpaperPreset("sunset", "Sunset", "#2B102F", "#C2410C", "#FBBF24"),
            WallpaperPreset("ocean", "Ocean", "#07192F", "#0369A1", "#38BDF8"),
            WallpaperPreset("emerald", "Emerald", "#071F17", "#0F766E", "#34D399"),
            WallpaperPreset("rose", "Rose", "#2D0E1E", "#9D174D", "#FB7185"),
            WallpaperPreset("gold", "Gold", "#121212", "#451A03", "#F59E0B")
        )

        val COLOR_SWATCHES = listOf(
            "#000000", "#0D0E10", "#12161D", "#1E293B", "#334155", "#64748B",
            "#CBD5E1", "#F1F5F9", "#FFFFFF", "#2563EB", "#06B6D4", "#38BDF8",
            "#16A34A", "#22C55E", "#EAB308", "#F97316", "#EF4444", "#EC4899",
            "#8B5CF6", "#4F46E5"
        )

        fun colorToHex(color: Int): String = String.format("#%06X", 0xFFFFFF and color)

        fun safeColor(str: String?, fallback: Int): Int {
            return try {
                if (str.isNullOrBlank()) fallback else Color.parseColor(str.trim())
            } catch (_: Exception) {
                fallback
            }
        }

        private fun safeColorHex(str: String?, fallback: String): Int = safeColor(str, Color.parseColor(fallback))

        fun load(context: Context): ThemeConfig {
            val prefs = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
            val saved = prefs.getString(KEY_CONFIG_JSON, null)
            if (!saved.isNullOrBlank()) {
                try {
                    return parseJson(JSONObject(saved))
                } catch (_: Exception) {}
            }
            return loadFromAssets(context)
        }

        fun save(context: Context, config: ThemeConfig) {
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit()
                .putString(KEY_CONFIG_JSON, config.toJson())
                .apply()
        }

        fun saveCustomTheme(context: Context, name: String, config: ThemeConfig) {
            val clean = name.trim().ifEmpty { "Custom" }
            val list = loadCustomThemes(context).toMutableList()
            list.removeAll { it.name.equals(clean, ignoreCase = true) }
            list.add(0, ThemePreset(
                id = "custom-\${clean.lowercase().replace(' ', '-')}",
                name = clean,
                canvasBg = config.canvasBg,
                keyBg = config.keyBg,
                keyPressedBg = config.keyPressedBg,
                modifierBg = config.modifierBg,
                keyText = config.keyText,
                hintText = config.hintText,
                accentBg = config.accentBg,
                accentText = config.accentText,
                toolbarBg = config.toolbarBg,
                borderColor = config.borderColor,
                trailColor = config.trailColor,
                keyBorderWidthDp = config.keyBorderWidthDp,
                keyShadow = config.keyShadow
            ))
            val arr = JSONArray()
            list.take(6).forEach { p ->
                arr.put(JSONObject().apply {
                    put("id", p.id); put("name", p.name)
                    put("canvasBg", colorToHex(p.canvasBg))
                    put("keyBg", colorToHex(p.keyBg))
                    put("keyPressedBg", colorToHex(p.keyPressedBg))
                    put("modifierBg", colorToHex(p.modifierBg))
                    put("keyText", colorToHex(p.keyText))
                    put("hintText", colorToHex(p.hintText))
                    put("accentBg", colorToHex(p.accentBg))
                    put("accentText", colorToHex(p.accentText))
                    put("toolbarBg", colorToHex(p.toolbarBg))
                    put("borderColor", colorToHex(p.borderColor))
                    put("trailColor", colorToHex(p.trailColor))
                    put("borderW", p.keyBorderWidthDp.toDouble())
                    put("shadow", p.keyShadow)
                })
            }
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit().putString(KEY_CUSTOM_THEMES, arr.toString()).apply()
        }

        fun loadCustomThemes(context: Context): List<ThemePreset> {
            val raw = context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .getString(KEY_CUSTOM_THEMES, null) ?: return emptyList()
            return try {
                val arr = JSONArray(raw)
                val out = mutableListOf<ThemePreset>()
                for (i in 0 until arr.length()) {
                    val o = arr.getJSONObject(i)
                    out.add(ThemePreset(
                        id = o.optString("id", "custom-\$i"),
                        name = o.optString("name", "Custom"),
                        canvasBg = safeColorHex(o.optString("canvasBg"), "#12161D"),
                        keyBg = safeColorHex(o.optString("keyBg"), "#232A36"),
                        keyPressedBg = safeColorHex(o.optString("keyPressedBg"), "#374254"),
                        modifierBg = safeColorHex(o.optString("modifierBg"), "#1A2029"),
                        keyText = safeColorHex(o.optString("keyText"), "#F1F5F9"),
                        hintText = safeColorHex(o.optString("hintText"), "#8A96A8"),
                        accentBg = safeColorHex(o.optString("accentBg"), "#2563EB"),
                        accentText = safeColorHex(o.optString("accentText"), "#FFFFFF"),
                        toolbarBg = safeColorHex(o.optString("toolbarBg"), "#0E1218"),
                        borderColor = safeColorHex(o.optString("borderColor"), "#313B4B"),
                        trailColor = safeColorHex(o.optString("trailColor"), "#60A5FA"),
                        keyBorderWidthDp = o.optDouble("borderW", 1.0).toFloat(),
                        keyShadow = o.optBoolean("shadow", true)
                    ))
                }
                out
            } catch (_: Exception) {
                emptyList()
            }
        }

        fun deleteCustomTheme(context: Context, name: String) {
            val list = loadCustomThemes(context).filterNot { it.name == name }
            val arr = JSONArray()
            list.forEach { p ->
                arr.put(JSONObject().apply {
                    put("id", p.id); put("name", p.name)
                    put("canvasBg", colorToHex(p.canvasBg))
                    put("keyBg", colorToHex(p.keyBg))
                    put("keyPressedBg", colorToHex(p.keyPressedBg))
                    put("modifierBg", colorToHex(p.modifierBg))
                    put("keyText", colorToHex(p.keyText))
                    put("hintText", colorToHex(p.hintText))
                    put("accentBg", colorToHex(p.accentBg))
                    put("accentText", colorToHex(p.accentText))
                    put("toolbarBg", colorToHex(p.toolbarBg))
                    put("borderColor", colorToHex(p.borderColor))
                    put("trailColor", colorToHex(p.trailColor))
                    put("borderW", p.keyBorderWidthDp.toDouble())
                    put("shadow", p.keyShadow)
                })
            }
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit().putString(KEY_CUSTOM_THEMES, arr.toString()).apply()
        }

        fun resetToAssetDefaults(context: Context): ThemeConfig {
            context.getSharedPreferences(PREFS_NAME, Context.MODE_PRIVATE)
                .edit().remove(KEY_CONFIG_JSON).apply()
            return loadFromAssets(context)
        }

        fun loadFromAssets(context: Context): ThemeConfig {
            val raw = context.assets.open("typecraft_config.json").bufferedReader().use { it.readText() }
            return parseJson(JSONObject(raw))
        }

        private fun parseJson(json: JSONObject): ThemeConfig {
            val c = json.optJSONObject("colors") ?: JSONObject()
            val wp = json.optJSONObject("wallpaper") ?: JSONObject()
            val l = json.optJSONObject("layout") ?: JSONObject()
            val t = json.optJSONObject("typography") ?: JSONObject()
            val g = json.optJSONObject("gestures") ?: JSONObject()
            val f = json.optJSONObject("feedback") ?: JSONObject()
            val lang = json.optJSONObject("languages") ?: JSONObject()

            val showNum = l.optBoolean("showNumberRow", true)
            val showHints = l.optBoolean("showSymbolHints", true)
            val topMode = l.optString(
                "topNumberMode",
                when { showNum -> "row"; showHints -> "hints"; else -> "off" }
            )

            val langArr = lang.optJSONArray("enabledLanguages")
            val enabledList = mutableListOf<String>()
            if (langArr != null) {
                for (i in 0 until langArr.length()) {
                    val code = langArr.optString(i, "")
                    if (code.isNotBlank() && !enabledList.contains(code)) enabledList.add(code)
                }
            }
            if (enabledList.isEmpty()) enabledList.addAll(listOf("en", "hi", "es"))
            val primary = lang.optString("primaryLanguage", enabledList.first())
            if (!enabledList.contains(primary)) enabledList.add(0, primary)

            val upperOld = t.optBoolean("uppercaseKeys", false)
            val caseMode = t.optString("textCaseMode", if (upperOld) "upper" else "smart")
            val soundProfile = f.optString("soundProfile", if (f.optBoolean("soundEnabled", true)) "click" else "off")

            return ThemeConfig(
                themeId = json.optString("themeId", "obsidian-slate"),
                canvasBg = safeColorHex(c.optString("canvasBg"), "#12161D"),
                keyBg = safeColorHex(c.optString("keyBg"), "#232A36"),
                keyPressedBg = safeColorHex(c.optString("keyPressedBg"), "#374254"),
                modifierBg = safeColorHex(c.optString("modifierBg"), "#1A2029"),
                keyText = safeColorHex(c.optString("keyText"), "#F1F5F9"),
                hintText = safeColorHex(c.optString("hintText"), "#8A96A8"),
                accentBg = safeColorHex(c.optString("accentBg"), "#2563EB"),
                accentText = safeColorHex(c.optString("accentText"), "#FFFFFF"),
                toolbarBg = safeColorHex(c.optString("toolbarBg"), "#0E1218"),
                borderColor = safeColorHex(c.optString("borderColor"), "#313B4B"),
                trailColor = safeColorHex(c.optString("trailColor"), "#60A5FA"),
                wallpaperPresetId = wp.optString("presetId", "none"),
                hasCustomWallpaper = wp.optBoolean("hasCustomWallpaper", false),
                wallpaperDimPercent = wp.optInt("dimPercent", 40).coerceIn(0, 90),
                wallpaperBlurRadius = wp.optInt("blurRadius", 0).coerceIn(0, 20),
                wallpaperFitMode = wp.optString("fitMode", "crop"),
                wallpaperVersion = wp.optLong("version", 0L),
                keyHeightDp = l.optDouble("keyHeightDp", 48.0).toFloat().coerceIn(34f, 72f),
                keyWidthPercent = l.optInt("keyWidthPercent", 100).coerceIn(80, 100),
                keyRadiusDp = l.optDouble("keyRadiusDp", 8.0).toFloat().coerceIn(0f, 26f),
                keyShape = l.optString("keyShape", "rounded"),
                horizontalGapDp = l.optDouble("horizontalGapDp", 5.0).toFloat().coerceIn(0f, 14f),
                verticalGapDp = l.optDouble("verticalGapDp", 7.0).toFloat().coerceIn(0f, 16f),
                sideMarginDp = l.optDouble("sideMarginDp", 2.0).toFloat().coerceIn(0f, 24f),
                bottomPaddingDp = l.optDouble("bottomPaddingDp", 10.0).toFloat().coerceIn(0f, 36f),
                numberRowScalePercent = l.optInt("numberRowScalePercent", if (l.optBoolean("numberRowCompact", true)) 78 else 100).coerceIn(60, 110),
                keyBorderWidthDp = l.optDouble("keyBorderWidthDp", 1.0).toFloat().coerceIn(0f, 4f),
                keyBorderStyle = l.optString("keyBorderStyle", "solid"),
                keyOpacityPercent = l.optInt("keyOpacityPercent", 96).coerceIn(0, 100),
                keyShadow = l.optBoolean("keyShadow", true),
                keyShadowStrength = l.optInt("keyShadowStrength", 55).coerceIn(0, 100),
                keyShadowOffsetDp = l.optDouble("keyShadowOffsetDp", 2.0).toFloat().coerceIn(0f, 6f),
                handedMode = l.optString("handedMode", "full"),
                topNumberMode = if (topMode in listOf("row", "hints", "off")) topMode else "row",
                numberRowCompact = l.optBoolean("numberRowCompact", true),
                showToolbar = l.optBoolean("showToolbar", true),
                toolbarHeightDp = l.optInt("toolbarHeightDp", 42).coerceIn(32, 56),
                toolbarOpacityPercent = l.optInt("toolbarOpacityPercent", 100).coerceIn(0, 100),
                showAllKeyHints = l.optBoolean("showAllKeyHints", false),
                showKeyPopup = l.optBoolean("showKeyPopup", true),
                keyPressFlash = l.optBoolean("keyPressFlash", true),
                keyPressScale = l.optBoolean("keyPressScale", true),
                showCommaKey = l.optBoolean("showCommaKey", true),
                showPeriodKey = l.optBoolean("showPeriodKey", true),
                showGlobeKey = l.optBoolean("showGlobeKey", true),
                showEmojiKey = l.optBoolean("showEmojiKey", false),
                spacebarLabelMode = l.optString("spacebarLabelMode", "language"),
                spacebarGestureMode = l.optString("spacebarGestureMode", "cursor"),
                longPressMs = l.optLong("longPressMs", 320L).coerceIn(160L, 700L),
                keycapFont = t.optString("keycapFont", "dm-sans"),
                keyLabelSp = t.optDouble("keyLabelSp", 16.0).toFloat().coerceIn(11f, 26f),
                keyLabelBold = t.optBoolean("keyLabelBold", false),
                hintLabelSp = t.optDouble("hintLabelSp", 9.5).toFloat().coerceIn(7f, 14f),
                hintPosition = t.optString("hintPosition", "right"),
                textCaseMode = caseMode,
                keyLabelShadow = t.optBoolean("keyLabelShadow", false),
                outputTextStyle = t.optString("outputTextStyle", "normal"),
                glideEnabled = g.optBoolean("glideEnabled", true),
                showGlideTrail = g.optBoolean("showGlideTrail", true),
                trailStyle = g.optString("trailStyle", "glow"),
                trailWidthDp = g.optDouble("trailWidthDp", 5.0).toFloat().coerceIn(2f, 14f),
                trailOpacityPercent = g.optInt("trailOpacityPercent", 90).coerceIn(25, 100),
                trailFadeMs = g.optLong("trailFadeMs", 420L),
                autoSpaceAfterGlide = g.optBoolean("autoSpaceAfterGlide", true),
                swipeSpacebarCursor = g.optBoolean("swipeSpacebarCursor", true),
                swipeBackspaceDeleteWord = g.optBoolean("swipeBackspaceDeleteWord", true),
                autoCapitalize = g.optBoolean("autoCapitalize", true),
                doubleSpacePeriod = g.optBoolean("doubleSpacePeriod", true),
                soundProfile = soundProfile,
                soundVolumePercent = f.optInt("soundVolumePercent", 65).coerceIn(0, 100),
                hapticDurationMs = f.optLong("hapticDurationMs", 12L).coerceIn(0L, 60L),
                primaryLanguage = primary,
                enabledLanguages = enabledList,
                autoCorrect = lang.optBoolean("autoCorrect", true),
                showPredictions = lang.optBoolean("showPredictions", true)
            )
        }
    }
}
`,

    'app/src/main/java/com/typecraft/ime/UnicodeStyler.kt': `package com.typecraft.ime

data class StyleOption(val id: String, val name: String, val preview: String)

object UnicodeStyler {
    val STYLES = listOf(
        StyleOption("normal", "Normal", "Hello"),
        StyleOption("sans-bold", "Bold", "𝗛𝗲𝗹𝗹𝗼"),
        StyleOption("sans-italic", "Italic", "𝘏𝘦𝘭𝘭𝘰"),
        StyleOption("serif-bold", "Serif", "𝐇𝐞𝐥𝐥𝐨"),
        StyleOption("script", "Script", "ℋℯ𝓁𝓁ℴ"),
        StyleOption("double-struck", "Double", "ℍ𝕖𝕝𝕝𝕠"),
        StyleOption("monospace", "Mono", "𝙷𝚎𝚕𝚕𝚘"),
        StyleOption("small-caps", "Small Caps", "ʜᴇʟʟᴏ"),
        StyleOption("fullwidth", "Fullwidth", "Ｈｅｌｌｏ"),
        StyleOption("fraktur", "Gothic", "𝕳𝖊𝖑𝖑𝖔")
    )

    private val smallCaps = mapOf(
        'a' to "ᴀ", 'b' to "ʙ", 'c' to "ᴄ", 'd' to "ᴅ", 'e' to "ᴇ", 'f' to "ғ",
        'g' to "ɢ", 'h' to "ʜ", 'i' to "ɪ", 'j' to "ᴊ", 'k' to "ᴋ", 'l' to "ʟ",
        'm' to "ᴍ", 'n' to "ɴ", 'o' to "ᴏ", 'p' to "ᴘ", 'q' to "ǫ", 'r' to "ʀ",
        's' to "s", 't' to "ᴛ", 'u' to "ᴜ", 'v' to "ᴠ", 'w' to "ᴡ", 'x' to "x",
        'y' to "ʏ", 'z' to "ᴢ"
    )

    private val scriptOverrides = mapOf(
        'B' to "ℬ", 'E' to "ℰ", 'F' to "ℱ", 'H' to "ℋ", 'I' to "ℐ", 'L' to "ℒ",
        'M' to "ℳ", 'R' to "ℛ", 'e' to "ℯ", 'g' to "ℊ", 'o' to "ℴ"
    )

    private val doubleOverrides = mapOf(
        'C' to "ℂ", 'H' to "ℍ", 'N' to "ℕ", 'P' to "ℙ", 'Q' to "ℚ", 'R' to "ℝ", 'Z' to "ℤ"
    )

    private fun mapRange(
        input: String,
        upperStart: Int,
        lowerStart: Int,
        digitStart: Int? = null,
        overrides: Map<Char, String> = emptyMap()
    ): String {
        val sb = StringBuilder()
        for (ch in input) {
            val ov = overrides[ch]
            if (ov != null) sb.append(ov)
            else if (ch in 'A'..'Z') sb.appendCodePoint(upperStart + (ch - 'A'))
            else if (ch in 'a'..'z') sb.appendCodePoint(lowerStart + (ch - 'a'))
            else if (digitStart != null && ch in '0'..'9') sb.appendCodePoint(digitStart + (ch - '0'))
            else sb.append(ch)
        }
        return sb.toString()
    }

    fun transform(text: String, styleId: String): String {
        if (text.isEmpty() || styleId == "normal") return text
        return when (styleId) {
            "sans-bold" -> mapRange(text, 0x1D5D4, 0x1D5EE, 0x1D7EC)
            "sans-italic" -> mapRange(text, 0x1D608, 0x1D622)
            "serif-bold" -> mapRange(text, 0x1D400, 0x1D41A, 0x1D7CE)
            "script" -> mapRange(text, 0x1D49C, 0x1D4B6, null, scriptOverrides)
            "double-struck" -> mapRange(text, 0x1D538, 0x1D552, 0x1D7D8, doubleOverrides)
            "monospace" -> mapRange(text, 0x1D670, 0x1D68A, 0x1D7F6)
            "fraktur" -> mapRange(text, 0x1D56C, 0x1D586)
            "small-caps" -> buildString { for (ch in text) append(smallCaps[ch.lowercaseChar()] ?: ch.toString()) }
            "fullwidth" -> buildString {
                for (ch in text) {
                    when {
                        ch == ' ' -> append('\u3000')
                        ch.code in 33..126 -> appendCodePoint(0xFF01 + (ch.code - 33))
                        else -> append(ch)
                    }
                }
            }
            else -> text
        }
    }

    fun cycleNext(current: String): String {
        val idx = STYLES.indexOfFirst { it.id == current }.coerceAtLeast(0)
        return STYLES[(idx + 1) % STYLES.size].id
    }

    fun displayName(styleId: String): String = STYLES.firstOrNull { it.id == styleId }?.name ?: "Normal"
}
`,

    'app/src/main/java/com/typecraft/ime/EmojiData.kt': `package com.typecraft.ime

import android.content.Context

data class EmojiCategory(val id: String, val icon: String, val label: String, val emojis: List<String>)
data class StickerItem(val id: String, val emoji: String, val title: String, val text: String, val bgHex: String, val bg2Hex: String)
data class GifReaction(
    val id: String,
    val emoji: String,
    val label: String,
    val payload: String,
    val bgHex: String,
    val bg2Hex: String,
    val anim: String,
    val category: String,
    val keywords: String
)

object EmojiData {
    private const val KEY_RECENTS = "recent_emojis"

    val CATEGORIES = listOf(
        EmojiCategory(
            "smileys", "😀", "Smileys",
            listOf(
                "😀","😃","😄","😁","😆","😅","🤣","😂","🙂","🙃","😉","😊","😇","🥰","😍","🤩",
                "😘","😗","😚","😋","😛","😜","🤪","😝","🤑","🤗","🤭","🤫","🤔","🤐","🤨","😐",
                "😑","😶","😏","😒","🙄","😬","😌","😔","😪","🤤","😴","😷","🤒","🤕","🤢","🤮",
                "🤧","🥵","🥶","🥴","😵","🤯","🤠","🥳","🥸","😎","🤓","🧐","😕","😟","🙁","😮",
                "😯","😲","😳","🥺","😦","😧","😨","😰","😥","😢","😭","😱","😖","😣","😞","😓",
                "😩","😫","🥱","😤","😡","😠","🤬","😈","👿","💀","☠️","💩","🤡","👻","👽","🤖",
                "❤️","🧡","💛","💚","💙","💜","🖤","🤍","🤎","💔","❣️","💕","💞","💓","💗","💖",
                "💘","💝","💟","🔥","✨","⭐","🌟","💫","💥","💯","💢","💦","💨","💤"
            )
        ),
        EmojiCategory(
            "people", "👍", "Gestures",
            listOf(
                "👋","🤚","🖐️","✋","🖖","👌","🤌","🤏","✌️","🤞","🤟","🤘","🤙","👈","👉","👆",
                "👇","☝️","👍","👎","✊","👊","🤛","🤜","👏","🙌","👐","🤲","🤝","🙏","✍️","💪",
                "🦾","🦵","🦶","👂","👃","🧠","👀","👁️","👅","👄","👶","👦","👧","👨","👩","🧑",
                "👴","👵","🙋","💁","🙅","🙆","🤦","🤷","🙇","💃","🕺","🏃","🚶","🧘"
            )
        ),
        EmojiCategory(
            "animals", "🐶", "Animals",
            listOf(
                "🐶","🐱","🐭","🐹","🐰","🦊","🐻","🐼","🐨","🐯","🦁","🐮","🐷","🐸","🐵","🙈",
                "🙉","🙊","🐔","🐧","🐦","🐤","🦆","🦅","🦉","🦇","🐺","🐗","🐴","🦄","🐝","🦋",
                "🐌","🐞","🐢","🐍","🦎","🦖","🦕","🐙","🦑","🦐","🦀","🐡","🐠","🐟","🐬","🐳",
                "🦈","🐊","🐘","🦒","🦓","🐎","🐕","🐈","🐓","🦚","🦜","🌸","🌺","🌻","🌹","🌷",
                "🌼","🌱","🌲","🌳","🌴","🌵","🍀","🍁","🍂","🍃","☀️","🌙","⭐","☁️","🌧️","⛈️","🌈"
            )
        ),
        EmojiCategory(
            "food", "🍕", "Food",
            listOf(
                "🍎","🍐","🍊","🍋","🍌","🍉","🍇","🍓","🫐","🍈","🍒","🍑","🥭","🍍","🥥","🥝",
                "🍅","🍆","🥑","🥦","🥬","🥒","🌶️","🌽","🥕","🧄","🧅","🥔","🥐","🍞","🥖","🧀",
                "🥚","🍳","🥞","🧇","🥓","🥩","🍗","🍖","🌭","🍔","🍟","🍕","🥪","🌮","🌯","🥗",
                "🍜","🍝","🍣","🍱","🍛","🍚","🍙","🥟","🍦","🍧","🍨","🍩","🍪","🎂","🍰","🧁",
                "🍫","🍬","🍭","☕","🍵","🧋","🥤","🧃","🍺","🍻","🥂","🍷","🍸","🍹"
            )
        ),
        EmojiCategory(
            "travel", "🚀", "Travel",
            listOf(
                "🚗","🚕","🚙","🚌","🚎","🏎️","🚓","🚑","🚒","🚐","🚚","🚜","🛵","🏍️","🚲","🛴",
                "🚂","🚆","🚇","✈️","🛫","🛬","🚀","🛸","🚁","⛵","🚢","⚓","⛽","🚦","🗺️","🧭",
                "🏔️","🌋","🏕️","🏖️","🏜️","🏝️","🏟️","🏛️","🏗️","🏠","🏡","🏢","🏥","🏦","🏨","🏫",
                "🕌","🛕","⛪","🌆","🌇","🌉","🌃","🌌","🎆","🎇","🗽","🗼","🏰"
            )
        ),
        EmojiCategory(
            "activities", "⚽", "Fun",
            listOf(
                "⚽","🏀","🏈","⚾","🥎","🎾","🏐","🏉","🥏","🎱","🏓","🏸","🏒","🏏","🎯","🎮",
                "🕹️","🎲","♟️","🧩","🎨","🎬","🎤","🎧","🎼","🎹","🥁","🎷","🎺","🎸","🎻","🎪",
                "🎭","🎟️","🎫","🏆","🥇","🥈","🥉","🏅","🎖️","🎉","🎊","🎈","🎁","🎀","🎂","🎄","🎆"
            )
        ),
        EmojiCategory(
            "objects", "💡", "Objects",
            listOf(
                "⌚","📱","📲","💻","⌨️","🖥️","🖨️","🖱️","📷","📹","🎥","📞","☎️","📺","📻","🎙️",
                "⏰","🔋","🔌","💡","🔦","🕯️","💸","💵","💳","💎","⚖️","🔧","🔨","⚙️","🔒","🔓",
                "🔑","🗝️","✂️","📌","📍","📎","📏","📐","📚","📖","📝","✏️","🖊️","📦","📫","💌","📅"
            )
        ),
        EmojiCategory(
            "symbols", "❤️", "Symbols",
            listOf(
                "✅","❌","⭕","❓","❗","⚠️","🚫","⛔","♻️","✳️","❇️","‼️","⁉️","💯","➕","➖","✖️","➗",
                "♾️","💲","🔔","🔕","🔊","🔇","🎵","🎶","💬","💭","🗨️","🗯️","💤","🔁","🔂","▶️","⏸️","⏹️",
                "⏺️","⬆️","⬇️","⬅️","➡️","↗️","↘️","↙️","↖️","↕️","↔️","🔄","🔙","🔚","🔛","🔜","🔝","🇮🇳","🇺🇸","🇬🇧"
            )
        )
    )

    private val searchKeywords = mapOf(
        "happy" to listOf("😀","😃","😄","😁","😊","🥰","😍","🤩","🥳"),
        "love" to listOf("❤️","😍","🥰","😘","💕","💖","💘","💝"),
        "laugh" to listOf("😂","🤣","😆","😅"),
        "sad" to listOf("😢","😭","😔","😞","🥺","💔"),
        "fire" to listOf("🔥","💯","✨","⚡","💥"),
        "ok" to listOf("👍","👌","✅","🤝","💯"),
        "hi" to listOf("👋","🙏","😊","🤗"),
        "india" to listOf("🇮🇳","🙏","🪔","🎉"),
        "party" to listOf("🥳","🎉","🎊","🎈","🎁","🍻"),
        "cool" to listOf("😎","🤩","🔥","💯","👌"),
        "food" to listOf("🍕","🍔","🍟","🌮","🍜","☕","🍰"),
        "music" to listOf("🎵","🎶","🎧","🎤","🎸")
    )

    val STICKERS = listOf(
        StickerItem("lit", "🔥", "LIT!", "🔥 LIT! 🔥", "#EA580C", "#DC2626"),
        StickerItem("rofl", "😂", "ROFL", "😂🤣 LOL!!", "#D97706", "#CA8A04"),
        StickerItem("loveu", "❤️", "LOVE U", "💖 Love you! 💖", "#E11D48", "#BE185D"),
        StickerItem("namaste", "🙏", "NAMASTE", "🙏 Namaste! ✨", "#7C3AED", "#4F46E5"),
        StickerItem("party", "🎉", "PARTY", "🎉 Let's celebrate! 🥳", "#2563EB", "#7C3AED"),
        StickerItem("nice", "👍", "NICE!", "👍 Awesome! ✅", "#16A34A", "#0D9488"),
        StickerItem("cool", "😎", "COOL", "😎 Smooth! ✨", "#0284C7", "#1D4ED8"),
        StickerItem("pls", "🥺", "PLS!", "🥺 Pretty please!", "#DB2777", "#9333EA"),
        StickerItem("facts", "💯", "100%", "💯 Facts only!", "#DC2626", "#991B1B"),
        StickerItem("boom", "🚀", "BOOM!", "🚀 To the moon! ✨", "#4F46E5", "#1E3A8A"),
        StickerItem("chai", "☕", "CHAI TIME", "☕ Chai time!", "#B45309", "#78350F"),
        StickerItem("night", "😴", "GOOD NIGHT", "😴 Good night 🌙", "#334155", "#0F172A")
    )

    val GIF_CATEGORIES = listOf("all" to "All", "hype" to "Hype", "laugh" to "Laugh", "love" to "Love", "react" to "React", "mood" to "Mood", "party" to "Party", "greet" to "Greet")

    val GIFS = listOf(
        // Hype (6)
        GifReaction("hype", "🔥", "HYPE!", "🔥🔥💯⚡", "#EA580C", "#DC2626", "shake", "hype", "fire lit mast op zabardast"),
        GifReaction("lit", "⚡", "LIT!", "⚡🔥💥", "#D97706", "#DC2626", "zoom", "hype", "energy electric power fire"),
        GifReaction("strong", "💪", "OP!", "💪🔥🏆", "#DC2626", "#B45309", "bounce", "hype", "strong gym boss power"),
        GifReaction("cool", "😎", "SWAG!", "😎🔥💯", "#0F172A", "#2563EB", "float", "hype", "swag cool attitude hero"),
        GifReaction("rocket", "🚀", "BOOM!", "🚀🔥✨", "#1D4ED8", "#7C3AED", "bounce", "hype", "rocket moon fast launch"),
        GifReaction("crown", "👑", "KING!", "👑🔥✨", "#B45309", "#F59E0B", "pulse", "hype", "king queen boss legend"),

        // Laugh (6)
        GifReaction("haha", "🤣", "HAHA!", "😂😂🤣🤣", "#D97706", "#EA580C", "shake", "laugh", "laugh funny hasna lol rofl"),
        GifReaction("lol", "😂", "LOL!", "😂😂💀", "#CA8A04", "#F59E0B", "bounce", "laugh", "laugh joke comedy funny"),
        GifReaction("rofl", "😹", "ROFL!", "😹🤣🔥", "#EA580C", "#F97316", "spin", "laugh", "cat laugh dead funny"),
        GifReaction("cringe", "😬", "OOPS!", "😬😅🙈", "#475569", "#64748B", "shake", "laugh", "awkward oops sorry galti"),
        GifReaction("wink", "😜", "CHEKY!", "😜😝✨", "#DB2777", "#F97316", "wave", "laugh", "wink tease masti funny"),
        GifReaction("skull", "💀", "DEAD!", "💀😭😭", "#1E293B", "#334155", "zoom", "laugh", "dead bruh funny shocked"),

        // Love (6)
        GifReaction("hearts", "❤️", "LOVE!", "❤️💕💖💗", "#E11D48", "#EC4899", "pulse", "love", "love pyar heart dil"),
        GifReaction("kiss", "😘", "KISS!", "😘💋💕", "#BE185D", "#EC4899", "zoom", "love", "kiss muah love pyar"),
        GifReaction("crush", "😍", "WOW U", "😍❤️✨", "#DB2777", "#EF4444", "pulse", "love", "crush cute pyaar pretty"),
        GifReaction("hug", "🤗", "HUG!", "🤗💛💕", "#EA580C", "#EC4899", "float", "love", "hug gale warm care love"),
        GifReaction("miss", "🥺", "MISS U", "🥺💔💕", "#7C3AED", "#DB2777", "float", "love", "miss yaad sad cute please"),
        GifReaction("couple", "💞", "MY ONE", "💞💖✨", "#9D174D", "#F43F5E", "spin", "love", "romance soul mate heart"),

        // React (6)
        GifReaction("clap", "👏", "CLAP!", "👏👏👏🎉", "#16A34A", "#0D9488", "pulse", "react", "clap bravo wah shabash"),
        GifReaction("whoa", "🤯", "WHOA!", "🤯💥✨", "#2563EB", "#7C3AED", "zoom", "react", "shock omg mind blown"),
        GifReaction("ok", "👌", "OKAY!", "👌✅😎", "#15803D", "#0284C7", "pulse", "react", "ok done theek hai nice"),
        GifReaction("yes", "👍", "YES!", "👍✅🔥", "#16A34A", "#22C55E", "bounce", "react", "yes haan agree confirm"),
        GifReaction("no", "🙅", "NOPE!", "🙅❌🚫", "#DC2626", "#991B1B", "shake", "react", "no nahi never stop"),
        GifReaction("eyes", "👀", "REALLY?", "👀🤔✨", "#334155", "#0284C7", "wave", "react", "sus look watch curious"),

        // Mood (6)
        GifReaction("cry", "😭", "OMG NO", "😭😭💔", "#475569", "#1E293B", "shake", "mood", "sad rona cry tears hurt"),
        GifReaction("angry", "😡", "ANGRY!", "😡💢🔥", "#991B1B", "#DC2626", "shake", "mood", "angry gussa mad rage"),
        GifReaction("sleepy", "😴", "SLEEPY", "😴💤🌙", "#1E3A8A", "#334155", "float", "mood", "sleep neend tired night"),
        GifReaction("chai", "☕", "CHAI!", "☕✨😋", "#78350F", "#B45309", "float", "mood", "chai tea coffee break"),
        GifReaction("hungry", "🍕", "HUNGRY", "🍕🍔🍟😋", "#B45309", "#D97706", "wave", "mood", "food bhook pizza khana"),
        GifReaction("chill", "😌", "CHILL", "😌🍃✨", "#0D9488", "#0284C7", "float", "mood", "relax peace calm vibe"),

        // Party (6)
        GifReaction("dance", "🕺", "DANCE", "🕺💃🎶✨", "#7C3AED", "#EC4899", "bounce", "party", "dance nach music vibe"),
        GifReaction("party", "🥳", "PARTY!", "🥳🎉🎊✨", "#6D28D9", "#2563EB", "bounce", "party", "party celebrate masti"),
        GifReaction("bday", "🎂", "HBD!", "🎂🎉🥳🎁", "#DB2777", "#7C3AED", "pulse", "party", "birthday hbd cake wish"),
        GifReaction("star", "🤩", "STAR!", "🤩🌟⭐✨", "#CA8A04", "#F59E0B", "spin", "party", "star super hit amazing"),
        GifReaction("win", "🏆", "WINNER", "🏆🎉🥇", "#B45309", "#CA8A04", "zoom", "party", "win trophy congrats jeet"),
        GifReaction("music", "🎧", "VIBE!", "🎧🎶🔥", "#0F172A", "#7C3AED", "pulse", "party", "music song gaana dj"),

        // Greet (6)
        GifReaction("hi", "👋", "HELLO!", "👋😊✨", "#0284C7", "#06B6D4", "wave", "greet", "hi hello hey namaste"),
        GifReaction("gm", "☀️", "GOOD AM", "☀️🌸✨", "#EA580C", "#F59E0B", "zoom", "greet", "good morning gm subah"),
        GifReaction("gn", "🌙", "GOOD PM", "🌙⭐💤", "#1E1B4B", "#4F46E5", "float", "greet", "good night gn raat bye"),
        GifReaction("thanks", "🙏", "THANKS", "🙏💛✨", "#0D9488", "#059669", "float", "greet", "thanks thank you shukriya"),
        GifReaction("namaste", "🪔", "NAMASTE", "🙏🪔✨", "#9333EA", "#EA580C", "pulse", "greet", "namaste pranam india"),
        GifReaction("bye", "🫡", "BYE!", "🫡👋✨", "#334155", "#0284C7", "wave", "greet", "bye tata see you later"),

        // Extra Viral (6)
        GifReaction("sorry", "🙇", "SORRY!", "🙇🙏💔", "#4F46E5", "#334155", "float", "mood", "sorry maaf apologize"),
        GifReaction("bruh", "😑", "BRUH!", "😑😒💀", "#334155", "#475569", "shake", "react", "bruh seriously boring"),
        GifReaction("money", "💸", "RICH!", "💸💰🤑", "#15803D", "#CA8A04", "bounce", "hype", "money paisa rich salary"),
        GifReaction("bhai", "🤝", "BHAI!", "🤝🔥💯", "#0369A1", "#16A34A", "pulse", "greet", "bhai bro dost friend"),
        GifReaction("congrats", "🎊", "CONGRATS", "🎊👏🎉✨", "#7C3AED", "#0D9488", "spin", "party", "congrats badhai success"),
        GifReaction("heart_fire", "❤️‍🔥", "ON FIRE", "❤️‍🔥🔥✨", "#DC2626", "#9D174D", "zoom", "love", "passion fire love crazy")
    )

    fun filterGifs(category: String, query: String): List<GifReaction> {
        val q = query.trim().lowercase()
        return GIFS.filter { g ->
            val catMatch = category == "all" || g.category == category
            val qMatch = q.isEmpty() || g.label.lowercase().contains(q) || g.keywords.contains(q) || g.category.contains(q)
            catMatch && qMatch
        }
    }

    val KITCHEN_BASES = listOf("😀","😂","😍","😎","🥺","😭","😡","🤯","🥳","👻","🤖","❤️","🔥","🐶","🐱")
    val KITCHEN_MIXERS = listOf("🔥","❤️","✨","💯","🎉","⚡","🌈","💎","👑","🌟","💥","🚀","🍕","☕","😎")

    fun combine(base: String, mixer: String): String = when {
        base == mixer -> "$base$base$base"
        mixer == "❤️" -> "$base💕$mixer"
        mixer == "🔥" -> "🔥$base🔥"
        mixer == "👑" -> "👑\\n$base"
        else -> "$base + $mixer ✨"
    }

    fun search(query: String): List<String> {
        val q = query.trim().lowercase()
        if (q.isEmpty()) return CATEGORIES.first().emojis
        val hits = linkedSetOf<String>()
        searchKeywords.forEach { (k, list) ->
            if (k.contains(q) || q.contains(k)) hits.addAll(list)
        }
        if (hits.isEmpty()) {
            CATEGORIES.forEach { cat ->
                if (cat.label.lowercase().contains(q)) hits.addAll(cat.emojis)
            }
        }
        return if (hits.isEmpty()) CATEGORIES.first().emojis.take(24) else hits.toList()
    }

    fun getRecents(context: Context): List<String> {
        val raw = context.getSharedPreferences(ThemeConfig.PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_RECENTS, "") ?: ""
        return if (raw.isBlank()) listOf("😀","😂","❤️","🔥","👍","🙏","🎉","😎")
        else raw.split("|").filter { it.isNotBlank() }
    }

    fun pushRecent(context: Context, emoji: String) {
        val list = getRecents(context).toMutableList()
        list.remove(emoji)
        list.add(0, emoji)
        context.getSharedPreferences(ThemeConfig.PREFS_NAME, Context.MODE_PRIVATE)
            .edit().putString(KEY_RECENTS, list.take(18).joinToString("|")).apply()
    }
}
`,

    'app/src/main/java/com/typecraft/ime/GifMediaEngine.kt': `package com.typecraft.ime

import android.content.Context
import android.graphics.Bitmap
import android.graphics.BitmapFactory
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.graphics.drawable.AnimationDrawable
import android.graphics.drawable.BitmapDrawable
import android.net.Uri
import androidx.core.content.FileProvider
import java.io.ByteArrayOutputStream
import java.io.File
import java.io.FileOutputStream
import kotlin.math.PI
import kotlin.math.cos
import kotlin.math.roundToInt
import kotlin.math.sin

/**
 * 100% offline animated GIF89a encoder + PNG Sticker renderer + Wallpaper loader.
 * Zero heavy dependencies and works smoothly on 2 GB RAM phones.
 */
object GifMediaEngine {
    private var cachedWallpaper: Bitmap? = null
    private var cachedWallpaperKey: String = ""
    private val previewCache = mutableMapOf<String, List<Bitmap>>()

    // Fixed 256-color palette: 0..215 = 6x6x6 RGB cube, 216..255 = 40 grayscale shades
    private val paletteRgb: IntArray by lazy {
        val pal = IntArray(256 * 3)
        var idx = 0
        val levels = intArrayOf(0, 51, 102, 153, 204, 255)
        for (r in levels) {
            for (g in levels) {
                for (b in levels) {
                    pal[idx++] = r
                    pal[idx++] = g
                    pal[idx++] = b
                }
            }
        }
        for (i in 0 until 40) {
            val v = (i * 255) / 39
            pal[idx++] = v
            pal[idx++] = v
            pal[idx++] = v
        }
        pal
    }

    private fun quantizePixel(argb: Int): Int {
        val r = (argb ushr 16) and 0xFF
        val g = (argb ushr 8) and 0xFF
        val b = argb and 0xFF
        val ri = (r * 5 + 127) / 255
        val gi = (g * 5 + 127) / 255
        val bi = (b * 5 + 127) / 255
        return ri * 36 + gi * 6 + bi
    }

    // Standard GIF89a multi-frame encoder using strict 9-bit clear-code resets (100% spec compliant!)
    private fun encodeAnimatedGif(frames: List<Bitmap>, delayCs: Int = 10): ByteArray {
        val w = frames.first().width
        val h = frames.first().height
        val out = ByteArrayOutputStream()

        // Header
        out.write("GIF89a".toByteArray(Charsets.US_ASCII))
        // Logical screen descriptor
        writeShortLE(out, w)
        writeShortLE(out, h)
        out.write(0xF7) // Global Color Table flag=1, res=7, sort=0, size=7 (256 colors)
        out.write(0)    // BG color index
        out.write(0)    // Pixel aspect ratio
        // Global color table (768 bytes)
        for (v in paletteRgb) out.write(v)

        // Netscape 2.0 infinite loop application extension
        out.write(0x21)
        out.write(0xFF)
        out.write(11)
        out.write("NETSCAPE2.0".toByteArray(Charsets.US_ASCII))
        out.write(3)
        out.write(1)
        writeShortLE(out, 0) // loop forever
        out.write(0)

        val pixels = IntArray(w * h)
        for (bmp in frames) {
            // Graphics Control Extension
            out.write(0x21)
            out.write(0xF9)
            out.write(4)
            out.write(0x04) // disposal=1 (do not dispose), no transparency
            writeShortLE(out, delayCs)
            out.write(0)
            out.write(0)

            // Image Descriptor
            out.write(0x2C)
            writeShortLE(out, 0)
            writeShortLE(out, 0)
            writeShortLE(out, w)
            writeShortLE(out, h)
            out.write(0) // no local color table

            // LZW minimum code size = 8
            out.write(8)
            val lzw = BitBlockWriter(out)
            val clearCode = 256
            val eoiCode = 257
            lzw.writeCode9(clearCode)
            bmp.getPixels(pixels, 0, w, 0, 0, w, h)
            var sinceClear = 0
            for (i in pixels.indices) {
                lzw.writeCode9(quantizePixel(pixels[i]))
                sinceClear++
                // Reset before decoder dictionary hits 512 so codeSize stays strictly 9 bits
                if (sinceClear >= 235) {
                    lzw.writeCode9(clearCode)
                    sinceClear = 0
                }
            }
            lzw.writeCode9(eoiCode)
            lzw.finish()
            out.write(0) // block terminator
        }
        // GIF Trailer
        out.write(0x3B)
        return out.toByteArray()
    }

    private fun writeShortLE(out: ByteArrayOutputStream, v: Int) {
        out.write(v and 0xFF)
        out.write((v ushr 8) and 0xFF)
    }

    private class BitBlockWriter(private val out: ByteArrayOutputStream) {
        private val block = ByteArray(255)
        private var blockLen = 0
        private var bitBuf = 0
        private var bitCount = 0

        fun writeCode9(code: Int) {
            bitBuf = bitBuf or ((code and 0x1FF) shl bitCount)
            bitCount += 9
            while (bitCount >= 8) {
                block[blockLen++] = (bitBuf and 0xFF).toByte()
                bitBuf = bitBuf ushr 8
                bitCount -= 8
                if (blockLen == 255) flush()
            }
        }

        private fun flush() {
            if (blockLen > 0) {
                out.write(blockLen)
                out.write(block, 0, blockLen)
                blockLen = 0
            }
        }

        fun finish() {
            if (bitCount > 0) {
                block[blockLen++] = (bitBuf and 0xFF).toByte()
                bitBuf = 0
                bitCount = 0
            }
            flush()
        }
    }

    fun getGifFrames(gif: GifReaction, w: Int = 128, h: Int = 92): List<Bitmap> {
        val key = "\${gif.id}_\${w}x\${h}"
        previewCache[key]?.let { return it }
        // Cap RAM usage cleanly for 2 GB RAM Android phones
        if (previewCache.size >= 16) {
            val firstKey = previewCache.keys.firstOrNull()
            if (firstKey != null) previewCache.remove(firstKey)
        }

        val frameCount = 8
        val list = mutableListOf<Bitmap>()
        val c1 = Color.parseColor(gif.bgHex)
        val c2 = Color.parseColor(gif.bg2Hex)

        val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG)
        val sparklePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }
        val emojiPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textAlign = Paint.Align.CENTER
            textSize = h * 0.48f
        }
        val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textAlign = Paint.Align.CENTER
            textSize = h * 0.16f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            setShadowLayer(4f, 0f, 2f, Color.argb(140, 0, 0, 0))
        }
        val ringPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            style = Paint.Style.STROKE
            strokeWidth = 3f
            color = Color.argb(95, 255, 255, 255)
        }

        for (i in 0 until frameCount) {
            val phase = (i.toFloat() / frameCount) * (2.0 * PI)
            val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
            val cv = Canvas(bmp)

            val shift = (sin(phase) * w * 0.18).toFloat()
            bgPaint.shader = LinearGradient(
                shift, 0f, w + shift, h.toFloat(),
                c1, c2, Shader.TileMode.CLAMP
            )
            cv.drawRoundRect(RectF(0f, 0f, w.toFloat(), h.toFloat()), 14f, 14f, bgPaint)

            val rad = (h * 0.28f) + (sin(phase) * 8f).toFloat()
            ringPaint.alpha = (65 + (cos(phase) * 45).toInt()).coerceIn(20, 125)
            cv.drawCircle(w / 2f, h * 0.42f, rad, ringPaint)

            for (s in 0 until 7) {
                val sx = ((w * 0.12f) + (s * w * 0.13f) + sin(phase + s) * 6f).toFloat()
                val sy = ((h * 0.16f) + ((s % 3) * h * 0.26f) + cos(phase + s * 1.4) * 6f).toFloat()
                sparklePaint.alpha = (110 + (sin(phase + s * 2.0) * 115).toInt()).coerceIn(30, 245)
                cv.drawCircle(sx, sy, 2.5f + (s % 2), sparklePaint)
            }

            cv.save()
            val cx = w / 2f
            val cy = h * 0.45f
            when (gif.anim) {
                "bounce" -> cv.translate(0f, (-sin(phase).let { if (it < 0) -it else it } * h * 0.14).toFloat())
                "shake" -> cv.rotate((sin(phase * 2.0) * 15.0).toFloat(), cx, cy)
                "pulse" -> {
                    val sc = 1f + (sin(phase) * 0.20).toFloat()
                    cv.scale(sc, sc, cx, cy)
                }
                "zoom" -> {
                    val sc = 0.85f + ((sin(phase) + 1.0) * 0.19).toFloat()
                    cv.scale(sc, sc, cx, cy)
                }
                "spin" -> cv.rotate((i.toFloat() / frameCount) * 360f, cx, cy)
                "wave" -> {
                    cv.translate((sin(phase) * w * 0.08).toFloat(), 0f)
                    cv.rotate((cos(phase) * 12.0).toFloat(), cx, cy)
                }
                else -> cv.translate(0f, (sin(phase) * h * 0.09).toFloat())
            }
            val ey = cy - (emojiPaint.descent() + emojiPaint.ascent()) / 2f
            cv.drawText(gif.emoji, cx, ey, emojiPaint)
            cv.restore()

            val ly = h * 0.87f
            cv.drawText(gif.label, w / 2f, ly, labelPaint)
            list.add(bmp)
        }
        previewCache[key] = list
        return list
    }

    fun buildAnimationDrawable(context: Context, gif: GifReaction): AnimationDrawable {
        val anim = AnimationDrawable().apply { isOneShot = false }
        val frames = getGifFrames(gif, 128, 92)
        frames.forEach { bmp ->
            anim.addFrame(BitmapDrawable(context.resources, bmp), 105)
        }
        return anim
    }

    fun getOrCreateGifUri(context: Context, gif: GifReaction): Uri? {
        return try {
            val dir = File(context.cacheDir, "gifs").apply { mkdirs() }
            val outFile = File(dir, "mk_v2_\${gif.id}.gif")
            if (!outFile.exists() || outFile.length() < 1000L) {
                val bytes = encodeAnimatedGif(getGifFrames(gif, 128, 92), 10)
                FileOutputStream(outFile).use { it.write(bytes) }
            }
            FileProvider.getUriForFile(context, "\${context.packageName}.fileprovider", outFile)
        } catch (_: Exception) {
            null
        }
    }

    fun renderStickerBitmap(sticker: StickerItem, size: Int = 220): Bitmap {
        val bmp = Bitmap.createBitmap(size, size, Bitmap.Config.ARGB_8888)
        val cv = Canvas(bmp)
        val c1 = Color.parseColor(sticker.bgHex)
        val c2 = Color.parseColor(sticker.bg2Hex)

        // Outer die-cut white border
        val whitePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { color = Color.WHITE }
        cv.drawRoundRect(RectF(8f, 8f, size - 8f, size - 8f), 42f, 42f, whitePaint)

        // Gradient badge
        val badgePaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            shader = LinearGradient(0f, 0f, size.toFloat(), size.toFloat(), c1, c2, Shader.TileMode.CLAMP)
        }
        cv.drawRoundRect(RectF(18f, 18f, size - 18f, size - 18f), 34f, 34f, badgePaint)

        val emojiPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            textAlign = Paint.Align.CENTER
            textSize = size * 0.44f
        }
        val ey = size * 0.46f - (emojiPaint.descent() + emojiPaint.ascent()) / 2f
        cv.drawText(sticker.emoji, size / 2f, ey, emojiPaint)

        val labelPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
            color = Color.WHITE
            textAlign = Paint.Align.CENTER
            textSize = size * 0.13f
            typeface = Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            setShadowLayer(4f, 0f, 2f, Color.argb(150, 0, 0, 0))
        }
        cv.drawText(sticker.title, size / 2f, size * 0.80f, labelPaint)
        return bmp
    }

    fun getOrCreateStickerUri(context: Context, sticker: StickerItem): Uri? {
        return try {
            val dir = File(context.cacheDir, "stickers").apply { mkdirs() }
            val outFile = File(dir, "mk_st_\${sticker.id}.png")
            if (!outFile.exists() || outFile.length() < 500L) {
                val bmp = renderStickerBitmap(sticker, 220)
                FileOutputStream(outFile).use { bmp.compress(Bitmap.CompressFormat.PNG, 92, it) }
            }
            FileProvider.getUriForFile(context, "\${context.packageName}.fileprovider", outFile)
        } catch (_: Exception) {
            null
        }
    }

    // Wallpaper helpers
    fun wallpaperFile(context: Context): File = File(context.filesDir, "keyboard_bg.jpg")

    fun saveWallpaperFromUri(context: Context, uri: Uri): Boolean {
        return try {
            val stream = context.contentResolver.openInputStream(uri) ?: return false
            val decoded = BitmapFactory.decodeStream(stream) ?: return false
            stream.close()
            // Downscale for snappy rendering on 2 GB RAM phones
            val maxDim = 960f
            val scale = minOf(maxDim / decoded.width, maxDim / decoded.height, 1f)
            val nw = (decoded.width * scale).roundToInt().coerceAtLeast(1)
            val nh = (decoded.height * scale).roundToInt().coerceAtLeast(1)
            val scaled = if (scale < 1f) Bitmap.createScaledBitmap(decoded, nw, nh, true) else decoded
            FileOutputStream(wallpaperFile(context)).use {
                scaled.compress(Bitmap.CompressFormat.JPEG, 85, it)
            }
            if (scaled !== decoded) decoded.recycle()
            clearWallpaperCache()
            true
        } catch (_: Exception) {
            false
        }
    }

    fun clearWallpaper(context: Context) {
        val f = wallpaperFile(context)
        if (f.exists()) f.delete()
        clearWallpaperCache()
    }

    fun clearWallpaperCache() {
        cachedWallpaper = null
        cachedWallpaperKey = ""
    }

    private fun fastBlur(src: Bitmap, radius: Int): Bitmap {
        if (radius <= 0) return src
        val factor = (1f + radius * 0.45f).coerceAtLeast(1.2f)
        val sw = (src.width / factor).roundToInt().coerceAtLeast(16)
        val sh = (src.height / factor).roundToInt().coerceAtLeast(16)
        val small = Bitmap.createScaledBitmap(src, sw, sh, true)
        return Bitmap.createScaledBitmap(small, src.width, src.height, true)
    }

    fun getWallpaperBitmap(context: Context, config: ThemeConfig, w: Int, h: Int): Bitmap? {
        if (w <= 0 || h <= 0) return null
        val key = "\${config.hasCustomWallpaper}_\${config.wallpaperPresetId}_\${config.wallpaperBlurRadius}_\${config.wallpaperVersion}_\${w}x\${h}"
        if (cachedWallpaperKey == key && cachedWallpaper != null) return cachedWallpaper

        var base: Bitmap? = null
        if (config.hasCustomWallpaper) {
            val f = wallpaperFile(context)
            if (f.exists()) {
                try {
                    base = BitmapFactory.decodeFile(f.absolutePath)
                } catch (_: Exception) {}
            }
        }
        if (base == null && config.wallpaperPresetId != "none") {
            val wp = ThemeConfig.WALLPAPER_PRESETS.firstOrNull { it.id == config.wallpaperPresetId }
            if (wp != null) {
                val bmp = Bitmap.createBitmap(w, h, Bitmap.Config.ARGB_8888)
                val cv = Canvas(bmp)
                val p = Paint(Paint.ANTI_ALIAS_FLAG)
                p.shader = LinearGradient(
                    0f, 0f, w.toFloat(), h.toFloat(),
                    intArrayOf(Color.parseColor(wp.startHex), Color.parseColor(wp.endHex), Color.parseColor(wp.startHex)),
                    floatArrayOf(0f, 0.55f, 1f), Shader.TileMode.CLAMP
                )
                cv.drawRect(0f, 0f, w.toFloat(), h.toFloat(), p)
                // Subtle decorative accent glow orbs
                p.shader = null
                p.color = Color.parseColor(wp.accentHex)
                p.alpha = 50
                cv.drawCircle(w * 0.18f, h * 0.25f, h * 0.55f, p)
                cv.drawCircle(w * 0.85f, h * 0.80f, h * 0.45f, p)
                base = bmp
            }
        }
        val finalBmp = if (base != null && config.wallpaperBlurRadius > 0) {
            fastBlur(base, config.wallpaperBlurRadius)
        } else {
            base
        }
        cachedWallpaper = finalBmp
        cachedWallpaperKey = key
        return finalBmp
    }
}
`,

    'app/src/main/java/com/typecraft/ime/DictionaryEngine.kt': `package com.typecraft.ime

import android.content.Context
import org.json.JSONArray
import org.json.JSONObject
import kotlin.math.abs
import kotlin.math.min

data class SavedCustomWord(val word: String, val language: String, val shortcut: String)

class DictionaryEngine(private val context: Context) {
    private val wordLists = mutableMapOf<String, List<String>>()
    private val locales = mutableMapOf<String, String>()
    private val names = mutableMapOf<String, String>()
    private val shortcuts = mutableMapOf<String, String>()
    private val bigrams = mutableMapOf<String, Map<String, List<String>>>()
    private val customWordTexts = mutableListOf<String>()

    companion object {
        private const val KEY_CUSTOM_WORDS = "custom_words_json"
    }

    init {
        val raw = context.assets.open("dictionaries.json").bufferedReader().use { it.readText() }
        val json = JSONObject(raw)
        val keys = json.keys()
        while (keys.hasNext()) {
            val lang = keys.next()
            val entry = json.getJSONObject(lang)
            locales[lang] = entry.optString("locale", "en-US")
            names[lang] = entry.optString("name", lang.uppercase())
            val wordsArr = entry.getJSONArray("words")
            val list = mutableListOf<String>()
            for (i in 0 until wordsArr.length()) list.add(wordsArr.getString(i))
            wordLists[lang] = list

            val biObj = entry.optJSONObject("bigrams")
            if (biObj != null) {
                val biMap = mutableMapOf<String, List<String>>()
                val biKeys = biObj.keys()
                while (biKeys.hasNext()) {
                    val bk = biKeys.next()
                    val bArr = biObj.getJSONArray(bk)
                    val targets = mutableListOf<String>()
                    for (j in 0 until bArr.length()) targets.add(bArr.getString(j))
                    biMap[bk] = targets
                }
                bigrams[lang] = biMap
            }
        }
        reloadCustomWords(context)
    }

    fun reloadCustomWords(ctx: Context = context) {
        shortcuts.clear()
        customWordTexts.clear()
        try {
            val cfgRaw = ctx.assets.open("typecraft_config.json").bufferedReader().use { it.readText() }
            val arr = JSONObject(cfgRaw).optJSONObject("languages")?.optJSONArray("customWords")
            if (arr != null) {
                for (i in 0 until arr.length()) {
                    val obj = arr.getJSONObject(i)
                    val sc = obj.optString("shortcut", "")
                    val w = obj.optString("word", "")
                    if (w.isNotBlank()) customWordTexts.add(w)
                    if (sc.isNotBlank() && w.isNotBlank()) shortcuts[sc.lowercase()] = w
                }
            }
        } catch (_: Exception) {}

        for (item in getCustomWords(ctx)) {
            if (!customWordTexts.contains(item.word)) customWordTexts.add(0, item.word)
            if (item.shortcut.isNotBlank()) shortcuts[item.shortcut.lowercase()] = item.word
        }
    }

    fun getCustomWords(ctx: Context = context): List<SavedCustomWord> {
        val raw = ctx.getSharedPreferences(ThemeConfig.PREFS_NAME, Context.MODE_PRIVATE)
            .getString(KEY_CUSTOM_WORDS, null) ?: return emptyList()
        return try {
            val arr = JSONArray(raw)
            val list = mutableListOf<SavedCustomWord>()
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                val w = o.optString("word", "")
                if (w.isNotBlank()) list.add(SavedCustomWord(w, o.optString("language", "en"), o.optString("shortcut", "")))
            }
            list
        } catch (_: Exception) {
            emptyList()
        }
    }

    fun addCustomWord(ctx: Context, word: String, language: String, shortcut: String) {
        val cleanW = word.trim()
        if (cleanW.isEmpty()) return
        val current = getCustomWords(ctx).toMutableList()
        current.removeAll { it.word.equals(cleanW, ignoreCase = true) }
        current.add(0, SavedCustomWord(cleanW, language, shortcut.trim().lowercase()))
        saveCustomWords(ctx, current)
        reloadCustomWords(ctx)
    }

    fun removeCustomWord(ctx: Context, word: String) {
        val current = getCustomWords(ctx).toMutableList()
        current.removeAll { it.word == word }
        saveCustomWords(ctx, current)
        reloadCustomWords(ctx)
    }

    private fun saveCustomWords(ctx: Context, list: List<SavedCustomWord>) {
        val arr = JSONArray()
        list.forEach {
            arr.put(JSONObject().apply {
                put("word", it.word)
                put("language", it.language)
                put("shortcut", it.shortcut)
            })
        }
        ctx.getSharedPreferences(ThemeConfig.PREFS_NAME, Context.MODE_PRIVATE)
            .edit().putString(KEY_CUSTOM_WORDS, arr.toString()).apply()
    }

    fun getSpeechLocale(lang: String): String = locales[lang] ?: "en-US"
    fun getLanguageName(lang: String): String = names[lang] ?: lang.uppercase()

    fun getAllWords(activeLang: String): List<String> {
        val primary = wordLists[activeLang] ?: emptyList()
        val others = wordLists.filterKeys { it != activeLang }.values.flatten()
        return (customWordTexts.filter { !it.contains(" ") } + primary + others).distinct()
    }

    fun expandShortcut(input: String): String? = shortcuts[input.lowercase()]

    private fun editDistance(a: String, b: String): Int {
        if (abs(a.length - b.length) > 2) return 99
        val dp = IntArray(b.length + 1) { it }
        for (i in 1..a.length) {
            var prev = dp[0]
            dp[0] = i
            for (j in 1..b.length) {
                val tmp = dp[j]
                val cost = if (a[i - 1] == b[j - 1]) 0 else 1
                dp[j] = min(min(dp[j] + 1, dp[j - 1] + 1), prev + cost)
                prev = tmp
            }
        }
        return dp[b.length]
    }

    fun predict(prefix: String, activeLang: String, maxResults: Int = 10): List<String> {
        val clean = prefix.trim().lowercase()
        val primary = wordLists[activeLang] ?: emptyList()
        if (clean.isEmpty()) return (customWordTexts.take(2) + primary).distinct().take(maxResults)
        val capFirst = prefix.firstOrNull()?.isUpperCase() == true
        fun matchCase(w: String): String = if (capFirst && w.isNotEmpty()) w.replaceFirstChar { it.uppercase() } else w

        val out = linkedSetOf<String>()
        shortcuts[clean]?.let { out.add(it) }
        val vocab = getAllWords(activeLang)
        for (w in vocab) {
            if (w.lowercase().startsWith(clean)) {
                out.add(matchCase(w))
                if (out.size >= maxResults) return out.toList()
            }
        }
        if (clean.length >= 3) {
            val fuzzy = mutableListOf<Pair<String, Int>>()
            for (w in vocab.take(350)) {
                val d = editDistance(clean, w.lowercase())
                if (d in 1..2 && !out.contains(matchCase(w))) fuzzy.add(matchCase(w) to d)
            }
            fuzzy.sortedBy { it.second }.take(maxResults - out.size).forEach { out.add(it.first) }
        }
        if (out.isEmpty()) out.add(prefix)
        return out.toList().take(maxResults)
    }

    fun predictNext(previousWord: String, activeLang: String, maxResults: Int = 8): List<String> {
        val hit = bigrams[activeLang]?.get(previousWord.lowercase())
        if (!hit.isNullOrEmpty()) return (hit + (wordLists[activeLang] ?: emptyList())).distinct().take(maxResults)
        return (wordLists[activeLang] ?: emptyList()).take(maxResults)
    }
}
`,

    'app/src/main/java/com/typecraft/ime/GlideDecoder.kt': `package com.typecraft.ime

import android.graphics.PointF
import android.graphics.RectF
import kotlin.math.abs
import kotlin.math.hypot

data class KeyHitbox(val label: String, val rect: RectF, val hint: String? = null) {
    val cx: Float get() = rect.centerX()
    val cy: Float get() = rect.centerY()
}

object GlideDecoder {
    private const val RESAMPLE_COUNT = 18

    private fun pathLength(pts: List<PointF>): Float {
        var total = 0f
        for (i in 1 until pts.size) total += hypot(pts[i].x - pts[i - 1].x, pts[i].y - pts[i - 1].y)
        return total
    }

    private fun resample(pts: List<PointF>): List<PointF> {
        if (pts.isEmpty()) return emptyList()
        if (pts.size == 1) return List(RESAMPLE_COUNT) { PointF(pts[0].x, pts[0].y) }
        val total = pathLength(pts)
        if (total < 1f) return List(RESAMPLE_COUNT) { PointF(pts[0].x, pts[0].y) }

        val step = total / (RESAMPLE_COUNT - 1)
        val out = mutableListOf(PointF(pts[0].x, pts[0].y))
        var accum = 0f
        var prev = pts[0]
        var i = 1
        while (i < pts.size && out.size < RESAMPLE_COUNT) {
            val curr = pts[i]
            val d = hypot(curr.x - prev.x, curr.y - prev.y)
            if (accum + d >= step && d > 0f) {
                val t = (step - accum) / d
                val np = PointF(prev.x + t * (curr.x - prev.x), prev.y + t * (curr.y - prev.y))
                out.add(np)
                prev = np
                accum = 0f
            } else {
                accum += d
                prev = curr
                i++
            }
        }
        while (out.size < RESAMPLE_COUNT) out.add(PointF(pts.last().x, pts.last().y))
        return out
    }

    fun decode(path: List<PointF>, keys: List<KeyHitbox>, vocab: List<String>): List<String> {
        if (path.size < 3 || keys.isEmpty()) return emptyList()
        val inputLen = pathLength(path)
        if (inputLen < 40f) return emptyList()

        val keyMap = keys.filter { it.label.length == 1 }.associateBy { it.label.lowercase() }
        val inputSampled = resample(path)
        val start = path.first()
        val end = path.last()
        val maxEndpointDist = keys.filter { it.label.length == 1 }.map { it.rect.width() }.average().toFloat() * 2.2f

        val results = mutableListOf<Pair<String, Float>>()
        for (word in vocab) {
            if (word.length < 2) continue
            val pts = mutableListOf<PointF>()
            var prevCh: Char? = null
            var valid = true
            for (ch in word.lowercase()) {
                if (ch == prevCh) continue
                prevCh = ch
                val key = keyMap[ch.toString()]
                if (key == null) { valid = false; break }
                pts.add(PointF(key.cx, key.cy))
            }
            if (!valid || pts.isEmpty()) continue
            val dStart = hypot(start.x - pts.first().x, start.y - pts.first().y)
            val dEnd = hypot(end.x - pts.last().x, end.y - pts.last().y)
            if (dStart > maxEndpointDist || dEnd > maxEndpointDist) continue
            val wordSampled = resample(pts)
            var shapeDist = 0f
            for (i in 0 until RESAMPLE_COUNT) {
                shapeDist += hypot(inputSampled[i].x - wordSampled[i].x, inputSampled[i].y - wordSampled[i].y)
            }
            shapeDist /= RESAMPLE_COUNT
            val score = dStart * 0.6f + dEnd * 0.6f + shapeDist * 1.15f + abs(inputLen - pathLength(pts)) * 0.08f
            results.add(word to score)
        }
        return results.sortedBy { it.second }.take(6).map { it.first }
    }
}
`,

    'app/src/main/java/com/typecraft/ime/OfflineAiEngine.kt': `package com.typecraft.ime

object OfflineAiEngine {
    private val typos = mapOf(
        "teh" to "the", "dont" to "don't", "cant" to "can't", "wont" to "won't",
        "im" to "I'm", "ive" to "I've", "ill" to "I'll", "u" to "you", "ur" to "your",
        "plz" to "please", "pls" to "please", "thx" to "thanks", "bcz" to "because",
        "msg" to "message", "idk" to "I don't know", "omw" to "on my way",
        "r" to "are", "gud" to "good"
    )

    private val formalMap = listOf(
        Regex("\\\\bhey\\\\b", RegexOption.IGNORE_CASE) to "Hello",
        Regex("\\\\bhi\\\\b", RegexOption.IGNORE_CASE) to "Hello",
        Regex("\\\\bthanks\\\\b", RegexOption.IGNORE_CASE) to "Thank you",
        Regex("\\\\bthx\\\\b", RegexOption.IGNORE_CASE) to "Thank you",
        Regex("\\\\bsorry\\\\b", RegexOption.IGNORE_CASE) to "My apologies",
        Regex("\\\\bcan't\\\\b", RegexOption.IGNORE_CASE) to "cannot",
        Regex("\\\\bwon't\\\\b", RegexOption.IGNORE_CASE) to "will not",
        Regex("\\\\bdon't\\\\b", RegexOption.IGNORE_CASE) to "do not",
        Regex("\\\\bi'm\\\\b", RegexOption.IGNORE_CASE) to "I am",
        Regex("\\\\basap\\\\b", RegexOption.IGNORE_CASE) to "at your earliest convenience"
    )

    private val casualMap = listOf(
        Regex("\\\\bHello\\\\b") to "Hey",
        Regex("\\\\bThank you\\\\b", RegexOption.IGNORE_CASE) to "Thanks!",
        Regex("\\\\bcannot\\\\b", RegexOption.IGNORE_CASE) to "can't",
        Regex("\\\\bdo not\\\\b", RegexOption.IGNORE_CASE) to "don't",
        Regex("\\\\bI am\\\\b") to "I'm",
        Regex("\\\\bMy apologies\\\\b", RegexOption.IGNORE_CASE) to "Sorry"
    )

    fun polish(raw: String): String {
        val trimmed = raw.trim()
        if (trimmed.isEmpty()) return "Hello! How are you doing today?"
        val fixed = trimmed.split(Regex("\\\\s+")).joinToString(" ") { word ->
            val lower = word.lowercase()
            if (lower == "i") "I" else typos[lower] ?: word
        }
        val cap = fixed.replaceFirstChar { it.uppercase() }
        return if (cap.last() in listOf('.', '!', '?')) cap else "$cap."
    }

    fun shorten(raw: String): String {
        val cleaned = polish(raw)
            .replace(Regex("\\\\b(really|actually|basically|very|just|kind of|maybe)\\\\s+", RegexOption.IGNORE_CASE), "")
        val words = cleaned.split(Regex("\\\\s+"))
        return if (words.size > 12) words.take(12).joinToString(" ").trimEnd(',', ';') + "." else cleaned
    }

    fun formalize(raw: String): String {
        var out = polish(raw)
        for ((rx, rep) in formalMap) out = out.replace(rx, rep)
        return out
    }

    fun casual(raw: String): String {
        var out = polish(raw)
        for ((rx, rep) in casualMap) out = out.replace(rx, rep)
        return "$out 😊"
    }

    fun expand(raw: String): String {
        val base = polish(raw).trimEnd('.')
        return "$base. Please let me know what you think and I'll get back to you soon!"
    }

    fun smartReplies(incoming: String, langCode: String): List<String> {
        val lower = incoming.lowercase()
        if (langCode == "hi") {
            return listOf("नमस्ते! कैसे हैं आप?", "जी, बिल्कुल ठीक है। 👍", "थोड़ी देर में बात करते हैं।", "धन्यवाद! बहुत अच्छा लगा।")
        }
        if (lower.contains("thank") || lower.contains("thx")) {
            return listOf("You're welcome! 😊", "Happy to help!", "Anytime!", "Glad I could help!")
        }
        if (lower.contains("?")) {
            return listOf("Yes, sounds good!", "Let me check and confirm.", "Sure thing!", "I'll reply soon.")
        }
        return listOf("Sounds good, thanks!", "On my way! 🚀", "Got it, talk soon!", "Awesome, let's do it! 👍")
    }
}
`,

    'app/src/main/java/com/typecraft/ime/KeyboardCanvasView.kt': `package com.typecraft.ime

import android.content.Context
import android.graphics.Canvas
import android.graphics.Color
import android.graphics.DashPathEffect
import android.graphics.LinearGradient
import android.graphics.Paint
import android.graphics.Path
import android.graphics.PointF
import android.graphics.Rect
import android.graphics.RectF
import android.graphics.Shader
import android.graphics.Typeface
import android.os.Handler
import android.os.Looper
import android.util.TypedValue
import android.view.MotionEvent
import android.view.View
import kotlin.math.abs

class KeyboardCanvasView(
    context: Context,
    private var config: ThemeConfig,
    private val dictionary: DictionaryEngine,
    private val isPreview: Boolean = false,
    private val onKeyCommit: (String) -> Unit = {},
    private val onDelete: (Boolean) -> Unit = {},
    private val onEnter: () -> Unit = {},
    private val onVoiceClick: () -> Unit = {},
    private val onEmojiClick: () -> Unit = {},
    private val onCursorMove: (Int) -> Unit = {},
    private val onGlideResult: (List<String>) -> Unit = {},
    private val onLanguageCycle: () -> Unit = {}
) : View(context) {

    private val density = resources.displayMetrics.density
    private fun dp(v: Float): Float = v * density
    private fun sp(v: Float): Float = TypedValue.applyDimension(TypedValue.COMPLEX_UNIT_SP, v, resources.displayMetrics)

    private var shifted = config.autoCapitalize
    private var symbolsMode = false
    private var symbolsPage2 = false
    private var activeLanguage = config.primaryLanguage
    private val keyBoxes = mutableListOf<KeyHitbox>()
    private var numpadMode = false
    private var phoneMode = false
    private var bypassOutputStyle = false
    private val rowsNumpad = listOf(
        listOf("1","2","3","-"),
        listOf("4","5","6","SPACE"),
        listOf("7","8","9","DEL"),
        listOf("ABC",".","0","ENTER")
    )
    private val rowsPhonepad = listOf(
        listOf("1","2","3","-"),
        listOf("4","5","6","+"),
        listOf("7","8","9","DEL"),
        listOf("*","0","#","ENTER")
    )
    private val activeTrail = mutableListOf<PointF>()
    private var pressedKey: KeyHitbox? = null
    private var touchStartX = 0f
    private var touchStartY = 0f
    private var lastScrubX = 0f
    private var isGliding = false
    private var longPressTriggered = false
    private val handler = Handler(Looper.getMainLooper())
    private val longPressRunnable = Runnable {
        val k = pressedKey
        val h = k?.hint
        if (k != null && !isGliding && !h.isNullOrEmpty()) {
            longPressTriggered = true
            onKeyCommit(h)
            invalidate()
        }
    }

    private val bgPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val dimPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val shadowPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val keyPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val borderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
    private val glowBorderPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { style = Paint.Style.STROKE }
    private val lipPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val textPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
    private val hintPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val popupPaint = Paint(Paint.ANTI_ALIAS_FLAG)
    private val popupTextPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply { textAlign = Paint.Align.CENTER }
    private val trailPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }
    private val trailGlowPaint = Paint(Paint.ANTI_ALIAS_FLAG).apply {
        style = Paint.Style.STROKE
        strokeCap = Paint.Cap.ROUND
        strokeJoin = Paint.Join.ROUND
    }

    private val qwertyHints = listOf("1","2","3","4","5","6","7","8","9","0")
    private val row2Hints = listOf("@","#","₹","%","&","-","+","(",")")
    private val row3Hints = listOf("*","\\"","'",":",";","!","?")

    private val rowsAlpha = listOf(
        listOf("q","w","e","r","t","y","u","i","o","p"),
        listOf("a","s","d","f","g","h","j","k","l"),
        listOf("SHIFT","z","x","c","v","b","n","m","DEL")
    )

    private val rowsSymbols1 = listOf(
        listOf("1","2","3","4","5","6","7","8","9","0"),
        listOf("@","#","₹","_","&","-","+","(",")","/"),
        listOf("MORE_SYM","*","\\"","'",":",";","!","?","DEL")
    )

    private val rowsSymbols2 = listOf(
        listOf("~","\`","|","•","√","π","÷","×","¶","Δ"),
        listOf("£","€","¥","¢","^","°","=","{","}","\\\\"),
        listOf("SYM1","%","©","®","™","✓","[","]","DEL")
    )

    init { syncPaints() }

    private fun scaleFactor(): Float = if (isPreview) 0.72f else 1f

    private fun syncPaints() {
        val sc = scaleFactor()
        bgPaint.color = config.canvasBg
        dimPaint.color = Color.argb((config.wallpaperDimPercent * 2.55f).toInt().coerceIn(0, 235), 0, 0, 0)
        shadowPaint.color = Color.argb((config.keyShadowStrength * 1.6f).toInt().coerceIn(0, 180), 0, 0, 0)
        borderPaint.color = config.borderColor
        val bw = if (config.keyShape == "outlined") config.keyBorderWidthDp.coerceAtLeast(1.6f) else config.keyBorderWidthDp
        borderPaint.strokeWidth = dp(bw * sc)
        glowBorderPaint.color = config.accentBg
        glowBorderPaint.alpha = 115
        glowBorderPaint.strokeWidth = dp((bw + 1.8f) * sc)
        lipPaint.color = Color.argb(95, 0, 0, 0)

        textPaint.color = config.keyText
        textPaint.textSize = sp(config.keyLabelSp * sc)
        textPaint.typeface = resolveTypeface()
        if (config.keyLabelShadow) {
            textPaint.setShadowLayer(dp(2f), 0f, dp(1f), Color.argb(170, 0, 0, 0))
        } else {
            textPaint.clearShadowLayer()
        }

        hintPaint.color = config.hintText
        hintPaint.textSize = sp(config.hintLabelSp * sc)
        hintPaint.typeface = Typeface.SANS_SERIF
        hintPaint.textAlign = when (config.hintPosition) {
            "left" -> Paint.Align.LEFT
            "center" -> Paint.Align.CENTER
            else -> Paint.Align.RIGHT
        }

        popupPaint.color = config.keyPressedBg
        popupTextPaint.color = config.keyText
        popupTextPaint.textSize = sp((config.keyLabelSp + 6f) * sc)
        popupTextPaint.typeface = resolveTypeface()

        val trailAlpha = (config.trailOpacityPercent * 2.55f).toInt().coerceIn(40, 255)
        trailPaint.color = config.trailColor
        trailPaint.alpha = trailAlpha
        trailPaint.strokeWidth = dp(config.trailWidthDp * sc)
        trailPaint.pathEffect = if (config.trailStyle == "dotted") {
            DashPathEffect(floatArrayOf(dp(2f), dp(10f)), 0f)
        } else null
        trailGlowPaint.color = config.trailColor
        trailGlowPaint.alpha = (trailAlpha * 0.35f).toInt()
        trailGlowPaint.strokeWidth = dp(config.trailWidthDp * 2.2f * sc)
    }

    private fun resolveTypeface(): Typeface {
        val style = if (config.keyLabelBold) Typeface.BOLD else Typeface.NORMAL
        return when (config.keycapFont) {
            "jetbrains-mono" -> Typeface.create(Typeface.MONOSPACE, style)
            "fraunces", "lora", "playfair" -> Typeface.create(Typeface.SERIF, style)
            "bricolage", "outfit" -> Typeface.create(Typeface.SANS_SERIF, Typeface.BOLD)
            "italic" -> Typeface.create(Typeface.SANS_SERIF, if (config.keyLabelBold) Typeface.BOLD_ITALIC else Typeface.ITALIC)
            "cursive" -> Typeface.create(Typeface.SERIF, Typeface.ITALIC)
            else -> Typeface.create(Typeface.SANS_SERIF, style)
        }
    }

    fun updateConfig(newConfig: ThemeConfig) {
        config = newConfig
        activeLanguage = config.primaryLanguage
        syncPaints()
        requestLayout()
        invalidate()
    }

    fun setLanguage(code: String) {
        activeLanguage = code
        invalidate()
    }

    fun setInputMode(isNumber: Boolean, isPhone: Boolean, isPlainTextOnly: Boolean) {
        numpadMode = isNumber || isPhone
        phoneMode = isPhone
        bypassOutputStyle = isPlainTextOnly || numpadMode
        if (bypassOutputStyle) shifted = false
        else shifted = config.autoCapitalize
        if (!numpadMode) {
            symbolsMode = false
            symbolsPage2 = false
        }
        requestLayout()
        invalidate()
    }

    private fun buildBottomRow(): List<String> {
        val row = mutableListOf(if (symbolsMode) "ABC" else "SYM")
        if (config.showEmojiKey) row.add("EMOJI")
        if (config.showCommaKey) row.add(",")
        if (config.showGlobeKey) row.add("LANG")
        row.add("SPACE")
        if (config.showPeriodKey) row.add(".")
        row.add("MIC")
        row.add("ENTER")
        return row
    }

    override fun onMeasure(widthMeasureSpec: Int, heightMeasureSpec: Int) {
        val sc = scaleFactor()
        val w = MeasureSpec.getSize(widthMeasureSpec)
        val hasNumRow = !numpadMode && config.showNumberRow && !symbolsMode
        val numH = if (hasNumRow) {
            dp(config.keyHeightDp * sc) * (config.numberRowScalePercent / 100f) + dp(config.verticalGapDp * sc)
        } else 0f
        val rowMult = if (numpadMode) 1.08f else 1f
        val bodyH = 4 * dp(config.keyHeightDp * sc * rowMult) + 5 * dp(config.verticalGapDp * sc) + dp(config.bottomPaddingDp * sc)
        setMeasuredDimension(w, (numH + bodyH).toInt())
    }

    private fun layoutKeys(totalWidth: Int) {
        keyBoxes.clear()
        val sc = scaleFactor()
        val gapX = dp(config.horizontalGapDp * sc)
        val gapY = dp(config.verticalGapDp * sc)
        val keyH = dp(config.keyHeightDp * sc)
        val sidePad = dp(config.sideMarginDp * sc)
        val innerW = (totalWidth - sidePad * 2f).coerceAtLeast(100f)

        val widthScale = when (config.handedMode) {
            "left", "right" -> 0.80f
            else -> config.keyWidthPercent / 100f
        }
        val areaWidth = innerW * widthScale
        val offsetX = when (config.handedMode) {
            "right" -> totalWidth - sidePad - areaWidth
            "left" -> sidePad
            else -> (totalWidth - areaWidth) / 2f
        }
        val splitGap = if (config.handedMode == "split" && !numpadMode) dp(26f * sc) else 0f

        var y = gapY

        if (numpadMode) {
            val nh = keyH * 1.08f
            val nRows = if (phoneMode) rowsPhonepad else rowsNumpad
            nRows.forEach { row ->
                val usableW = areaWidth - gapX * (row.size + 1)
                val kw = usableW / row.size
                var x = offsetX + gapX
                row.forEach { label ->
                    keyBoxes.add(KeyHitbox(label, RectF(x, y, x + kw, y + nh)))
                    x += kw + gapX
                }
                y += nh + gapY
            }
            return
        }

        if (config.showNumberRow && !symbolsMode) {
            val nh = keyH * (config.numberRowScalePercent / 100f)
            val usableW = areaWidth - gapX * (qwertyHints.size + 1) - splitGap
            val kw = usableW / qwertyHints.size
            var x = offsetX + gapX
            qwertyHints.forEachIndexed { i, n ->
                if (i == 5 && splitGap > 0f) x += splitGap
                keyBoxes.add(KeyHitbox(n, RectF(x, y, x + kw, y + nh)))
                x += kw + gapX
            }
            y += nh + gapY
        }

        val bodyRows = when {
            symbolsMode && symbolsPage2 -> rowsSymbols2
            symbolsMode -> rowsSymbols1
            else -> rowsAlpha
        }

        bodyRows.forEachIndexed { rowIdx, row ->
            val weights = row.map { label ->
                when (label) {
                    "SHIFT", "DEL", "MORE_SYM", "SYM1" -> 1.45f
                    else -> 1f
                }
            }
            val totalWeight = weights.sum()
            val rowPad = if (!symbolsMode && rowIdx == 1) dp(12f * sc) else 0f
            val usableW = areaWidth - rowPad * 2 - gapX * (row.size + 1) - splitGap
            var x = offsetX + rowPad + gapX
            val splitAt = row.size / 2
            row.forEachIndexed { i, label ->
                if (i == splitAt && splitGap > 0f) x += splitGap
                val kw = usableW * (weights[i] / totalWeight)
                val hint = when {
                    !symbolsMode && rowIdx == 0 && config.showSymbolHints -> qwertyHints[i]
                    !symbolsMode && rowIdx == 1 && config.showAllKeyHints && i < row2Hints.size -> row2Hints[i]
                    !symbolsMode && rowIdx == 2 && config.showAllKeyHints && i in 1..7 -> row3Hints[i - 1]
                    else -> null
                }
                keyBoxes.add(KeyHitbox(label, RectF(x, y, x + kw, y + keyH), hint))
                x += kw + gapX
            }
            y += keyH + gapY
        }

        val bottomRow = buildBottomRow()
        val bWeights = bottomRow.map { label ->
            when (label) {
                "SPACE" -> 3.6f
                "SYM", "ABC", "ENTER" -> 1.35f
                ",", "." -> 0.85f
                else -> 0.95f
            }
        }
        val bTotal = bWeights.sum()
        val bUsable = areaWidth - gapX * (bottomRow.size + 1) - (if (splitGap > 0f) splitGap * 0.6f else 0f)
        var bx = offsetX + gapX
        bottomRow.forEachIndexed { i, label ->
            val kw = bUsable * (bWeights[i] / bTotal)
            keyBoxes.add(KeyHitbox(label, RectF(bx, y, bx + kw, y + keyH)))
            bx += kw + gapX
            if (label == "SPACE" && splitGap > 0f) bx += splitGap * 0.6f
        }
    }

    private fun resolveRadius(rect: RectF): Float {
        val sc = scaleFactor()
        return when (config.keyShape) {
            "pill" -> rect.height() / 2f
            "square" -> dp(2f * sc)
            else -> dp(config.keyRadiusDp * sc)
        }
    }

    private fun drawWallpaperLayer(canvas: Canvas) {
        canvas.drawRect(0f, 0f, width.toFloat(), height.toFloat(), bgPaint)
        val wp = GifMediaEngine.getWallpaperBitmap(context, config, width, height) ?: return
        val dst = RectF(0f, 0f, width.toFloat(), height.toFloat())
        when (config.wallpaperFitMode) {
            "stretch" -> canvas.drawBitmap(wp, null, dst, null)
            "center" -> {
                val left = (width - wp.width) / 2f
                val top = (height - wp.height) / 2f
                canvas.drawBitmap(wp, left, top, null)
            }
            else -> {
                // Crop fill
                val viewRatio = width.toFloat() / height.toFloat().coerceAtLeast(1f)
                val bmpRatio = wp.width.toFloat() / wp.height.toFloat().coerceAtLeast(1f)
                val src = if (bmpRatio > viewRatio) {
                    val cropW = (wp.height * viewRatio).toInt()
                    val sx = (wp.width - cropW) / 2
                    Rect(sx, 0, sx + cropW, wp.height)
                } else {
                    val cropH = (wp.width / viewRatio).toInt()
                    val sy = (wp.height - cropH) / 2
                    Rect(0, sy, wp.width, sy + cropH)
                }
                canvas.drawBitmap(wp, src, dst, null)
            }
        }
        if (config.wallpaperDimPercent > 0) {
            canvas.drawRect(dst, dimPaint)
        }
    }

    override fun onDraw(canvas: Canvas) {
        drawWallpaperLayer(canvas)
        layoutKeys(width)
        val sc = scaleFactor()

        for (kb in keyBoxes) {
            val isPressed = kb == pressedKey
            val rect = if (isPressed && config.keyPressScale) {
                val grow = dp(2.2f * sc)
                RectF(kb.rect.left - grow, kb.rect.top - grow, kb.rect.right + grow, kb.rect.bottom + grow)
            } else kb.rect

            val r = resolveRadius(rect)
            val isAccent = kb.label == "ENTER"
            val isShiftActive = kb.label == "SHIFT" && shifted
            val isMod = kb.label in listOf("SHIFT", "DEL", "SYM", "ABC", "LANG", "MIC", "EMOJI", "MORE_SYM", "SYM1")

            // Shadows & 3D mechanical depth
            if ((config.keyShadow || config.keyShape == "3d") && config.keyShape != "flat" && config.keyShape != "outlined" && config.keyShadowStrength > 0) {
                val off = when (config.keyShape) {
                    "3d" -> dp(3.5f * sc)
                    "raised" -> dp((config.keyShadowOffsetDp + 1.5f) * sc)
                    else -> dp(config.keyShadowOffsetDp * sc)
                }
                canvas.drawRoundRect(RectF(rect.left, rect.top + off, rect.right, rect.bottom + off), r, r, shadowPaint)
            }

            // Key fill
            if (config.keyShape == "outlined" && !isAccent && !isPressed) {
                keyPaint.color = Color.TRANSPARENT
            } else {
                keyPaint.color = when {
                    isPressed && config.keyPressFlash -> config.accentBg
                    isPressed -> config.keyPressedBg
                    isAccent || isShiftActive -> config.accentBg
                    isMod -> config.modifierBg
                    else -> config.keyBg
                }
                val baseAlpha = when {
                    isPressed && config.keyPressFlash -> 185
                    config.keyShape == "glass" -> (config.keyOpacityPercent * 0.45f * 2.55f).toInt().coerceIn(30, 150)
                    else -> (255 * (config.keyOpacityPercent / 100f)).toInt()
                }
                keyPaint.alpha = baseAlpha
            }
            canvas.drawRoundRect(rect, r, r, keyPaint)

            // 3D bottom lip highlight
            if (config.keyBorderStyle == "3d" || config.keyShape == "3d") {
                canvas.drawRoundRect(RectF(rect.left + dp(1f), rect.bottom - dp(3f * sc), rect.right - dp(1f), rect.bottom), r, r, lipPaint)
            }

            // Key boundaries / borders
            val hasBorder = config.keyBorderStyle != "none" && (config.keyBorderWidthDp > 0f || config.keyShape == "outlined" || config.keyShape == "glass")
            if (hasBorder && !isAccent) {
                when (config.keyBorderStyle) {
                    "glow" -> {
                        canvas.drawRoundRect(rect, r, r, glowBorderPaint)
                        canvas.drawRoundRect(rect, r, r, borderPaint)
                    }
                    "top" -> {
                        canvas.drawLine(rect.left + r, rect.top + dp(1f), rect.right - r, rect.top + dp(1f), borderPaint)
                    }
                    "3d" -> {
                        canvas.drawRoundRect(rect, r, r, borderPaint)
                    }
                    else -> canvas.drawRoundRect(rect, r, r, borderPaint)
                }
            }

            textPaint.color = if (isAccent || isShiftActive || (isPressed && config.keyPressFlash)) config.accentText else config.keyText
            textPaint.textSize = when {
                numpadMode && kb.label.length == 1 && kb.label[0].isDigit() -> sp((config.keyLabelSp + 5f).coerceAtLeast(18f) * sc)
                kb.label in listOf("SYM", "ABC", "MORE_SYM", "SYM1") -> sp((config.keyLabelSp - 3f).coerceAtLeast(10f) * sc)
                kb.label == "SPACE" -> sp(11.5f * sc)
                else -> sp(config.keyLabelSp * sc)
            }

            val useUpper = when {
                bypassOutputStyle -> shifted
                config.textCaseMode == "upper" -> true
                config.textCaseMode == "lower" -> false
                else -> shifted
            }

            val display = when (kb.label) {
                "SPACE" -> if (numpadMode) "␣" else when (config.spacebarLabelMode) {
                    "brand" -> "My Keyboard"
                    "hidden" -> ""
                    else -> dictionary.getLanguageName(activeLanguage)
                }
                "SHIFT" -> if (shifted) "⬆" else "⇧"
                "DEL" -> "⌫"
                "ENTER" -> "↵"
                "MIC" -> "🎙"
                "LANG" -> "🌐"
                "EMOJI" -> "😊"
                "SYM" -> "?123"
                "ABC" -> "ABC"
                "MORE_SYM" -> "=<"
                "SYM1" -> "?123"
                else -> if (kb.label.length == 1 && useUpper) kb.label.uppercase() else kb.label
            }

            if (display.isNotEmpty()) {
                val textY = rect.centerY() - (textPaint.descent() + textPaint.ascent()) / 2f
                canvas.drawText(display, rect.centerX(), textY, textPaint)
            }

            val hintStr = kb.hint
            if (!hintStr.isNullOrEmpty()) {
                val hx = when (config.hintPosition) {
                    "left" -> rect.left + dp(4f * sc)
                    "center" -> rect.centerX()
                    else -> rect.right - dp(4f * sc)
                }
                canvas.drawText(hintStr, hx, rect.top + dp(10.5f * sc), hintPaint)
            }
        }

        // Glide trail
        if (config.showGlideTrail && activeTrail.size > 1) {
            val p = Path()
            p.moveTo(activeTrail[0].x, activeTrail[0].y)
            for (i in 1 until activeTrail.size) {
                val prev = activeTrail[i - 1]
                val curr = activeTrail[i]
                p.quadTo(prev.x, prev.y, (prev.x + curr.x) / 2f, (prev.y + curr.y) / 2f)
            }
            if (config.trailStyle == "rainbow") {
                trailPaint.shader = LinearGradient(
                    0f, 0f, width.toFloat(), height.toFloat(),
                    intArrayOf(Color.parseColor("#EC4899"), Color.parseColor("#F59E0B"), Color.parseColor("#22C55E"), Color.parseColor("#38BDF8")),
                    null, Shader.TileMode.CLAMP
                )
            } else {
                trailPaint.shader = null
            }
            if (config.trailStyle == "glow" || config.trailStyle == "rainbow") {
                canvas.drawPath(p, trailGlowPaint)
            }
            canvas.drawPath(p, trailPaint)
        }

        // Key-press popup bubble
        val pk = pressedKey
        if (config.showKeyPopup && !isPreview && pk != null && !isGliding && pk.label.length == 1) {
            val pw = (pk.rect.width() * 1.15f).coerceAtLeast(dp(38f))
            val ph = dp(48f)
            val left = (pk.cx - pw / 2f).coerceIn(dp(2f), (width - pw - dp(2f)).coerceAtLeast(dp(2f)))
            val top = (pk.rect.top - ph - dp(6f)).coerceAtLeast(dp(2f))
            val popRect = RectF(left, top, left + pw, top + ph)
            canvas.drawRoundRect(popRect, dp(10f), dp(10f), popupPaint)
            canvas.drawRoundRect(popRect, dp(10f), dp(10f), borderPaint)
            val popHint = pk.hint
            val popText = if (longPressTriggered && !popHint.isNullOrEmpty()) popHint
            else if (config.textCaseMode == "upper" || (config.textCaseMode == "smart" && shifted)) pk.label.uppercase()
            else pk.label
            val py = popRect.centerY() - (popupTextPaint.descent() + popupTextPaint.ascent()) / 2f
            canvas.drawText(popText, popRect.centerX(), py, popupTextPaint)
        }
    }

    override fun onTouchEvent(event: MotionEvent): Boolean {
        if (isPreview) return false
        val x = event.x
        val y = event.y
        when (event.actionMasked) {
            MotionEvent.ACTION_DOWN -> {
                touchStartX = x
                touchStartY = y
                lastScrubX = x
                isGliding = false
                longPressTriggered = false
                activeTrail.clear()
                activeTrail.add(PointF(x, y))
                pressedKey = keyBoxes.firstOrNull { it.rect.contains(x, y) }
                if (!pressedKey?.hint.isNullOrEmpty()) handler.postDelayed(longPressRunnable, config.longPressMs)
                invalidate()
            }
            MotionEvent.ACTION_MOVE -> {
                if (abs(x - touchStartX) > dp(14f) || abs(y - touchStartY) > dp(14f)) {
                    handler.removeCallbacks(longPressRunnable)
                }
                if (pressedKey?.label == "SPACE" && config.spacebarGestureMode == "cursor" && config.swipeSpacebarCursor) {
                    val delta = x - lastScrubX
                    if (abs(delta) > dp(16f)) {
                        onCursorMove(if (delta > 0) 1 else -1)
                        lastScrubX = x
                    }
                    return true
                }
                if (config.glideEnabled && !bypassOutputStyle && pressedKey != null && pressedKey!!.label.length == 1 && !symbolsMode) {
                    activeTrail.add(PointF(x, y))
                    if (abs(x - touchStartX) > dp(22f) || abs(y - touchStartY) > dp(22f)) isGliding = true
                    invalidate()
                }
            }
            MotionEvent.ACTION_UP -> {
                handler.removeCallbacks(longPressRunnable)
                val startKey = pressedKey
                if (longPressTriggered) {
                    // Already emitted hint
                } else if (startKey?.label == "DEL" && config.swipeBackspaceDeleteWord && (touchStartX - x) > dp(40f)) {
                    onDelete(true)
                } else if (startKey?.label == "SPACE" && !numpadMode && config.spacebarGestureMode == "language" && abs(x - touchStartX) > dp(32f)) {
                    onLanguageCycle()
                } else if (isGliding && !bypassOutputStyle && activeTrail.size >= 3 && !symbolsMode) {
                    val matches = GlideDecoder.decode(activeTrail, keyBoxes, dictionary.getAllWords(activeLanguage))
                    if (matches.isNotEmpty()) onGlideResult(matches)
                } else if (startKey != null) {
                    when (startKey.label) {
                        "SHIFT" -> shifted = !shifted
                        "DEL" -> onDelete(false)
                        "ENTER" -> onEnter()
                        "SPACE" -> onKeyCommit(" ")
                        "MIC" -> onVoiceClick()
                        "EMOJI" -> onEmojiClick()
                        "LANG" -> onLanguageCycle()
                        "SYM" -> { symbolsMode = true; symbolsPage2 = false }
                        "ABC" -> { numpadMode = false; symbolsMode = false; symbolsPage2 = false; requestLayout() }
                        "MORE_SYM" -> symbolsPage2 = true
                        "SYM1" -> symbolsPage2 = false
                        else -> {
                            val ch = if (startKey.label.length == 1 && shifted) startKey.label.uppercase() else startKey.label
                            // CRITICAL: NEVER apply custom Unicode fonts on PIN / Number / Password / Email / URL fields!
                            val out = if (bypassOutputStyle || numpadMode) ch else UnicodeStyler.transform(ch, config.outputTextStyle)
                            onKeyCommit(out)
                            if (shifted && (bypassOutputStyle || config.textCaseMode != "upper") && startKey.label.length == 1 && startKey.label[0].isLetter()) {
                                shifted = false
                            }
                        }
                    }
                }
                pressedKey = null
                isGliding = false
                longPressTriggered = false
                activeTrail.clear()
                invalidate()
            }
            MotionEvent.ACTION_CANCEL -> {
                handler.removeCallbacks(longPressRunnable)
                pressedKey = null
                isGliding = false
                activeTrail.clear()
                invalidate()
            }
        }
        return true
    }
}
`,

    'app/src/main/java/com/typecraft/ime/TypeCraftIME.kt': `package com.typecraft.ime

import android.content.ClipDescription
import android.content.ClipboardManager
import android.content.Context
import android.content.Intent
import android.graphics.Color
import android.graphics.drawable.AnimationDrawable
import android.graphics.drawable.GradientDrawable
import android.inputmethodservice.InputMethodService
import android.media.AudioManager
import android.net.Uri
import android.os.Build
import android.os.Bundle
import android.os.VibrationEffect
import android.os.Vibrator
import android.speech.RecognitionListener
import android.speech.RecognizerIntent
import android.speech.SpeechRecognizer
import android.text.Editable
import android.text.InputType
import android.text.TextWatcher
import android.view.Gravity
import android.view.KeyEvent
import android.view.View
import android.view.ViewGroup
import android.view.inputmethod.EditorInfo
import android.widget.Button
import android.widget.EditText
import android.widget.FrameLayout
import android.widget.GridLayout
import android.widget.HorizontalScrollView
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.TextView
import android.widget.Toast
import androidx.core.view.inputmethod.EditorInfoCompat
import androidx.core.view.inputmethod.InputConnectionCompat
import androidx.core.view.inputmethod.InputContentInfoCompat
import org.json.JSONArray
import org.json.JSONObject

private enum class ActiveDrawer { NONE, MORE, EMOJI, STICKERS, GIFS, KITCHEN, CLIPBOARD, EDIT, AI }
private data class ClipEntry(val text: String, val pinned: Boolean)

class TypeCraftIME : InputMethodService() {
    private lateinit var config: ThemeConfig
    private lateinit var dictionary: DictionaryEngine
    private lateinit var rootView: LinearLayout
    private lateinit var topBar: LinearLayout
    private lateinit var suggestionScroll: HorizontalScrollView
    private lateinit var suggestionRow: LinearLayout
    private lateinit var drawerContainer: LinearLayout
    private lateinit var keyboardWrapper: LinearLayout
    private lateinit var keyboardView: KeyboardCanvasView
    private var speechRecognizer: SpeechRecognizer? = null
    private var activeLanguage = "en"
    private var currentWord = StringBuilder()
    private var activeDrawer = ActiveDrawer.NONE
    private var suggestionsExpanded = false
    private var lastCandidates: List<String> = emptyList()
    private var activeEmojiCat = 0
    private var kitchenBase = "😀"
    private var kitchenMixer = "🔥"
    private var lastSpaceMs = 0L
    private var editorInfoRef: EditorInfo? = null
    private var isNumberField = false
    private var isPhoneField = false
    private var isPasswordOrCodeField = false
    private var activeGifCategory = "all"
    private var gifQuery = ""
    private var gifPage = 0
    private val undoStack = ArrayDeque<String>()
    private val clipPrefsKey = "clipboard_history_json"

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun roundedBg(color: Int, radiusDp: Int = 10, strokeColor: Int = Color.TRANSPARENT): GradientDrawable {
        return GradientDrawable().apply {
            setColor(color)
            cornerRadius = dp(radiusDp).toFloat()
            if (strokeColor != Color.TRANSPARENT) setStroke(dp(1), strokeColor)
        }
    }

    override fun onCreate() {
        super.onCreate()
        config = ThemeConfig.load(this)
        dictionary = DictionaryEngine(this)
        activeLanguage = config.primaryLanguage
        captureSystemClipboard()
    }

    private fun inspectEditorInfo(info: EditorInfo?) {
        editorInfoRef = info
        val type = info?.inputType ?: 0
        val cls = type and InputType.TYPE_MASK_CLASS
        val variation = type and InputType.TYPE_MASK_VARIATION
        isPhoneField = cls == InputType.TYPE_CLASS_PHONE
        isNumberField = cls == InputType.TYPE_CLASS_NUMBER || cls == InputType.TYPE_CLASS_DATETIME
        val isNumPass = cls == InputType.TYPE_CLASS_NUMBER && variation == InputType.TYPE_NUMBER_VARIATION_PASSWORD
        val isTextPass = cls == InputType.TYPE_CLASS_TEXT && (
            variation == InputType.TYPE_TEXT_VARIATION_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_VISIBLE_PASSWORD ||
            variation == InputType.TYPE_TEXT_VARIATION_WEB_PASSWORD
        )
        val isEmailOrUrl = cls == InputType.TYPE_CLASS_TEXT && (
            variation == InputType.TYPE_TEXT_VARIATION_EMAIL_ADDRESS ||
            variation == InputType.TYPE_TEXT_VARIATION_WEB_EMAIL_ADDRESS ||
            variation == InputType.TYPE_TEXT_VARIATION_URI
        )
        isPasswordOrCodeField = isNumPass || isTextPass || isEmailOrUrl || isNumberField || isPhoneField
    }

    override fun onStartInput(attribute: EditorInfo?, restarting: Boolean) {
        super.onStartInput(attribute, restarting)
        inspectEditorInfo(attribute)
    }

    override fun onStartInputView(info: EditorInfo?, restarting: Boolean) {
        super.onStartInputView(info, restarting)
        inspectEditorInfo(info)
        currentWord.clear()
        config = ThemeConfig.load(this)
        dictionary.reloadCustomWords(this)
        activeLanguage = config.primaryLanguage
        if (isPasswordOrCodeField) activeDrawer = ActiveDrawer.NONE
        captureSystemClipboard()
        if (::rootView.isInitialized) {
            applyThemeToShell()
            keyboardView.updateConfig(config)
            keyboardView.setInputMode(isNumberField, isPhoneField, isPasswordOrCodeField)
            renderTopBar()
            renderDrawer()
            refreshSuggestions()
        }
    }

    override fun onCreateInputView(): View {
        rootView = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(config.toolbarBg)
        }

        topBar = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
            setPadding(dp(8), dp(4), dp(8), dp(4))
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(config.toolbarHeightDp))
        }
        rootView.addView(topBar)

        suggestionScroll = HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.MATCH_PARENT, 1f)
        }
        suggestionRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        suggestionScroll.addView(suggestionRow)

        drawerContainer = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            visibility = View.GONE
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(255))
        }
        rootView.addView(drawerContainer)

        keyboardWrapper = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT)
        }

        keyboardView = KeyboardCanvasView(
            context = this,
            config = config,
            dictionary = dictionary,
            isPreview = false,
            onKeyCommit = { text -> handleCommit(text) },
            onDelete = { deleteWord -> handleDelete(deleteWord) },
            onEnter = {
                vibrateAndClick(true)
                val ic = currentInputConnection
                val ei = editorInfoRef
                val action = (ei?.imeOptions ?: 0) and EditorInfo.IME_MASK_ACTION
                val noAction = ((ei?.imeOptions ?: 0) and EditorInfo.IME_FLAG_NO_ENTER_ACTION) != 0
                val handled = if (ic != null && !noAction && action in listOf(
                    EditorInfo.IME_ACTION_GO,
                    EditorInfo.IME_ACTION_SEARCH,
                    EditorInfo.IME_ACTION_SEND,
                    EditorInfo.IME_ACTION_NEXT,
                    EditorInfo.IME_ACTION_DONE,
                    EditorInfo.IME_ACTION_PREVIOUS
                )) {
                    ic.performEditorAction(action)
                } else false
                if (!handled) {
                    if (isNumberField || isPhoneField || isPasswordOrCodeField) {
                        sendDownUpKeyEvents(KeyEvent.KEYCODE_ENTER)
                    } else {
                        ic?.commitText("\\n", 1)
                    }
                }
                currentWord.clear()
                refreshSuggestions()
            },
            onVoiceClick = { startVoiceTyping() },
            onEmojiClick = { toggleDrawer(ActiveDrawer.EMOJI) },
            onCursorMove = { dir ->
                val ic = currentInputConnection ?: return@KeyboardCanvasView
                if (dir > 0) sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_RIGHT)
                else sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_LEFT)
                ic.finishComposingText()
            },
            onGlideResult = { matches ->
                if (isPasswordOrCodeField) return@KeyboardCanvasView
                val top = matches.firstOrNull() ?: return@KeyboardCanvasView
                val out = UnicodeStyler.transform(top, config.outputTextStyle)
                val suffix = if (config.autoSpaceAfterGlide) " " else ""
                currentInputConnection?.commitText(out + suffix, 1)
                currentWord.clear()
                lastCandidates = matches
                renderSuggestions(matches)
            },
            onLanguageCycle = { cycleLanguage() }
        )
        keyboardView.setInputMode(isNumberField, isPhoneField, isPasswordOrCodeField)

        keyboardWrapper.addView(keyboardView)
        rootView.addView(keyboardWrapper)

        applyThemeToShell()
        renderTopBar()
        refreshSuggestions()
        return rootView
    }

    private fun applyThemeToShell() {
        rootView.setBackgroundColor(config.toolbarBg)
        val tbAlpha = (config.toolbarOpacityPercent * 2.55f).toInt().coerceIn(0, 255)
        topBar.setBackgroundColor(Color.argb(tbAlpha, Color.red(config.toolbarBg), Color.green(config.toolbarBg), Color.blue(config.toolbarBg)))
        topBar.layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(config.toolbarHeightDp))
        drawerContainer.setBackgroundColor(config.canvasBg)
        topBar.visibility = if (config.showToolbar) View.VISIBLE else View.GONE
    }

    private fun saveAndApply(newCfg: ThemeConfig) {
        config = newCfg
        ThemeConfig.save(this, newCfg)
        applyThemeToShell()
        keyboardView.updateConfig(newCfg)
        renderTopBar()
        renderDrawer()
        refreshSuggestions()
    }

    private fun cycleLanguage() {
        val list = config.enabledLanguages.ifEmpty { listOf("en", "hi") }
        val idx = list.indexOf(activeLanguage).coerceAtLeast(0)
        activeLanguage = list[(idx + 1) % list.size]
        saveAndApply(config.copy(primaryLanguage = activeLanguage))
    }

    private fun toggleDrawer(target: ActiveDrawer) {
        activeDrawer = if (activeDrawer == target) ActiveDrawer.NONE else target
        suggestionsExpanded = false
        renderTopBar()
        renderDrawer()
    }

    private fun sendMediaToApp(uri: Uri?, mimeType: String, label: String, fallbackText: String) {
        val ic = currentInputConnection
        val ei = editorInfoRef
        if (uri != null && ic != null && ei != null) {
            val accepted = EditorInfoCompat.getContentMimeTypes(ei)
            val supportsMime = accepted.any { pattern ->
                ClipDescription.compareMimeTypes(mimeType, pattern)
            }
            if (supportsMime) {
                try {
                    val desc = ClipDescription(label, arrayOf(mimeType))
                    val info = InputContentInfoCompat(uri, desc, null)
                    val ok = InputConnectionCompat.commitContent(
                        ic, ei, info,
                        InputConnectionCompat.INPUT_CONTENT_GRANT_READ_URI_PERMISSION,
                        null
                    )
                    if (ok) return
                } catch (_: Exception) {}
            }
        }
        // Smart fallback for apps that don't accept direct image/gif input (like plain SMS / Notes)
        ic?.commitText("$fallbackText ", 1)
        Toast.makeText(this, "App doesn't accept GIF paste — sent reaction! Try WhatsApp/Telegram/Instagram.", Toast.LENGTH_SHORT).show()
    }

    private fun shareMediaIntent(uri: Uri?, mimeType: String) {
        if (uri == null) return
        try {
            val intent = Intent(Intent.ACTION_SEND).apply {
                type = mimeType
                putExtra(Intent.EXTRA_STREAM, uri)
                addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION or Intent.FLAG_ACTIVITY_NEW_TASK)
            }
            startActivity(Intent.createChooser(intent, "Send GIF / Sticker").apply {
                addFlags(Intent.FLAG_ACTIVITY_NEW_TASK)
            })
        } catch (_: Exception) {}
    }

    private fun renderTopBar() {
        topBar.removeAllViews()

        val moreBtn = TextView(this).apply {
            text = if (activeDrawer == ActiveDrawer.MORE) "✕" else "⊞"
            textSize = 18f
            gravity = Gravity.CENTER
            setTextColor(if (activeDrawer == ActiveDrawer.MORE) config.accentText else config.keyText)
            background = roundedBg(if (activeDrawer == ActiveDrawer.MORE) config.accentBg else config.keyBg, 8)
            layoutParams = LinearLayout.LayoutParams(dp(34), dp(28)).apply { rightMargin = dp(8) }
            setOnClickListener { toggleDrawer(ActiveDrawer.MORE) }
        }
        topBar.addView(moreBtn)

        if (activeDrawer != ActiveDrawer.NONE && activeDrawer != ActiveDrawer.MORE) {
            topBar.addView(TextView(this).apply {
                text = when (activeDrawer) {
                    ActiveDrawer.EMOJI -> "Emoji"
                    ActiveDrawer.STICKERS -> "Stickers (Tap to send)"
                    ActiveDrawer.GIFS -> "Animated GIFs (Tap to send)"
                    ActiveDrawer.KITCHEN -> "Emoji Kitchen"
                    ActiveDrawer.CLIPBOARD -> "Clipboard"
                    ActiveDrawer.EDIT -> "Edit Pad"
                    ActiveDrawer.AI -> "Offline AI Writer"
                    else -> "More"
                }
                textSize = 13f
                setTextColor(config.keyText)
                layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
            })
            topBar.addView(TextView(this).apply {
                text = "ABC"
                textSize = 12f
                gravity = Gravity.CENTER
                setTextColor(config.accentText)
                background = roundedBg(config.accentBg, 8)
                setPadding(dp(12), dp(4), dp(12), dp(4))
                setOnClickListener { toggleDrawer(ActiveDrawer.NONE) }
            })
            return
        }

        if (suggestionScroll.parent != null) (suggestionScroll.parent as ViewGroup).removeView(suggestionScroll)
        topBar.addView(suggestionScroll)

        if (config.showPredictions && lastCandidates.size > 3) {
            topBar.addView(TextView(this).apply {
                text = if (suggestionsExpanded) "▴" else "▾"
                textSize = 14f
                gravity = Gravity.CENTER
                setTextColor(config.hintText)
                layoutParams = LinearLayout.LayoutParams(dp(26), dp(26))
                setOnClickListener {
                    suggestionsExpanded = !suggestionsExpanded
                    renderTopBar()
                    renderDrawer()
                }
            })
        }

        if (config.handedMode == "left" || config.handedMode == "right") {
            topBar.addView(TextView(this).apply {
                text = "⤢"
                textSize = 14f
                gravity = Gravity.CENTER
                setTextColor(config.keyText)
                layoutParams = LinearLayout.LayoutParams(dp(26), dp(26)).apply { leftMargin = dp(4) }
                setOnClickListener { saveAndApply(config.copy(handedMode = "full")) }
            })
        }
    }

    private fun renderSuggestions(candidates: List<String>) {
        suggestionRow.removeAllViews()
        if (isPasswordOrCodeField) {
            suggestionRow.addView(TextView(this).apply {
                text = when {
                    isNumberField -> "🔢 PIN / Number Mode · Plain digits"
                    isPhoneField -> "📞 Phone Mode · Plain digits"
                    else -> "🔒 Secure Mode · Plain text (custom font paused)"
                }
                textSize = 11.5f
                setTextColor(config.accentBg)
                setPadding(dp(8), 0, dp(8), 0)
            })
            return
        }
        if (!config.showPredictions) {
            suggestionRow.addView(TextView(this).apply {
                text = "Suggestions off"
                textSize = 11.5f
                setTextColor(config.hintText)
                setPadding(dp(8), 0, dp(8), 0)
            })
            return
        }
        candidates.take(6).forEachIndexed { i, word ->
            suggestionRow.addView(TextView(this).apply {
                text = word
                textSize = 13f
                setTextColor(if (i == 0) config.accentBg else config.keyText)
                setPadding(dp(11), dp(4), dp(11), dp(4))
                background = roundedBg(if (i == 0) config.keyBg else Color.TRANSPARENT, 8)
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { rightMargin = dp(6) }
                setOnClickListener { applySuggestion(word) }
            })
        }
    }

    private fun applySuggestion(word: String) {
        vibrateAndClick()
        val ic = currentInputConnection ?: return
        if (currentWord.isNotEmpty()) ic.deleteSurroundingText(currentWord.length, 0)
        val out = UnicodeStyler.transform(word, config.outputTextStyle)
        ic.commitText("$out ", 1)
        currentWord.clear()
        lastCandidates = dictionary.predictNext(word, activeLanguage)
        renderSuggestions(lastCandidates)
        if (suggestionsExpanded) {
            suggestionsExpanded = false
            renderDrawer()
        }
    }

    private fun renderDrawer() {
        drawerContainer.removeAllViews()
        if (suggestionsExpanded && activeDrawer == ActiveDrawer.NONE) {
            drawerContainer.visibility = View.VISIBLE
            keyboardWrapper.visibility = View.VISIBLE
            drawerContainer.layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(96))
            val scroll = ScrollView(this)
            val grid = GridLayout(this).apply { columnCount = 3; setPadding(dp(8), dp(6), dp(8), dp(6)) }
            lastCandidates.take(12).forEach { w ->
                grid.addView(Button(this).apply {
                    text = w
                    isAllCaps = false
                    textSize = 12f
                    setTextColor(config.keyText)
                    background = roundedBg(config.keyBg, 8)
                    layoutParams = GridLayout.LayoutParams().apply {
                        width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                        setMargins(dp(4), dp(3), dp(4), dp(3)); height = dp(36)
                    }
                    setOnClickListener { applySuggestion(w) }
                })
            }
            scroll.addView(grid)
            drawerContainer.addView(scroll)
            return
        }

        if (activeDrawer == ActiveDrawer.NONE) {
            drawerContainer.visibility = View.GONE
            keyboardWrapper.visibility = View.VISIBLE
            return
        }

        drawerContainer.visibility = View.VISIBLE
        keyboardWrapper.visibility = View.GONE
        drawerContainer.layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(260))

        when (activeDrawer) {
            ActiveDrawer.MORE -> buildMoreDrawer()
            ActiveDrawer.EMOJI, ActiveDrawer.STICKERS, ActiveDrawer.GIFS -> buildMediaDrawer()
            ActiveDrawer.KITCHEN -> buildKitchenDrawer()
            ActiveDrawer.CLIPBOARD -> buildClipboardDrawer()
            ActiveDrawer.EDIT -> buildEditDrawer()
            ActiveDrawer.AI -> buildAiDrawer()
            ActiveDrawer.NONE -> {}
        }
    }

    private fun buildMoreDrawer() {
        val scroll = ScrollView(this)
        val wrap = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(8), dp(8), dp(8), dp(10)) }
        val grid = GridLayout(this).apply { columnCount = 3 }
        listOf(
            Triple("😊", "Emoji", ActiveDrawer.EMOJI),
            Triple("🏷️", "Stickers", ActiveDrawer.STICKERS),
            Triple("🎞️", "GIFs", ActiveDrawer.GIFS),
            Triple("🧪", "Kitchen", ActiveDrawer.KITCHEN),
            Triple("📋", "Clipboard", ActiveDrawer.CLIPBOARD),
            Triple("✥", "Edit Pad", ActiveDrawer.EDIT),
            Triple("✨", "AI Writer", ActiveDrawer.AI)
        ).forEach { (icon, label, target) ->
            grid.addView(makeTile("$icon\\n$label") { toggleDrawer(target) })
        }
        grid.addView(makeTile("🎙\\nVoice") {
            activeDrawer = ActiveDrawer.NONE; renderTopBar(); renderDrawer(); startVoiceTyping()
        })
        grid.addView(makeTile("🎨\\nCustomize") {
            startActivity(Intent(this, MainActivity::class.java).apply { addFlags(Intent.FLAG_ACTIVITY_NEW_TASK) })
        })
        wrap.addView(grid)

        wrap.addView(TextView(this).apply {
            text = "QUICK TOGGLES"
            textSize = 10f
            setTextColor(config.hintText)
            setPadding(dp(4), dp(10), dp(4), dp(4))
        })

        val tGrid = GridLayout(this).apply { columnCount = 2 }
        tGrid.addView(makeToggleChip("Numbers: \${config.topNumberMode.uppercase()}", config.topNumberMode != "off") {
            val next = when (config.topNumberMode) { "row" -> "hints"; "hints" -> "off"; else -> "row" }
            saveAndApply(config.copy(topNumberMode = next))
        })
        tGrid.addView(makeToggleChip("Key Shape: \${config.keyShape.uppercase()}", true) {
            val shapes = listOf("rounded", "pill", "square", "outlined", "flat", "raised", "3d", "glass")
            val next = shapes[(shapes.indexOf(config.keyShape) + 1) % shapes.size]
            saveAndApply(config.copy(keyShape = next))
        })
        tGrid.addView(makeToggleChip("Wallpaper: \${config.wallpaperPresetId.uppercase()}", config.wallpaperPresetId != "none" || config.hasCustomWallpaper) {
            val wps = ThemeConfig.WALLPAPER_PRESETS.map { it.id }
            val next = wps[(wps.indexOf(config.wallpaperPresetId) + 1) % wps.size]
            saveAndApply(config.copy(wallpaperPresetId = next, hasCustomWallpaper = false))
        })
        tGrid.addView(makeToggleChip("Glide: \${if (config.glideEnabled) "ON" else "OFF"}", config.glideEnabled) {
            saveAndApply(config.copy(glideEnabled = !config.glideEnabled))
        })
        tGrid.addView(makeToggleChip("Layout: \${config.handedMode.uppercase()}", config.handedMode != "full") {
            val next = when (config.handedMode) { "full" -> "left"; "left" -> "right"; "right" -> "split"; else -> "full" }
            saveAndApply(config.copy(handedMode = next))
        })
        tGrid.addView(makeToggleChip("Style: \${UnicodeStyler.displayName(config.outputTextStyle)}", config.outputTextStyle != "normal") {
            saveAndApply(config.copy(outputTextStyle = UnicodeStyler.cycleNext(config.outputTextStyle)))
        })
        tGrid.addView(makeToggleChip("Lang: \${activeLanguage.uppercase()}", true) { cycleLanguage() })
        tGrid.addView(makeToggleChip("Sound: \${if (config.soundEnabled) "ON" else "OFF"}", config.soundEnabled) {
            saveAndApply(config.copy(soundProfile = if (config.soundEnabled) "off" else "click"))
        })
        wrap.addView(tGrid)
        scroll.addView(wrap)
        drawerContainer.addView(scroll)
    }

    private fun makeTile(label: String, onClick: () -> Unit): TextView = TextView(this).apply {
        text = label
        textSize = 12f
        gravity = Gravity.CENTER
        setTextColor(config.keyText)
        background = roundedBg(config.keyBg, 10, config.borderColor)
        setPadding(dp(6), dp(10), dp(6), dp(10))
        layoutParams = GridLayout.LayoutParams().apply {
            width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
            setMargins(dp(4), dp(4), dp(4), dp(4))
        }
        setOnClickListener { vibrateAndClick(); onClick() }
    }

    private fun makeToggleChip(label: String, active: Boolean, onClick: () -> Unit): TextView = TextView(this).apply {
        text = label
        textSize = 11.5f
        gravity = Gravity.CENTER
        setTextColor(if (active) config.accentText else config.keyText)
        background = roundedBg(if (active) config.accentBg else config.keyBg, 8)
        setPadding(dp(8), dp(8), dp(8), dp(8))
        layoutParams = GridLayout.LayoutParams().apply {
            width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
            setMargins(dp(4), dp(3), dp(4), dp(3))
        }
        setOnClickListener { vibrateAndClick(); onClick() }
    }

    private fun buildMediaDrawer() {
        val tabs = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(dp(8), dp(6), dp(8), dp(4)) }
        listOf(
            "Emoji" to ActiveDrawer.EMOJI,
            "Stickers" to ActiveDrawer.STICKERS,
            "GIFs" to ActiveDrawer.GIFS,
            "Mix" to ActiveDrawer.KITCHEN
        ).forEach { (name, target) ->
            tabs.addView(TextView(this).apply {
                text = name
                textSize = 12f
                gravity = Gravity.CENTER
                setTextColor(if (activeDrawer == target) config.accentText else config.keyText)
                background = roundedBg(if (activeDrawer == target) config.accentBg else config.keyBg, 8)
                layoutParams = LinearLayout.LayoutParams(0, dp(30), 1f).apply { rightMargin = dp(4) }
                setOnClickListener { activeDrawer = target; renderTopBar(); renderDrawer() }
            })
        }
        drawerContainer.addView(tabs)

        when (activeDrawer) {
            ActiveDrawer.EMOJI -> {
                val searchBox = EditText(this).apply {
                    hint = "Search emoji (happy, love, fire, party...)"
                    textSize = 12f
                    setTextColor(config.keyText)
                    setHintTextColor(config.hintText)
                    background = roundedBg(config.keyBg, 8)
                    setPadding(dp(10), dp(4), dp(10), dp(4))
                    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(32)).apply {
                        setMargins(dp(8), dp(2), dp(8), dp(4))
                    }
                }
                drawerContainer.addView(searchBox)

                val catScroll = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false }
                val catRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(dp(8), 0, dp(8), dp(4)) }
                val emojiGridScroll = ScrollView(this).apply { layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f) }
                val emojiGrid = GridLayout(this).apply { columnCount = 7; setPadding(dp(6), dp(4), dp(6), dp(8)) }
                emojiGridScroll.addView(emojiGrid)

                fun fillGrid(items: List<String>) {
                    emojiGrid.removeAllViews()
                    items.forEach { e ->
                        emojiGrid.addView(TextView(this).apply {
                            text = e; textSize = 23f; gravity = Gravity.CENTER
                            layoutParams = GridLayout.LayoutParams().apply { width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f); height = dp(38) }
                            setOnClickListener {
                                vibrateAndClick()
                                EmojiData.pushRecent(this@TypeCraftIME, e)
                                currentInputConnection?.commitText(e, 1)
                            }
                        })
                    }
                }

                catRow.addView(TextView(this).apply {
                    text = "🕒"; textSize = 16f; gravity = Gravity.CENTER
                    setPadding(dp(8), dp(2), dp(8), dp(2))
                    background = roundedBg(if (activeEmojiCat == -1) config.accentBg else config.keyBg, 6)
                    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(28)).apply { rightMargin = dp(4) }
                    setOnClickListener { activeEmojiCat = -1; fillGrid(EmojiData.getRecents(this@TypeCraftIME)) }
                })
                EmojiData.CATEGORIES.forEachIndexed { idx, cat ->
                    catRow.addView(TextView(this).apply {
                        text = cat.icon; textSize = 16f; gravity = Gravity.CENTER
                        setPadding(dp(8), dp(2), dp(8), dp(2))
                        background = roundedBg(if (activeEmojiCat == idx) config.accentBg else config.keyBg, 6)
                        layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(28)).apply { rightMargin = dp(4) }
                        setOnClickListener { activeEmojiCat = idx; fillGrid(cat.emojis) }
                    })
                }
                catScroll.addView(catRow)
                drawerContainer.addView(catScroll)
                drawerContainer.addView(emojiGridScroll)
                fillGrid(if (activeEmojiCat == -1) EmojiData.getRecents(this) else EmojiData.CATEGORIES[activeEmojiCat].emojis)

                searchBox.addTextChangedListener(object : TextWatcher {
                    override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
                    override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                        val q = s?.toString() ?: ""
                        fillGrid(if (q.isBlank()) EmojiData.CATEGORIES[activeEmojiCat.coerceAtLeast(0)].emojis else EmojiData.search(q))
                    }
                    override fun afterTextChanged(s: Editable?) {}
                })
            }
            ActiveDrawer.STICKERS -> {
                val scroll = ScrollView(this)
                val grid = GridLayout(this).apply { columnCount = 3; setPadding(dp(6), dp(4), dp(6), dp(8)) }
                EmojiData.STICKERS.forEach { st ->
                    val iv = ImageView(this).apply {
                        setImageBitmap(GifMediaEngine.renderStickerBitmap(st, 160))
                        scaleType = ImageView.ScaleType.FIT_CENTER
                        adjustViewBounds = true
                        setPadding(dp(4), dp(4), dp(4), dp(4))
                        layoutParams = GridLayout.LayoutParams().apply {
                            width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                            height = dp(86); setMargins(dp(3), dp(3), dp(3), dp(3))
                        }
                        setOnClickListener {
                            vibrateAndClick()
                            val uri = GifMediaEngine.getOrCreateStickerUri(this@TypeCraftIME, st)
                            sendMediaToApp(uri, "image/png", st.title, st.text)
                        }
                        setOnLongClickListener {
                            shareMediaIntent(GifMediaEngine.getOrCreateStickerUri(this@TypeCraftIME, st), "image/png")
                            true
                        }
                    }
                    grid.addView(iv)
                }
                scroll.addView(grid)
                drawerContainer.addView(scroll)
            }
            ActiveDrawer.GIFS -> {
                val searchBox = EditText(this).apply {
                    hint = "Search 48 GIFs (love, laugh, gm, bhai, party...)"
                    setText(gifQuery)
                    textSize = 11.5f
                    setTextColor(config.keyText)
                    setHintTextColor(config.hintText)
                    background = roundedBg(config.keyBg, 8)
                    setPadding(dp(10), dp(4), dp(10), dp(4))
                    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(30)).apply {
                        setMargins(dp(8), dp(2), dp(8), dp(4))
                    }
                }
                drawerContainer.addView(searchBox)

                val catScroll = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false }
                val catRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(dp(8), 0, dp(8), dp(4)) }
                val pageWrap = LinearLayout(this).apply {
                    orientation = LinearLayout.VERTICAL
                    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f)
                }

                fun renderGifGrid() {
                    pageWrap.removeAllViews()
                    val filtered = EmojiData.filterGifs(activeGifCategory, gifQuery)
                    val perPage = 9
                    val totalPages = ((filtered.size + perPage - 1) / perPage).coerceAtLeast(1)
                    if (gifPage >= totalPages) gifPage = 0
                    val pageItems = filtered.drop(gifPage * perPage).take(perPage)

                    val scroll = ScrollView(this).apply {
                        layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f)
                    }
                    val grid = GridLayout(this).apply { columnCount = 3; setPadding(dp(6), dp(2), dp(6), dp(4)) }
                    if (pageItems.isEmpty()) {
                        scroll.addView(TextView(this).apply {
                            text = "No GIFs match — try: love, laugh, hype, gm, party, bhai"
                            textSize = 11.5f; gravity = Gravity.CENTER; setTextColor(config.hintText)
                            setPadding(dp(12), dp(24), dp(12), dp(24))
                        })
                    } else {
                        pageItems.forEach { gf ->
                            val frame = FrameLayout(this).apply {
                                layoutParams = GridLayout.LayoutParams().apply {
                                    width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                                    height = dp(64); setMargins(dp(3), dp(3), dp(3), dp(3))
                                }
                                background = roundedBg(Color.parseColor(gf.bgHex), 10)
                            }
                            val animDrawable: AnimationDrawable = GifMediaEngine.buildAnimationDrawable(this, gf)
                            val iv = ImageView(this).apply {
                                setImageDrawable(animDrawable)
                                scaleType = ImageView.ScaleType.CENTER_CROP
                                layoutParams = FrameLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.MATCH_PARENT)
                            }
                            iv.post { animDrawable.start() }
                            val badge = TextView(this).apply {
                                text = "GIF"; textSize = 8f; setTextColor(Color.WHITE)
                                background = roundedBg(Color.argb(165, 0, 0, 0), 4)
                                setPadding(dp(4), dp(1), dp(4), dp(1))
                                layoutParams = FrameLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply {
                                    gravity = Gravity.TOP or Gravity.START; setMargins(dp(3), dp(3), 0, 0)
                                }
                            }
                            frame.addView(iv); frame.addView(badge)
                            frame.setOnClickListener {
                                vibrateAndClick()
                                val uri = GifMediaEngine.getOrCreateGifUri(this@TypeCraftIME, gf)
                                sendMediaToApp(uri, "image/gif", gf.label, gf.payload)
                            }
                            frame.setOnLongClickListener {
                                shareMediaIntent(GifMediaEngine.getOrCreateGifUri(this@TypeCraftIME, gf), "image/gif")
                                true
                            }
                            grid.addView(frame)
                        }
                        scroll.addView(grid)
                    }
                    pageWrap.addView(scroll)

                    // Compact pagination bar keeps memory ultra-low on 2 GB RAM phones
                    val nav = LinearLayout(this).apply {
                        orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                        setPadding(dp(8), dp(2), dp(8), dp(4))
                    }
                    if (totalPages > 1) {
                        nav.addView(TextView(this).apply {
                            text = "◀ Prev"; textSize = 11f; setTextColor(config.keyText)
                            background = roundedBg(config.keyBg, 6); setPadding(dp(10), dp(3), dp(10), dp(3))
                            setOnClickListener { gifPage = if (gifPage > 0) gifPage - 1 else totalPages - 1; renderGifGrid() }
                        })
                    }
                    nav.addView(TextView(this).apply {
                        text = "\${filtered.size} GIFs · Page \${gifPage + 1}/\$totalPages (Hold=Share)"
                        textSize = 10f; gravity = Gravity.CENTER; setTextColor(config.hintText)
                        layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
                    })
                    if (totalPages > 1) {
                        nav.addView(TextView(this).apply {
                            text = "Next ▶"; textSize = 11f; setTextColor(config.accentText)
                            background = roundedBg(config.accentBg, 6); setPadding(dp(10), dp(3), dp(10), dp(3))
                            setOnClickListener { gifPage = (gifPage + 1) % totalPages; renderGifGrid() }
                        })
                    }
                    pageWrap.addView(nav)
                }

                EmojiData.GIF_CATEGORIES.forEach { (cid, cname) ->
                    catRow.addView(TextView(this).apply {
                        text = cname; textSize = 11f; gravity = Gravity.CENTER
                        setTextColor(if (activeGifCategory == cid) config.accentText else config.keyText)
                        background = roundedBg(if (activeGifCategory == cid) config.accentBg else config.keyBg, 8)
                        setPadding(dp(9), dp(3), dp(9), dp(3))
                        layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, dp(24)).apply { rightMargin = dp(4) }
                        setOnClickListener {
                            activeGifCategory = cid
                            gifPage = 0
                            renderDrawer()
                        }
                    })
                }
                catScroll.addView(catRow)
                drawerContainer.addView(catScroll)
                drawerContainer.addView(pageWrap)
                renderGifGrid()

                searchBox.addTextChangedListener(object : TextWatcher {
                    override fun beforeTextChanged(s: CharSequence?, start: Int, count: Int, after: Int) {}
                    override fun onTextChanged(s: CharSequence?, start: Int, before: Int, count: Int) {
                        gifQuery = s?.toString() ?: ""
                        gifPage = 0
                        renderGifGrid()
                    }
                    override fun afterTextChanged(s: Editable?) {}
                })
            }
            else -> {}
        }
    }

    private fun buildKitchenDrawer() {
        val wrap = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(10), dp(8), dp(10), dp(8)) }
        wrap.addView(TextView(this).apply {
            text = EmojiData.combine(kitchenBase, kitchenMixer)
            textSize = 26f; gravity = Gravity.CENTER; setTextColor(config.keyText)
            background = roundedBg(config.keyBg, 12); setPadding(dp(10), dp(14), dp(10), dp(14))
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT)
        })
        fun rowLabel(t: String) = TextView(this).apply { text = t; textSize = 10f; setTextColor(config.hintText); setPadding(dp(2), dp(8), dp(2), dp(3)) }
        wrap.addView(rowLabel("BASE EMOJI"))
        val baseScroll = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false }
        val baseRow = LinearLayout(this)
        EmojiData.KITCHEN_BASES.forEach { e ->
            baseRow.addView(TextView(this).apply {
                text = e; textSize = 22f; setPadding(dp(8), dp(4), dp(8), dp(4))
                background = roundedBg(if (e == kitchenBase) config.accentBg else config.keyBg, 8)
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { rightMargin = dp(4) }
                setOnClickListener { kitchenBase = e; renderDrawer() }
            })
        }
        baseScroll.addView(baseRow); wrap.addView(baseScroll)

        wrap.addView(rowLabel("MIX WITH"))
        val mixScroll = HorizontalScrollView(this).apply { isHorizontalScrollBarEnabled = false }
        val mixRow = LinearLayout(this)
        EmojiData.KITCHEN_MIXERS.forEach { e ->
            mixRow.addView(TextView(this).apply {
                text = e; textSize = 22f; setPadding(dp(8), dp(4), dp(8), dp(4))
                background = roundedBg(if (e == kitchenMixer) config.accentBg else config.keyBg, 8)
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { rightMargin = dp(4) }
                setOnClickListener { kitchenMixer = e; renderDrawer() }
            })
        }
        mixScroll.addView(mixRow); wrap.addView(mixScroll)

        wrap.addView(Button(this).apply {
            text = "Insert Combo"; isAllCaps = false; setTextColor(config.accentText)
            background = roundedBg(config.accentBg, 10)
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(42)).apply { topMargin = dp(10) }
            setOnClickListener {
                vibrateAndClick()
                currentInputConnection?.commitText(EmojiData.combine(kitchenBase, kitchenMixer) + " ", 1)
            }
        })
        drawerContainer.addView(wrap)
    }

    private fun loadClips(): MutableList<ClipEntry> {
        val raw = getSharedPreferences(ThemeConfig.PREFS_NAME, Context.MODE_PRIVATE).getString(clipPrefsKey, null) ?: return mutableListOf()
        return try {
            val arr = JSONArray(raw)
            val list = mutableListOf<ClipEntry>()
            for (i in 0 until arr.length()) {
                val o = arr.getJSONObject(i)
                list.add(ClipEntry(o.optString("text", ""), o.optBoolean("pinned", false)))
            }
            list.filter { it.text.isNotBlank() }.toMutableList()
        } catch (_: Exception) { mutableListOf() }
    }

    private fun saveClips(list: List<ClipEntry>) {
        val sorted = (list.filter { it.pinned } + list.filter { !it.pinned }).take(25)
        val arr = JSONArray()
        sorted.forEach { arr.put(JSONObject().apply { put("text", it.text); put("pinned", it.pinned) }) }
        getSharedPreferences(ThemeConfig.PREFS_NAME, Context.MODE_PRIVATE).edit().putString(clipPrefsKey, arr.toString()).apply()
    }

    private fun captureSystemClipboard() {
        try {
            val cm = getSystemService(CLIPBOARD_SERVICE) as? ClipboardManager ?: return
            val txt = cm.primaryClip?.getItemAt(0)?.coerceToText(this)?.toString()?.trim() ?: return
            if (txt.isEmpty()) return
            val clips = loadClips()
            if (clips.none { it.text == txt }) { clips.add(0, ClipEntry(txt, false)); saveClips(clips) }
        } catch (_: Exception) {}
    }

    private fun buildClipboardDrawer() {
        captureSystemClipboard()
        val wrap = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(8), dp(6), dp(8), dp(8)) }
        val addRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        val input = EditText(this).apply {
            hint = "Add quick snippet..."; textSize = 12f
            setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = roundedBg(config.keyBg, 8); setPadding(dp(10), dp(4), dp(10), dp(4))
            layoutParams = LinearLayout.LayoutParams(0, dp(36), 1f).apply { rightMargin = dp(6) }
        }
        val addBtn = Button(this).apply {
            text = "Save"; isAllCaps = false; setTextColor(config.accentText)
            background = roundedBg(config.accentBg, 8)
            layoutParams = LinearLayout.LayoutParams(dp(72), dp(36))
            setOnClickListener {
                val txt = input.text.toString().trim()
                if (txt.isNotEmpty()) { val clips = loadClips(); clips.add(0, ClipEntry(txt, false)); saveClips(clips); renderDrawer() }
            }
        }
        addRow.addView(input); addRow.addView(addBtn); wrap.addView(addRow)

        val scroll = ScrollView(this).apply { layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f).apply { topMargin = dp(6) } }
        val listCol = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL }
        val clips = loadClips()
        if (clips.isEmpty()) {
            listCol.addView(TextView(this).apply {
                text = "Copy any text or add a snippet above."; textSize = 12f; setTextColor(config.hintText)
                setPadding(dp(8), dp(20), dp(8), dp(20)); gravity = Gravity.CENTER
            })
        } else {
            clips.forEach { clip ->
                val row = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                    background = roundedBg(config.keyBg, 8); setPadding(dp(10), dp(8), dp(6), dp(8))
                    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(5) }
                }
                row.addView(TextView(this).apply {
                    text = (if (clip.pinned) "📌 " else "") + clip.text; maxLines = 2; textSize = 12.5f; setTextColor(config.keyText)
                    layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
                    setOnClickListener { vibrateAndClick(); currentInputConnection?.commitText(clip.text, 1) }
                })
                row.addView(TextView(this).apply {
                    text = if (clip.pinned) "★" else "☆"; textSize = 16f; setTextColor(config.accentBg)
                    setPadding(dp(8), dp(2), dp(8), dp(2))
                    setOnClickListener { saveClips(loadClips().map { if (it.text == clip.text) it.copy(pinned = !it.pinned) else it }); renderDrawer() }
                })
                row.addView(TextView(this).apply {
                    text = "✕"; textSize = 14f; setTextColor(config.hintText); setPadding(dp(8), dp(2), dp(8), dp(2))
                    setOnClickListener { saveClips(loadClips().filterNot { it.text == clip.text }); renderDrawer() }
                })
                listCol.addView(row)
            }
        }
        scroll.addView(listCol); wrap.addView(scroll); drawerContainer.addView(wrap)
    }

    private fun buildEditDrawer() {
        val grid = GridLayout(this).apply { columnCount = 4; setPadding(dp(8), dp(12), dp(8), dp(10)) }
        listOf<Pair<String, () -> Unit>>(
            "↖ Start" to { sendDownUpKeyEvents(KeyEvent.KEYCODE_MOVE_HOME) },
            "↑ Up" to { sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_UP) },
            "End ↗" to { sendDownUpKeyEvents(KeyEvent.KEYCODE_MOVE_END) },
            "⌫ Word" to { handleDelete(true) },
            "← Left" to { sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_LEFT) },
            "↓ Down" to { sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_DOWN) },
            "→ Right" to { sendDownUpKeyEvents(KeyEvent.KEYCODE_DPAD_RIGHT) },
            "Select All" to { currentInputConnection?.performContextMenuAction(android.R.id.selectAll) },
            "Copy" to { currentInputConnection?.performContextMenuAction(android.R.id.copy) },
            "Cut" to { currentInputConnection?.performContextMenuAction(android.R.id.cut) },
            "Paste" to { currentInputConnection?.performContextMenuAction(android.R.id.paste) },
            "Undo" to {
                val ic = currentInputConnection
                val prev = undoStack.removeLastOrNull()
                if (ic != null && prev != null) {
                    val now = ic.getTextBeforeCursor(500, 0)?.toString() ?: ""
                    ic.deleteSurroundingText(now.length, 0)
                    ic.commitText(prev, 1)
                }
            }
        ).forEach { (label, fn) -> grid.addView(makeTile(label) { fn() }) }
        drawerContainer.addView(grid)
    }

    private fun buildAiDrawer() {
        val scroll = ScrollView(this)
        val wrap = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(dp(8), dp(6), dp(8), dp(10)) }
        val input = EditText(this).apply {
            hint = "Optional text (or uses text in your box)..."; textSize = 12f
            setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = roundedBg(config.keyBg, 8); setPadding(dp(10), dp(6), dp(10), dp(6))
        }
        wrap.addView(input)
        val resultBox = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(0, dp(8), 0, 0) }
        fun showResults(items: List<String>, replaceMode: Boolean) {
            resultBox.removeAllViews()
            items.forEach { item ->
                val card = LinearLayout(this).apply {
                    orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                    background = roundedBg(config.keyBg, 8); setPadding(dp(10), dp(8), dp(8), dp(8))
                    layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(5) }
                }
                card.addView(TextView(this).apply {
                    text = item; textSize = 12.5f; setTextColor(config.keyText)
                    layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
                })
                card.addView(Button(this).apply {
                    text = if (replaceMode) "Replace" else "Insert"; isAllCaps = false; textSize = 11f
                    setTextColor(config.accentText); background = roundedBg(config.accentBg, 8)
                    layoutParams = LinearLayout.LayoutParams(dp(74), dp(32))
                    setOnClickListener {
                        vibrateAndClick()
                        val ic = currentInputConnection ?: return@setOnClickListener
                        if (replaceMode && input.text.isNullOrBlank()) {
                            val before = ic.getTextBeforeCursor(200, 0)?.toString() ?: ""
                            if (before.isNotEmpty()) { undoStack.addLast(before); ic.deleteSurroundingText(before.length, 0) }
                        }
                        ic.commitText("$item ", 1)
                    }
                })
                resultBox.addView(card)
            }
        }
        val chipGrid = GridLayout(this).apply { columnCount = 3; setPadding(0, dp(6), 0, 0) }
        fun src(): String {
            val typed = input.text.toString().trim()
            if (typed.isNotEmpty()) return typed
            return currentInputConnection?.getTextBeforeCursor(200, 0)?.toString()?.trim() ?: ""
        }
        chipGrid.addView(makeToggleChip("💬 Reply", true) { showResults(OfflineAiEngine.smartReplies(src(), activeLanguage), false) })
        chipGrid.addView(makeToggleChip("✨ Polish", false) { showResults(listOf(OfflineAiEngine.polish(src())), true) })
        chipGrid.addView(makeToggleChip("✂️ Shorten", false) { showResults(listOf(OfflineAiEngine.shorten(src())), true) })
        chipGrid.addView(makeToggleChip("😊 Casual", false) { showResults(listOf(OfflineAiEngine.casual(src())), true) })
        chipGrid.addView(makeToggleChip("👔 Formal", false) { showResults(listOf(OfflineAiEngine.formalize(src())), true) })
        chipGrid.addView(makeToggleChip("📝 Expand", false) { showResults(listOf(OfflineAiEngine.expand(src())), true) })
        wrap.addView(chipGrid); wrap.addView(resultBox)
        showResults(OfflineAiEngine.smartReplies(src(), activeLanguage), false)
        scroll.addView(wrap); drawerContainer.addView(scroll)
    }

    private fun handleCommit(text: String) {
        vibrateAndClick()
        val ic = currentInputConnection ?: return
        if (isPasswordOrCodeField) {
            lastSpaceMs = 0L
            // Always send plain ASCII text on PIN / Number / OTP / Password / Email / URL fields
            val ok = ic.commitText(text, 1)
            if (!ok && text.length == 1 && text[0] in '0'..'9') {
                sendDownUpKeyEvents(KeyEvent.KEYCODE_0 + (text[0] - '0'))
            }
            return
        }
        if (text == " ") {
            val now = System.currentTimeMillis()
            if (config.doubleSpacePeriod && currentWord.isEmpty() && now - lastSpaceMs < 360L) {
                ic.deleteSurroundingText(1, 0)
                ic.commitText(". ", 1)
                lastSpaceMs = 0L
                return
            }
            lastSpaceMs = now
            val wordRaw = currentWord.toString()
            val expanded = dictionary.expandShortcut(wordRaw)
            if (expanded != null) {
                ic.deleteSurroundingText(wordRaw.length, 0)
                ic.commitText(UnicodeStyler.transform(expanded, config.outputTextStyle) + " ", 1)
            } else {
                ic.commitText(" ", 1)
            }
            currentWord.clear()
            lastCandidates = dictionary.predictNext(wordRaw, activeLanguage)
            renderSuggestions(lastCandidates)
            return
        }
        lastSpaceMs = 0L
        ic.commitText(text, 1)
        if (text.length == 1 && text[0].isLetterOrDigit()) currentWord.append(text) else currentWord.clear()
        refreshSuggestions()
    }

    private fun handleDelete(deleteWord: Boolean) {
        vibrateAndClick(isDelete = true)
        val ic = currentInputConnection ?: return
        if (deleteWord) {
            val before = ic.getTextBeforeCursor(40, 0)?.toString() ?: ""
            val trimmed = before.trimEnd()
            val lastSpace = trimmed.lastIndexOf(' ')
            val count = before.length - (if (lastSpace >= 0) lastSpace + 1 else 0)
            ic.deleteSurroundingText(count.coerceAtLeast(1), 0)
            currentWord.clear()
        } else {
            ic.deleteSurroundingText(1, 0)
            if (currentWord.isNotEmpty()) currentWord.deleteCharAt(currentWord.length - 1)
        }
        refreshSuggestions()
    }

    private fun refreshSuggestions() {
        lastCandidates = dictionary.predict(currentWord.toString(), activeLanguage, 12)
        renderSuggestions(lastCandidates)
    }

    private fun startVoiceTyping() {
        if (!SpeechRecognizer.isRecognitionAvailable(this)) return
        speechRecognizer?.destroy()
        speechRecognizer = SpeechRecognizer.createSpeechRecognizer(this).apply {
            setRecognitionListener(object : RecognitionListener {
                override fun onReadyForSpeech(params: Bundle?) {}
                override fun onBeginningOfSpeech() {}
                override fun onRmsChanged(rmsdB: Float) {}
                override fun onBufferReceived(buffer: ByteArray?) {}
                override fun onEndOfSpeech() {}
                override fun onError(error: Int) {}
                override fun onResults(results: Bundle?) {
                    val spoken = results?.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION)?.firstOrNull()
                    if (!spoken.isNullOrBlank()) currentInputConnection?.commitText("$spoken ", 1)
                }
                override fun onPartialResults(partialResults: Bundle?) {}
                override fun onEvent(eventType: Int, params: Bundle?) {}
            })
        }
        speechRecognizer?.startListening(Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH).apply {
            putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM)
            putExtra(RecognizerIntent.EXTRA_LANGUAGE, dictionary.getSpeechLocale(activeLanguage))
        })
    }

    private fun vibrateAndClick(isReturn: Boolean = false, isDelete: Boolean = false) {
        if (config.soundEnabled && config.soundVolumePercent > 0) {
            try {
                val am = getSystemService(AUDIO_SERVICE) as? AudioManager
                val vol = (config.soundVolumePercent / 100f).coerceIn(0.05f, 1f)
                val fx = when {
                    isDelete && config.soundProfile == "thud" -> AudioManager.FX_KEYPRESS_DELETE
                    isReturn && config.soundProfile == "tick" -> AudioManager.FX_KEYPRESS_RETURN
                    config.soundProfile == "soft" -> AudioManager.FX_KEYPRESS_SPACEBAR
                    config.soundProfile == "tick" -> AudioManager.FX_KEYPRESS_STANDARD
                    else -> AudioManager.FX_KEY_CLICK
                }
                am?.playSoundEffect(fx, vol)
            } catch (_: Exception) {}
        }
        if (config.hapticDurationMs <= 0L) return
        val v = getSystemService(VIBRATOR_SERVICE) as? Vibrator ?: return
        if (Build.VERSION.SDK_INT >= Build.VERSION_CODES.O) {
            v.vibrate(VibrationEffect.createOneShot(config.hapticDurationMs, VibrationEffect.DEFAULT_AMPLITUDE))
        } else {
            @Suppress("DEPRECATION")
            v.vibrate(config.hapticDurationMs)
        }
    }

    override fun onDestroy() {
        speechRecognizer?.destroy()
        super.onDestroy()
    }
}
`,

    'app/src/main/java/com/typecraft/ime/MainActivity.kt': `package com.typecraft.ime

import android.Manifest
import android.content.ClipData
import android.content.ClipboardManager
import android.content.Intent
import android.graphics.Color
import android.graphics.Typeface
import android.graphics.drawable.AnimationDrawable
import android.graphics.drawable.GradientDrawable
import android.os.Bundle
import android.provider.Settings
import android.view.Gravity
import android.view.ViewGroup
import android.view.inputmethod.InputMethodManager
import android.widget.Button
import android.widget.EditText
import android.widget.GridLayout
import android.widget.HorizontalScrollView
import android.widget.ImageView
import android.widget.LinearLayout
import android.widget.ScrollView
import android.widget.SeekBar
import android.widget.Switch
import android.widget.TextView
import android.widget.Toast
import androidx.activity.result.contract.ActivityResultContracts
import androidx.appcompat.app.AppCompatActivity
import androidx.core.app.ActivityCompat

class MainActivity : AppCompatActivity() {
    private lateinit var config: ThemeConfig
    private lateinit var dictionary: DictionaryEngine
    private lateinit var rootCol: LinearLayout
    private lateinit var previewKeyboard: KeyboardCanvasView
    private lateinit var tabBar: LinearLayout
    private lateinit var tabBody: LinearLayout
    private var activeTab = "themes"
    private var activeColorSlot = "accentBg"
    private var lastTestText = ""

    private val pickWallpaper = registerForActivityResult(ActivityResultContracts.GetContent()) { uri ->
        if (uri != null) {
            val ok = GifMediaEngine.saveWallpaperFromUri(this, uri)
            if (ok) {
                save(config.copy(hasCustomWallpaper = true, wallpaperVersion = System.currentTimeMillis()), refreshBody = true)
                Toast.makeText(this, "Wallpaper set! Preview & keyboard updated.", Toast.LENGTH_SHORT).show()
            } else {
                Toast.makeText(this, "Could not load that image.", Toast.LENGTH_SHORT).show()
            }
        }
    }

    private fun dp(v: Int): Int = (v * resources.displayMetrics.density).toInt()

    private fun bg(color: Int, radiusDp: Int = 12, strokeColor: Int = Color.TRANSPARENT, strokeDp: Int = 1): GradientDrawable {
        return GradientDrawable().apply {
            setColor(color)
            cornerRadius = dp(radiusDp).toFloat()
            if (strokeColor != Color.TRANSPARENT) setStroke(dp(strokeDp), strokeColor)
        }
    }

    override fun onCreate(savedInstanceState: Bundle?) {
        super.onCreate(savedInstanceState)
        config = ThemeConfig.load(this)
        dictionary = DictionaryEngine(this)

        rootCol = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setBackgroundColor(config.canvasBg)
        }

        // Fixed Top Header + Live Keyboard Preview + Setup Buttons + Tab Bar
        val topHeader = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), dp(12), dp(12), dp(8))
        }
        val titleRow = LinearLayout(this).apply {
            orientation = LinearLayout.HORIZONTAL
            gravity = Gravity.CENTER_VERTICAL
        }
        titleRow.addView(TextView(this).apply {
            text = "My Keyboard Studio"
            textSize = 19f
            setTypeface(null, Typeface.BOLD)
            setTextColor(config.keyText)
            layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
        })
        titleRow.addView(smallBtn("Enable", true) { startActivity(Intent(Settings.ACTION_INPUT_METHOD_SETTINGS)) })
        titleRow.addView(smallBtn("Select", false) {
            (getSystemService(INPUT_METHOD_SERVICE) as InputMethodManager).showInputMethodPicker()
        })
        titleRow.addView(smallBtn("Mic", false) {
            ActivityCompat.requestPermissions(this, arrayOf(Manifest.permission.RECORD_AUDIO), 101)
        })
        topHeader.addView(titleRow)

        // LIVE Preview Keyboard (updates instantly on every slider/color/wallpaper tweak!)
        val previewWrap = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = bg(config.toolbarBg, 12, config.borderColor)
            setPadding(dp(4), dp(4), dp(4), dp(4))
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(8) }
        }
        previewKeyboard = KeyboardCanvasView(context = this, config = config, dictionary = dictionary, isPreview = true)
        previewWrap.addView(previewKeyboard)
        topHeader.addView(previewWrap)
        rootCol.addView(topHeader)

        // Category Tab Bar
        val tabScroll = HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
            setPadding(dp(10), dp(2), dp(10), dp(6))
        }
        tabBar = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        tabScroll.addView(tabBar)
        rootCol.addView(tabScroll)

        // Scrollable Settings Body
        val bodyScroll = ScrollView(this).apply {
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, 0, 1f)
        }
        tabBody = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            setPadding(dp(12), dp(4), dp(12), dp(36))
        }
        bodyScroll.addView(tabBody)
        rootCol.addView(bodyScroll)

        setContentView(rootCol)
        renderTabs()
        renderActiveTab()
    }

    private fun smallBtn(label: String, primary: Boolean, onClick: () -> Unit): TextView = TextView(this).apply {
        text = label
        textSize = 11f
        gravity = Gravity.CENTER
        setTextColor(if (primary) config.accentText else config.keyText)
        background = bg(if (primary) config.accentBg else config.keyBg, 8, config.borderColor)
        setPadding(dp(10), dp(6), dp(10), dp(6))
        layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { leftMargin = dp(5) }
        setOnClickListener { onClick() }
    }

    private fun save(newCfg: ThemeConfig, refreshBody: Boolean = false) {
        config = newCfg
        ThemeConfig.save(this, newCfg)
        rootCol.setBackgroundColor(config.canvasBg)
        previewKeyboard.updateConfig(newCfg)
        if (refreshBody) {
            renderTabs()
            renderActiveTab()
        }
    }

    private fun renderTabs() {
        tabBar.removeAllViews()
        listOf(
            "themes" to "Themes & BG",
            "keys" to "Keys & Borders",
            "fonts" to "Fonts & Hints",
            "feel" to "GIFs & Feel",
            "langs" to "Lang & Test"
        ).forEach { (id, label) ->
            val active = activeTab == id
            tabBar.addView(TextView(this).apply {
                text = label
                textSize = 12.5f
                setTypeface(null, if (active) Typeface.BOLD else Typeface.NORMAL)
                setTextColor(if (active) config.accentText else config.keyText)
                background = bg(if (active) config.accentBg else config.keyBg, 10, config.borderColor)
                setPadding(dp(14), dp(8), dp(14), dp(8))
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { rightMargin = dp(6) }
                setOnClickListener {
                    activeTab = id
                    renderTabs()
                    renderActiveTab()
                }
            })
        }
    }

    private fun card(title: String, subtitle: String? = null): LinearLayout {
        val c = LinearLayout(this).apply {
            orientation = LinearLayout.VERTICAL
            background = bg(config.toolbarBg, 14, config.borderColor)
            setPadding(dp(14), dp(12), dp(14), dp(12))
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { bottomMargin = dp(10) }
        }
        c.addView(TextView(this).apply {
            text = title; textSize = 14.5f; setTypeface(null, Typeface.BOLD); setTextColor(config.keyText)
        })
        if (!subtitle.isNullOrBlank()) {
            c.addView(TextView(this).apply {
                text = subtitle; textSize = 11f; setTextColor(config.hintText); setPadding(0, dp(2), 0, dp(6))
            })
        }
        return c
    }

    private fun addChips(parent: LinearLayout, opts: List<Pair<String, String>>, selected: String, onPick: (String) -> Unit) {
        val scroll = HorizontalScrollView(this).apply {
            isHorizontalScrollBarEnabled = false
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { topMargin = dp(5) }
        }
        val row = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        opts.forEach { (id, label) ->
            val active = id == selected
            row.addView(TextView(this).apply {
                text = label; textSize = 12f
                setTextColor(if (active) config.accentText else config.keyText)
                background = bg(if (active) config.accentBg else config.keyBg, 9, config.borderColor)
                setPadding(dp(12), dp(8), dp(12), dp(8))
                layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.WRAP_CONTENT, ViewGroup.LayoutParams.WRAP_CONTENT).apply { rightMargin = dp(6) }
                setOnClickListener { onPick(id) }
            })
        }
        scroll.addView(row); parent.addView(scroll)
    }

    private fun addSwitch(parent: LinearLayout, label: String, checked: Boolean, onChange: (Boolean) -> Unit) {
        parent.addView(Switch(this).apply {
            text = label; textSize = 12.5f; isChecked = checked; setTextColor(config.keyText)
            setPadding(0, dp(5), 0, dp(5))
            setOnCheckedChangeListener { _, v -> onChange(v) }
        })
    }

    private fun addSlider(parent: LinearLayout, label: String, min: Int, max: Int, value: Int, unit: String, onChange: (Int) -> Unit) {
        val tv = TextView(this).apply {
            text = "$label: $value$unit"; textSize = 12f; setTextColor(config.keyText)
            setPadding(0, dp(6), 0, dp(1))
        }
        val sb = SeekBar(this).apply {
            this.max = (max - min).coerceAtLeast(1)
            progress = (value - min).coerceIn(0, this.max)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(seekBar: SeekBar?, p: Int, fromUser: Boolean) {
                    val v = min + p
                    tv.text = "$label: $v$unit"
                    if (fromUser) onChange(v)
                }
                override fun onStartTrackingTouch(seekBar: SeekBar?) {}
                override fun onStopTrackingTouch(seekBar: SeekBar?) {}
            })
        }
        parent.addView(tv); parent.addView(sb)
    }

    private fun addFloatSlider(parent: LinearLayout, label: String, minX10: Int, maxX10: Int, valueX10: Int, unit: String, onChange: (Float) -> Unit) {
        val tv = TextView(this).apply {
            text = "$label: \${valueX10 / 10f}$unit"; textSize = 12f; setTextColor(config.keyText)
            setPadding(0, dp(6), 0, dp(1))
        }
        val sb = SeekBar(this).apply {
            this.max = (maxX10 - minX10).coerceAtLeast(1)
            progress = (valueX10 - minX10).coerceIn(0, this.max)
            setOnSeekBarChangeListener(object : SeekBar.OnSeekBarChangeListener {
                override fun onProgressChanged(seekBar: SeekBar?, p: Int, fromUser: Boolean) {
                    val v = (minX10 + p) / 10f
                    tv.text = "$label: $v$unit"
                    if (fromUser) onChange(v)
                }
                override fun onStartTrackingTouch(seekBar: SeekBar?) {}
                override fun onStopTrackingTouch(seekBar: SeekBar?) {}
            })
        }
        parent.addView(tv); parent.addView(sb)
    }

    private fun renderActiveTab() {
        tabBody.removeAllViews()
        when (activeTab) {
            "themes" -> buildThemesTab()
            "keys" -> buildKeysTab()
            "fonts" -> buildFontsTab()
            "feel" -> buildFeelTab()
            "langs" -> buildLangsTab()
        }
    }

    private fun buildThemesTab() {
        // 1. Wallpaper Photo & Gradient Picker
        val wpCard = card("Keyboard Background Wallpaper", "Apni Gallery se photo lagao ya ready gradient chuno.")
        val btnRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        btnRow.addView(Button(this).apply {
            text = "Pick Gallery Photo"; isAllCaps = false; setTextColor(config.accentText)
            background = bg(config.accentBg, 10)
            layoutParams = LinearLayout.LayoutParams(0, dp(40), 1f).apply { rightMargin = dp(6) }
            setOnClickListener { pickWallpaper.launch("image/*") }
        })
        btnRow.addView(Button(this).apply {
            text = "Remove Photo"; isAllCaps = false; setTextColor(config.keyText)
            background = bg(config.keyBg, 10, config.borderColor)
            layoutParams = LinearLayout.LayoutParams(0, dp(40), 1f)
            setOnClickListener {
                GifMediaEngine.clearWallpaper(this@MainActivity)
                save(config.copy(hasCustomWallpaper = false, wallpaperPresetId = "none", wallpaperVersion = System.currentTimeMillis()), refreshBody = true)
            }
        })
        wpCard.addView(btnRow)

        val wpGrid = GridLayout(this).apply { columnCount = 4; setPadding(0, dp(8), 0, dp(4)) }
        ThemeConfig.WALLPAPER_PRESETS.forEach { wp ->
            val active = !config.hasCustomWallpaper && config.wallpaperPresetId == wp.id
            val swatch = TextView(this).apply {
                text = wp.name; textSize = 10.5f; gravity = Gravity.CENTER; setTextColor(Color.WHITE)
                background = GradientDrawable(
                    GradientDrawable.Orientation.TL_BR,
                    intArrayOf(Color.parseColor(wp.startHex), Color.parseColor(wp.endHex))
                ).apply {
                    cornerRadius = dp(9).toFloat()
                    setStroke(dp(if (active) 2 else 1), if (active) config.accentBg else config.borderColor)
                }
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    height = dp(38); setMargins(dp(3), dp(3), dp(3), dp(3))
                }
                setOnClickListener {
                    save(config.copy(wallpaperPresetId = wp.id, hasCustomWallpaper = false, wallpaperVersion = System.currentTimeMillis()), refreshBody = true)
                }
            }
            wpGrid.addView(swatch)
        }
        wpCard.addView(wpGrid)
        addSlider(wpCard, "Wallpaper Darkness (Dim)", 0, 90, config.wallpaperDimPercent, "%") {
            save(config.copy(wallpaperDimPercent = it))
        }
        addSlider(wpCard, "Wallpaper Blur", 0, 20, config.wallpaperBlurRadius, "") {
            save(config.copy(wallpaperBlurRadius = it))
        }
        addChips(wpCard, listOf("crop" to "Crop Fill", "stretch" to "Stretch", "center" to "Center"), config.wallpaperFitMode) {
            save(config.copy(wallpaperFitMode = it), refreshBody = true)
        }
        tabBody.addView(wpCard)

        // 2. Theme Presets + Custom Saved Themes
        val tCard = card("Theme Presets", "8 built-in themes + apni custom themes save karo.")
        val pGrid = GridLayout(this).apply { columnCount = 2 }
        ThemeConfig.PRESETS.forEach { p ->
            val active = config.themeId == p.id
            val tile = LinearLayout(this).apply {
                orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL
                background = bg(p.canvasBg, 10, if (active) config.accentBg else p.borderColor, if (active) 2 else 1)
                setPadding(dp(10), dp(9), dp(10), dp(9))
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    setMargins(dp(3), dp(3), dp(3), dp(3))
                }
                setOnClickListener { save(config.applyPreset(p), refreshBody = true) }
            }
            tile.addView(TextView(this).apply {
                text = "MK"; textSize = 9.5f; gravity = Gravity.CENTER; setTextColor(p.accentText)
                background = bg(p.accentBg, 5)
                layoutParams = LinearLayout.LayoutParams(dp(24), dp(24)).apply { rightMargin = dp(8) }
            })
            tile.addView(TextView(this).apply { text = p.name + (if (active) " ✓" else ""); textSize = 12f; setTextColor(p.keyText) })
            pGrid.addView(tile)
        }
        tCard.addView(pGrid)

        val saveRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, dp(8), 0, dp(4)) }
        val nameIn = EditText(this).apply {
            hint = "Save current theme name..."; textSize = 12f; setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = bg(config.keyBg, 8, config.borderColor); setPadding(dp(10), dp(5), dp(10), dp(5))
            layoutParams = LinearLayout.LayoutParams(0, dp(36), 1f).apply { rightMargin = dp(6) }
        }
        saveRow.addView(nameIn)
        saveRow.addView(Button(this).apply {
            text = "Save"; isAllCaps = false; setTextColor(config.accentText); background = bg(config.accentBg, 8)
            layoutParams = LinearLayout.LayoutParams(dp(64), dp(36))
            setOnClickListener {
                ThemeConfig.saveCustomTheme(this@MainActivity, nameIn.text.toString(), config)
                Toast.makeText(this@MainActivity, "Custom theme saved!", Toast.LENGTH_SHORT).show()
                renderActiveTab()
            }
        })
        tCard.addView(saveRow)

        val customs = ThemeConfig.loadCustomThemes(this)
        if (customs.isNotEmpty()) {
            val row = LinearLayout(this).apply { orientation = LinearLayout.VERTICAL; setPadding(0, dp(4), 0, 0) }
            customs.forEach { cp ->
                val item = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
                item.addView(TextView(this).apply {
                    text = "★ \${cp.name}"; textSize = 12f; setTextColor(config.keyText); setPadding(dp(4), dp(6), dp(4), dp(6))
                    layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
                    setOnClickListener { save(config.applyPreset(cp), refreshBody = true) }
                })
                item.addView(TextView(this).apply {
                    text = "Del"; textSize = 11f; setTextColor(config.hintText); setPadding(dp(8), dp(4), dp(8), dp(4))
                    setOnClickListener { ThemeConfig.deleteCustomTheme(this@MainActivity, cp.name); renderActiveTab() }
                })
                row.addView(item)
            }
            tCard.addView(row)
        }
        tabBody.addView(tCard)

        // 3. Deep 11-Slot Color Studio
        val cCard = card("Deep Color Studio (All 11 Slots)", "Kisi bhi part ka color badlo — HEX code bhi daal sakte ho.")
        val slots = listOf(
            "canvasBg" to "Canvas", "keyBg" to "Key BG", "keyPressedBg" to "Pressed",
            "modifierBg" to "Mod Key", "borderColor" to "Border", "keyText" to "Text",
            "hintText" to "Hints", "accentBg" to "Accent", "accentText" to "Acc Txt",
            "toolbarBg" to "Top Bar", "trailColor" to "Trail"
        )
        addChips(cCard, slots, activeColorSlot) { activeColorSlot = it; renderActiveTab() }

        fun getSlotColor(slot: String): Int = when (slot) {
            "canvasBg" -> config.canvasBg; "keyBg" -> config.keyBg; "keyPressedBg" -> config.keyPressedBg
            "modifierBg" -> config.modifierBg; "borderColor" -> config.borderColor; "keyText" -> config.keyText
            "hintText" -> config.hintText; "accentBg" -> config.accentBg; "accentText" -> config.accentText
            "toolbarBg" -> config.toolbarBg; else -> config.trailColor
        }
        fun applySlotColor(color: Int) {
            val next = when (activeColorSlot) {
                "canvasBg" -> config.copy(canvasBg = color); "keyBg" -> config.copy(keyBg = color)
                "keyPressedBg" -> config.copy(keyPressedBg = color); "modifierBg" -> config.copy(modifierBg = color)
                "borderColor" -> config.copy(borderColor = color); "keyText" -> config.copy(keyText = color)
                "hintText" -> config.copy(hintText = color); "accentBg" -> config.copy(accentBg = color)
                "accentText" -> config.copy(accentText = color); "toolbarBg" -> config.copy(toolbarBg = color)
                else -> config.copy(trailColor = color)
            }
            save(next, refreshBody = true)
        }

        val swGrid = GridLayout(this).apply { columnCount = 10; setPadding(0, dp(8), 0, dp(6)) }
        val curHex = ThemeConfig.colorToHex(getSlotColor(activeColorSlot))
        ThemeConfig.COLOR_SWATCHES.forEach { hex ->
            val ci = Color.parseColor(hex)
            swGrid.addView(TextView(this).apply {
                text = if (curHex.equals(hex, true)) "✓" else ""
                textSize = 11f; gravity = Gravity.CENTER
                setTextColor(if (hex in listOf("#FFFFFF", "#F1F5F9", "#CBD5E1", "#EAB308")) Color.BLACK else Color.WHITE)
                background = bg(ci, 16, config.borderColor)
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    height = dp(26); setMargins(dp(2), dp(2), dp(2), dp(2))
                }
                setOnClickListener { applySlotColor(ci) }
            })
        }
        cCard.addView(swGrid)

        val hexRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        val hexIn = EditText(this).apply {
            setText(curHex); hint = "#2563EB"; textSize = 12f
            setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = bg(config.keyBg, 8, config.borderColor); setPadding(dp(10), dp(5), dp(10), dp(5))
            layoutParams = LinearLayout.LayoutParams(0, dp(36), 1f).apply { rightMargin = dp(6) }
        }
        hexRow.addView(hexIn)
        hexRow.addView(Button(this).apply {
            text = "Apply HEX"; isAllCaps = false; setTextColor(config.accentText); background = bg(config.accentBg, 8)
            layoutParams = LinearLayout.LayoutParams(dp(96), dp(36))
            setOnClickListener { applySlotColor(ThemeConfig.safeColor(hexIn.text.toString(), getSlotColor(activeColorSlot))) }
        })
        cCard.addView(hexRow)
        tabBody.addView(cCard)
    }

    private fun buildKeysTab() {
        val profCard = card("One-Tap Key Profiles")
        addChips(profCard, listOf(
            "balanced" to "Balanced", "compact" to "Compact", "tall" to "Tall Thumb",
            "mech" to "3D Mech", "glass" to "Glass BG", "neon" to "Neon Outline"
        ), "") { id ->
            val next = when (id) {
                "compact" -> config.copy(keyHeightDp = 40f, keyRadiusDp = 6f, horizontalGapDp = 3f, verticalGapDp = 4f, topNumberMode = "hints")
                "tall" -> config.copy(keyHeightDp = 58f, keyRadiusDp = 12f, horizontalGapDp = 6f, verticalGapDp = 8f, topNumberMode = "row")
                "mech" -> config.copy(keyShape = "3d", keyBorderStyle = "3d", keyBorderWidthDp = 1.5f, keyShadow = true, keyShadowStrength = 80, keyOpacityPercent = 100)
                "glass" -> config.copy(keyShape = "glass", keyBorderStyle = "top", keyBorderWidthDp = 1f, keyOpacityPercent = 45, wallpaperPresetId = if (config.wallpaperPresetId == "none") "aurora" else config.wallpaperPresetId)
                "neon" -> config.copy(keyShape = "outlined", keyBorderStyle = "glow", keyBorderWidthDp = 1.5f, keyOpacityPercent = 20, keyShadow = false)
                else -> config.copy(keyHeightDp = 48f, keyWidthPercent = 100, keyRadiusDp = 8f, keyShape = "rounded", keyBorderStyle = "solid", keyBorderWidthDp = 1f, keyOpacityPercent = 96, horizontalGapDp = 5f, verticalGapDp = 7f)
            }
            save(next, refreshBody = true)
        }
        tabBody.addView(profCard)

        val sizeCard = card("Key Size, Spacing & Ergonomics")
        addChips(sizeCard, listOf("row" to "Number Row", "hints" to "Corner Hints", "off" to "No Numbers"), config.topNumberMode) {
            save(config.copy(topNumberMode = it), refreshBody = true)
        }
        addChips(sizeCard, listOf("full" to "Full", "left" to "Left Hand", "right" to "Right Hand", "split" to "Split"), config.handedMode) {
            save(config.copy(handedMode = it), refreshBody = true)
        }
        addSlider(sizeCard, "Key Height", 34, 72, config.keyHeightDp.toInt(), "dp") { save(config.copy(keyHeightDp = it.toFloat())) }
        addSlider(sizeCard, "Keyboard Width Scale", 80, 100, config.keyWidthPercent, "%") { save(config.copy(keyWidthPercent = it)) }
        addSlider(sizeCard, "Corner Radius", 0, 26, config.keyRadiusDp.toInt(), "dp") { save(config.copy(keyRadiusDp = it.toFloat())) }
        addSlider(sizeCard, "Horizontal Gap", 0, 14, config.horizontalGapDp.toInt(), "dp") { save(config.copy(horizontalGapDp = it.toFloat())) }
        addSlider(sizeCard, "Vertical Gap", 0, 16, config.verticalGapDp.toInt(), "dp") { save(config.copy(verticalGapDp = it.toFloat())) }
        addSlider(sizeCard, "Side Margin", 0, 24, config.sideMarginDp.toInt(), "dp") { save(config.copy(sideMarginDp = it.toFloat())) }
        addSlider(sizeCard, "Bottom Safe Padding", 0, 36, config.bottomPaddingDp.toInt(), "dp") { save(config.copy(bottomPaddingDp = it.toFloat())) }
        addSlider(sizeCard, "Number Row Height Scale", 60, 110, config.numberRowScalePercent, "%") { save(config.copy(numberRowScalePercent = it)) }
        tabBody.addView(sizeCard)

        val borderCard = card("Deep Key Boundaries, Glass & Shadows")
        addChips(borderCard, listOf(
            "rounded" to "Rounded", "pill" to "Pill", "square" to "Square",
            "outlined" to "Outlined", "flat" to "Flat", "raised" to "Raised",
            "3d" to "3D Mech", "glass" to "Glass"
        ), config.keyShape) { save(config.copy(keyShape = it), refreshBody = true) }

        addChips(borderCard, listOf(
            "solid" to "Solid Border", "3d" to "3D Lip", "glow" to "Neon Glow", "top" to "Top Line", "none" to "No Border"
        ), config.keyBorderStyle) { save(config.copy(keyBorderStyle = it), refreshBody = true) }

        addFloatSlider(borderCard, "Border Width", 0, 40, (config.keyBorderWidthDp * 10).toInt(), "dp") { save(config.copy(keyBorderWidthDp = it)) }
        addSlider(borderCard, "Key Fill Opacity (0% = Clear Glass)", 0, 100, config.keyOpacityPercent, "%") { save(config.copy(keyOpacityPercent = it)) }
        addSwitch(borderCard, "Key Drop Shadows", config.keyShadow) { save(config.copy(keyShadow = it)) }
        addSlider(borderCard, "Shadow Strength", 0, 100, config.keyShadowStrength, "%") { save(config.copy(keyShadowStrength = it)) }
        addFloatSlider(borderCard, "Shadow Offset", 0, 60, (config.keyShadowOffsetDp * 10).toInt(), "dp") { save(config.copy(keyShadowOffsetDp = it)) }

        borderCard.addView(TextView(this).apply { text = "Quick Border Color"; textSize = 11.5f; setTextColor(config.hintText); setPadding(0, dp(8), 0, dp(4)) })
        val bcRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL }
        listOf("#313B4B", "#FFFFFF", "#38BDF8", "#EC4899", "#F59E0B", "#22C55E", "#8B5CF6", "#000000").forEach { hex ->
            val ci = Color.parseColor(hex)
            bcRow.addView(TextView(this).apply {
                text = if (ThemeConfig.colorToHex(config.borderColor).equals(hex, true)) "✓" else ""
                gravity = Gravity.CENTER; textSize = 11f
                setTextColor(if (hex == "#FFFFFF") Color.BLACK else Color.WHITE)
                background = bg(ci, 16, config.accentBg)
                layoutParams = LinearLayout.LayoutParams(dp(30), dp(30)).apply { rightMargin = dp(6) }
                setOnClickListener { save(config.copy(borderColor = ci), refreshBody = true) }
            })
        }
        borderCard.addView(bcRow)
        tabBody.addView(borderCard)
    }

    private fun buildFontsTab() {
        val fCard = card("Typography & Keycap Hints")
        addChips(fCard, listOf(
            "dm-sans" to "Sans", "bricolage" to "Bold Sans", "fraunces" to "Serif",
            "jetbrains-mono" to "Mono", "italic" to "Italic", "cursive" to "Cursive"
        ), config.keycapFont) { save(config.copy(keycapFont = it), refreshBody = true) }
        addSwitch(fCard, "Bold Key Labels", config.keyLabelBold) { save(config.copy(keyLabelBold = it)) }
        addSwitch(fCard, "Key Label Text Shadow", config.keyLabelShadow) { save(config.copy(keyLabelShadow = it)) }
        addSlider(fCard, "Key Label Size", 11, 26, config.keyLabelSp.toInt(), "sp") { save(config.copy(keyLabelSp = it.toFloat())) }
        addChips(fCard, listOf("smart" to "Smart Case", "upper" to "ALL CAPS", "lower" to "all lower"), config.textCaseMode) {
            save(config.copy(textCaseMode = it), refreshBody = true)
        }
        addSwitch(fCard, "Show Symbol Hints on ALL Keys (@ # $ %)", config.showAllKeyHints) { save(config.copy(showAllKeyHints = it)) }
        addFloatSlider(fCard, "Hint Digit/Symbol Size", 70, 140, (config.hintLabelSp * 10).toInt(), "sp") { save(config.copy(hintLabelSp = it)) }
        addChips(fCard, listOf("right" to "Hint Right", "center" to "Hint Center", "left" to "Hint Left"), config.hintPosition) {
            save(config.copy(hintPosition = it), refreshBody = true)
        }
        tabBody.addView(fCard)

        val uCard = card("Stylish Output Typing Font (Unicode)")
        addChips(uCard, UnicodeStyler.STYLES.map { it.id to "\${it.name} (\${it.preview})" }, config.outputTextStyle) {
            save(config.copy(outputTextStyle = it), refreshBody = true)
        }
        tabBody.addView(uCard)

        val barCard = card("Top Bar & Bottom Row Keys")
        addSwitch(barCard, "Show Top Bar (More + Suggestions)", config.showToolbar) { save(config.copy(showToolbar = it)) }
        addSlider(barCard, "Top Bar Height", 32, 56, config.toolbarHeightDp, "dp") { save(config.copy(toolbarHeightDp = it)) }
        addSlider(barCard, "Top Bar Opacity", 0, 100, config.toolbarOpacityPercent, "%") { save(config.copy(toolbarOpacityPercent = it)) }
        addSwitch(barCard, "Word Suggestions", config.showPredictions) { save(config.copy(showPredictions = it)) }
        addSwitch(barCard, "Auto-Correct", config.autoCorrect) { save(config.copy(autoCorrect = it)) }
        addSwitch(barCard, "Show Comma (,)", config.showCommaKey) { save(config.copy(showCommaKey = it)) }
        addSwitch(barCard, "Show Period (.)", config.showPeriodKey) { save(config.copy(showPeriodKey = it)) }
        addSwitch(barCard, "Show Globe Key", config.showGlobeKey) { save(config.copy(showGlobeKey = it)) }
        addSwitch(barCard, "Show Emoji Key", config.showEmojiKey) { save(config.copy(showEmojiKey = it)) }
        addChips(barCard, listOf("language" to "Space: Lang", "brand" to "Space: MK", "hidden" to "Space: Blank"), config.spacebarLabelMode) {
            save(config.copy(spacebarLabelMode = it), refreshBody = true)
        }
        addChips(barCard, listOf("cursor" to "Swipe: Cursor", "language" to "Swipe: Lang", "off" to "Swipe: Off"), config.spacebarGestureMode) {
            save(config.copy(spacebarGestureMode = it), refreshBody = true)
        }
        tabBody.addView(barCard)
    }

    private fun buildFeelTab() {
        val gifCard = card("Live Offline Animated GIF Preview", "Ab REAL animated GIF89a files banti hain! Keyboard ke More → GIFs se WhatsApp/Instagram/Telegram par seedha bhejo.")
        val grid = GridLayout(this).apply { columnCount = 3 }
        EmojiData.GIFS.take(6).forEach { gf ->
            val anim: AnimationDrawable = GifMediaEngine.buildAnimationDrawable(this, gf)
            val iv = ImageView(this).apply {
                setImageDrawable(anim)
                scaleType = ImageView.ScaleType.CENTER_CROP
                layoutParams = GridLayout.LayoutParams().apply {
                    width = 0; columnSpec = GridLayout.spec(GridLayout.UNDEFINED, 1f)
                    height = dp(68); setMargins(dp(3), dp(3), dp(3), dp(3))
                }
            }
            iv.post { anim.start() }
            grid.addView(iv)
        }
        gifCard.addView(grid)
        tabBody.addView(gifCard)

        val gCard = card("Glide Typing, Trail & Key Animations")
        addSwitch(gCard, "Glide / Swipe Typing", config.glideEnabled) { save(config.copy(glideEnabled = it)) }
        addSwitch(gCard, "Show Glide Trail", config.showGlideTrail) { save(config.copy(showGlideTrail = it)) }
        addChips(gCard, listOf("glow" to "Glow", "solid" to "Solid", "rainbow" to "Rainbow", "dotted" to "Dotted", "tapered" to "Tapered"), config.trailStyle) {
            save(config.copy(trailStyle = it), refreshBody = true)
        }
        addSlider(gCard, "Trail Width", 2, 14, config.trailWidthDp.toInt(), "dp") { save(config.copy(trailWidthDp = it.toFloat())) }
        addSlider(gCard, "Trail Opacity", 25, 100, config.trailOpacityPercent, "%") { save(config.copy(trailOpacityPercent = it)) }
        addSwitch(gCard, "Key Press Flash Glow", config.keyPressFlash) { save(config.copy(keyPressFlash = it)) }
        addSwitch(gCard, "Key Press Bounce Scale", config.keyPressScale) { save(config.copy(keyPressScale = it)) }
        addSwitch(gCard, "Key Press Popup Bubble", config.showKeyPopup) { save(config.copy(showKeyPopup = it)) }
        addSwitch(gCard, "Double-Space for Period (. )", config.doubleSpacePeriod) { save(config.copy(doubleSpacePeriod = it)) }
        addSwitch(gCard, "Auto-Space After Glide", config.autoSpaceAfterGlide) { save(config.copy(autoSpaceAfterGlide = it)) }
        addSwitch(gCard, "Auto-Capitalize", config.autoCapitalize) { save(config.copy(autoCapitalize = it)) }
        addSwitch(gCard, "Swipe Backspace Delete Word", config.swipeBackspaceDeleteWord) { save(config.copy(swipeBackspaceDeleteWord = it)) }
        addSlider(gCard, "Long-Press Delay", 160, 700, config.longPressMs.toInt(), "ms") { save(config.copy(longPressMs = it.toLong())) }
        tabBody.addView(gCard)

        val sCard = card("Sound & Haptic Feedback")
        addChips(sCard, listOf("off" to "Off", "soft" to "Soft", "click" to "Click", "tick" to "Tick", "thud" to "Thud"), config.soundProfile) {
            save(config.copy(soundProfile = it), refreshBody = true)
        }
        addSlider(sCard, "Sound Volume", 0, 100, config.soundVolumePercent, "%") { save(config.copy(soundVolumePercent = it)) }
        addSlider(sCard, "Haptic Vibration", 0, 60, config.hapticDurationMs.toInt(), "ms") { save(config.copy(hapticDurationMs = it.toLong())) }
        tabBody.addView(sCard)
    }

    private fun buildLangsTab() {
        val testCard = card("Test Typing Box", "Niche tap karke apna live customized keyboard check karo.")
        val testInput = EditText(this).apply {
            hint = "Yahan type karo aur More → GIFs / Stickers check karo..."
            setText(lastTestText); textSize = 13.5f; gravity = Gravity.TOP or Gravity.START
            setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = bg(config.keyBg, 10, config.borderColor); setPadding(dp(10), dp(8), dp(10), dp(8))
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(88))
        }
        testCard.addView(testInput)
        tabBody.addView(testCard)

        val langCard = card("Languages & Custom Shortcuts")
        addChips(langCard, ThemeConfig.ALL_LANGUAGES, config.primaryLanguage) { code ->
            val enabled = config.enabledLanguages.toMutableList()
            if (!enabled.contains(code)) enabled.add(code)
            lastTestText = testInput.text.toString()
            save(config.copy(primaryLanguage = code, enabledLanguages = enabled), refreshBody = true)
        }

        val addRow = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; setPadding(0, dp(10), 0, dp(6)) }
        val scIn = EditText(this).apply {
            hint = "brb"; textSize = 12f; setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = bg(config.keyBg, 8, config.borderColor); setPadding(dp(8), dp(5), dp(8), dp(5))
            layoutParams = LinearLayout.LayoutParams(dp(80), dp(36)).apply { rightMargin = dp(6) }
        }
        val wIn = EditText(this).apply {
            hint = "Be right back"; textSize = 12f; setTextColor(config.keyText); setHintTextColor(config.hintText)
            background = bg(config.keyBg, 8, config.borderColor); setPadding(dp(8), dp(5), dp(8), dp(5))
            layoutParams = LinearLayout.LayoutParams(0, dp(36), 1f).apply { rightMargin = dp(6) }
        }
        addRow.addView(scIn); addRow.addView(wIn)
        addRow.addView(Button(this).apply {
            text = "Add"; isAllCaps = false; setTextColor(config.accentText); background = bg(config.accentBg, 8)
            layoutParams = LinearLayout.LayoutParams(dp(58), dp(36))
            setOnClickListener {
                if (wIn.text.toString().isNotBlank()) {
                    dictionary.addCustomWord(this@MainActivity, wIn.text.toString(), config.primaryLanguage, scIn.text.toString())
                    lastTestText = testInput.text.toString()
                    renderActiveTab()
                }
            }
        })
        langCard.addView(addRow)
        dictionary.getCustomWords(this).forEach { cw ->
            val r = LinearLayout(this).apply { orientation = LinearLayout.HORIZONTAL; gravity = Gravity.CENTER_VERTICAL }
            r.addView(TextView(this).apply {
                text = (if (cw.shortcut.isNotBlank()) "[\${cw.shortcut}] → " else "") + cw.word
                textSize = 12.5f; setTextColor(config.keyText)
                layoutParams = LinearLayout.LayoutParams(0, ViewGroup.LayoutParams.WRAP_CONTENT, 1f)
            })
            r.addView(TextView(this).apply {
                text = "Delete"; textSize = 11f; setTextColor(config.hintText); setPadding(dp(8), dp(4), dp(8), dp(4))
                setOnClickListener { dictionary.removeCustomWord(this@MainActivity, cw.word); renderActiveTab() }
            })
            langCard.addView(r)
        }
        tabBody.addView(langCard)

        val utilCard = card("Backup & Reset")
        utilCard.addView(Button(this).apply {
            text = "Copy Config JSON to Clipboard"; isAllCaps = false; setTextColor(config.keyText)
            background = bg(config.keyBg, 10, config.borderColor)
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(42)).apply { bottomMargin = dp(8) }
            setOnClickListener {
                val cm = getSystemService(CLIPBOARD_SERVICE) as ClipboardManager
                cm.setPrimaryClip(ClipData.newPlainText("MyKeyboardConfig", config.toJson()))
                Toast.makeText(this@MainActivity, "Config JSON copied!", Toast.LENGTH_SHORT).show()
            }
        })
        utilCard.addView(Button(this).apply {
            text = "Reset All Settings to Default"; isAllCaps = false; setTextColor(Color.WHITE)
            background = bg(Color.parseColor("#DC2626"), 10)
            layoutParams = LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT, dp(42))
            setOnClickListener {
                GifMediaEngine.clearWallpaper(this@MainActivity)
                config = ThemeConfig.resetToAssetDefaults(this@MainActivity)
                previewKeyboard.updateConfig(config)
                rootCol.setBackgroundColor(config.canvasBg)
                renderTabs(); renderActiveTab()
                Toast.makeText(this@MainActivity, "All defaults restored!", Toast.LENGTH_SHORT).show()
            }
        })
        tabBody.addView(utilCard)
    }
}
`,

    '.github/workflows/build-apk.yml': `name: Build My Keyboard Android APK

on:
  push:
    branches: [ main, master ]
  workflow_dispatch:

jobs:
  build-apk:
    runs-on: ubuntu-latest
    steps:
      - name: Checkout repository
        uses: actions/checkout@v4

      - name: Set up JDK 17
        uses: actions/setup-java@v4
        with:
          distribution: temurin
          java-version: '17'

      - name: Setup Gradle with Cache
        uses: gradle/actions/setup-gradle@v4
        with:
          gradle-version: '8.9'

      - name: Setup Android SDK & Platform 35
        run: |
          SDK_ROOT="\${ANDROID_HOME:-\${ANDROID_SDK_ROOT:-/usr/local/lib/android/sdk}}"
          echo "ANDROID_HOME=\$SDK_ROOT" >> "\$GITHUB_ENV"
          echo "ANDROID_SDK_ROOT=\$SDK_ROOT" >> "\$GITHUB_ENV"
          SDKMGR="\$(command -v sdkmanager 2>/dev/null || find "\$SDK_ROOT/cmdline-tools" -name sdkmanager 2>/dev/null | head -n 1 || true)"
          if [ -z "\$SDKMGR" ]; then
            echo "Installing Android cmdline-tools..."
            mkdir -p "\$SDK_ROOT/cmdline-tools"
            curl -sSL https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip -o /tmp/cmdline-tools.zip
            unzip -q /tmp/cmdline-tools.zip -d "\$SDK_ROOT/cmdline-tools"
            mv "\$SDK_ROOT/cmdline-tools/cmdline-tools" "\$SDK_ROOT/cmdline-tools/latest"
            SDKMGR="\$SDK_ROOT/cmdline-tools/latest/bin/sdkmanager"
          fi
          yes | "\$SDKMGR" --sdk_root="\$SDK_ROOT" --licenses > /dev/null || true
          "\$SDKMGR" --sdk_root="\$SDK_ROOT" "platform-tools" "platforms;android-35" "build-tools;35.0.0"
          echo "sdk.dir=\$SDK_ROOT" > local.properties

      - name: Generate Gradle Wrapper & Build Debug APK
        run: |
          gradle wrapper --gradle-version 8.9
          chmod +x gradlew
          ./gradlew assembleDebug --no-daemon

      - name: Verify APK is valid and non-empty (not 0-byte)
        run: |
          APK_PATH="app/build/outputs/apk/debug/app-debug.apk"
          test -f "$APK_PATH"
          SIZE=$(stat -c%s "$APK_PATH")
          echo "Built APK size: $SIZE bytes"
          test "$SIZE" -gt 1000000
          unzip -t "$APK_PATH" | tail -n 5
          sha256sum "$APK_PATH"

      - name: Upload Signed Debug APK
        uses: actions/upload-artifact@v4
        with:
          name: My-Keyboard-APK
          path: app/build/outputs/apk/debug/app-debug.apk
          retention-days: 30
`,

    'README.md': `# My Keyboard v3.1 (Native Android System IME)

Deeply customizable Kotlin \`InputMethodService\` Android keyboard with **Auto PIN/OTP Numpad**, **Password/Email/URL Plain-ASCII Protection**, **48 Categorized & Searchable Animated GIF89a Reactions**, **Live Keyboard Preview**, **Gallery Photo & Gradient Wallpapers**, **Deep Key Boundaries & Glass/3D Shapes**, **11-Slot Color Studio**, and **Offline AI Writer** — zero heavy dependencies!

## Build APK on GitHub Actions
1. Push this folder to your GitHub repo.
2. Open **Actions** → wait for green tick → download **\`My-Keyboard-APK\`**.
3. Unzip & install **\`app-debug.apk\`** on your Android phone.
`,
  };
}
