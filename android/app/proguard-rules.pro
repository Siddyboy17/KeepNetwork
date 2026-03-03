# ============================================================
#  KEEP Network — ProGuard Rules
#  Replace android/app/proguard-rules.pro with this file
# ============================================================

# ── Debugging (keep line numbers in crash reports) ──────────
-keepattributes SourceFile,LineNumberTable
-renamesourcefileattribute SourceFile

# ── Capacitor Core ──────────────────────────────────────────
-keep class com.getcapacitor.** { *; }
-keep @com.getcapacitor.annotation.CapacitorPlugin class * { *; }
-keep class * extends com.getcapacitor.Plugin { *; }
-keep class com.keepnetwork.app.** { *; }
-keepclassmembers class * extends com.getcapacitor.Plugin {
    @com.getcapacitor.annotation.CapacitorPlugin *;
    @com.getcapacitor.PluginMethod *;
}

# ── WebView / JavaScript Interface ──────────────────────────
-keepattributes JavascriptInterface
-keepclassmembers class * {
    @android.webkit.JavascriptInterface <methods>;
}

# ── AdMob / Google Mobile Ads ────────────────────────────────
-keep class com.google.android.gms.ads.** { *; }
-keep class com.google.ads.** { *; }
-keep class com.google.android.gms.common.** { *; }
-keep class com.google.android.gms.tasks.** { *; }
-dontwarn com.google.android.gms.**

# ── Capacitor AdMob Plugin ───────────────────────────────────
-keep class com.capacitorjs.plugins.admob.** { *; }
-keep class com.capacitorjscommunity.admob.** { *; }
-dontwarn com.capacitorjscommunity.admob.**

# ── Capacitor Local Notifications ───────────────────────────
-keep class com.capacitorjs.plugins.localnotifications.** { *; }
-dontwarn com.capacitorjs.plugins.localnotifications.**

# ── Capacitor App Plugin ─────────────────────────────────────
-keep class com.capacitorjs.plugins.app.** { *; }

# ── Capacitor Browser Plugin ─────────────────────────────────
-keep class com.capacitorjs.plugins.browser.** { *; }

# ── Capacitor Native Settings ────────────────────────────────
-keep class com.cenesten.nativesettings.** { *; }
-dontwarn com.cenesten.nativesettings.**

# ── AndroidX ─────────────────────────────────────────────────
-keep class androidx.** { *; }
-dontwarn androidx.**

# ── Cordova Plugins ─────────────────────────────────────────
-keep class org.apache.cordova.** { *; }
-dontwarn org.apache.cordova.**

# ── JSON / Serialization ─────────────────────────────────────
-keepattributes *Annotation*
-keepattributes Signature
-keepattributes Exceptions

# ── OkHttp / Networking (used by Supabase) ───────────────────
-dontwarn okhttp3.**
-dontwarn okio.**
-keep class okhttp3.** { *; }
-keep class okio.** { *; }

# ── General Android ──────────────────────────────────────────
-keep class * implements android.os.Parcelable {
    public static final android.os.Parcelable$Creator *;
}
-keepclassmembers enum * {
    public static **[] values();
    public static ** valueOf(java.lang.String);
}