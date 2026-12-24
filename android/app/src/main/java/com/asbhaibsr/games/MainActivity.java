/* ────────────────────────────────────────────────────────────
   Copyright by - @asbhaibsr · All rights reserved.
   Bina likhit permission copy / use / bechna mana hai — LICENSE dekho.
   Repo / code chahiye to Telegram par baat karein: https://t.me/asbhaibsr
   ──────────────────────────────────────────────────────────── */
package com.asbhaibsr.games;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.Intent;
import android.content.pm.ActivityInfo;
import android.graphics.Color;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.util.DisplayMetrics;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.JavascriptInterface;
import android.webkit.PermissionRequest;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.window.OnBackInvokedDispatcher;

import com.google.android.gms.ads.AdError;
import com.google.android.gms.ads.AdRequest;
import com.google.android.gms.ads.AdSize;
import com.google.android.gms.ads.AdView;
import com.google.android.gms.ads.FullScreenContentCallback;
import com.google.android.gms.ads.LoadAdError;
import com.google.android.gms.ads.MobileAds;
import com.google.android.gms.ads.interstitial.InterstitialAd;
import com.google.android.gms.ads.interstitial.InterstitialAdLoadCallback;
import com.google.android.gms.ads.rewarded.RewardedAd;
import com.google.android.gms.ads.rewarded.RewardedAdLoadCallback;
import com.google.android.ump.ConsentInformation;
import com.google.android.ump.ConsentRequestParameters;
import com.google.android.ump.UserMessagingPlatform;

import java.util.concurrent.atomic.AtomicBoolean;

/**
 * ASB Games — games (asbrewards.online/tn/games) WebView me chalte hain, ads Google AdMob ke native SDK se.
 * Web ke andar window.ASBNative milta hai:
 *   ASBNative.banner(true/false)      — neeche chhota banner (sirf menu me, khel ke beech nahi)
 *   ASBNative.interstitial("tag")     — level khatam hone par (khud ka gap: 2 min)
 *   ASBNative.rewarded("id")          — user ki marzi se ad; khatam hone par window.__asbAd(id, true/false)
 *   ASBNative.info()                  — {"v":"...","ads":true}
 *   ASBNative.orient("landscape"|"portrait"|"")  — screen ghumana
 *   ASBNative.exit()                  — app band
 * Back button: pehle web se poochte hain window.__asbBack() — true mila to web ne sambhal liya.
 */
public class MainActivity extends Activity {
    private static final long INTER_GAP_MS = 120_000;      // do bade ads ke beech kam se kam 2 min (Google ki salah — user pareshan na ho)
    private static final long INTER_FIRST_MS = 120_000;    // app khulne ke pehle 2 min koi bada ad nahi

    private WebView web;
    private FrameLayout root;
    private AdView banner;
    private InterstitialAd inter;
    private RewardedAd rewarded;
    private boolean bannerWanted = false, bannerLoaded = false;
    private long lastInter = 0, startAt = 0;
    private final AtomicBoolean adsStarted = new AtomicBoolean(false);
    private final Handler ui = new Handler(Looper.getMainLooper());
    private ConsentInformation consent;

    @SuppressLint({"SetJavaScriptEnabled", "JavascriptInterface"})
    @Override
    protected void onCreate(Bundle saved) {
        super.onCreate(saved);
        startAt = System.currentTimeMillis();
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);

        root = new FrameLayout(this);
        root.setBackgroundColor(Color.BLACK);
        web = new WebView(this);
        root.addView(web, new FrameLayout.LayoutParams(-1, -1));
        setContentView(root);
        immersive();

        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setDatabaseEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setCacheMode(WebSettings.LOAD_DEFAULT);
        s.setTextZoom(100);
        s.setSupportMultipleWindows(false);
        s.setUserAgentString(s.getUserAgentString() + " ASBGamesApp/" + BuildConfig.VERSION_NAME);
        web.setBackgroundColor(Color.parseColor("#120a2e"));
        web.addJavascriptInterface(new Bridge(), "ASBNative");
        /* v69: 📸 Camera War — page camera maange to Android ki ijazat le kar do (sirf apni site ko) */
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public void onPermissionRequest(final PermissionRequest req) {
                runOnUiThread(() -> {
                    boolean cam = false;
                    for (String r : req.getResources()) if (PermissionRequest.RESOURCE_VIDEO_CAPTURE.equals(r)) cam = true;
                    String host = req.getOrigin() != null ? String.valueOf(req.getOrigin().getHost()) : "";
                    if (!cam || !host.endsWith("asbrewards.online")) { req.deny(); return; }
                    if (Build.VERSION.SDK_INT < 23 || checkSelfPermission("android.permission.CAMERA") == android.content.pm.PackageManager.PERMISSION_GRANTED) {
                        req.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                    } else {
                        if (camReq != null) { try { camReq.deny(); } catch (Exception ignored) {} }
                        camReq = req;
                        requestPermissions(new String[]{"android.permission.CAMERA"}, 79);
                    }
                });
            }
        });
        web.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest req) {
                Uri u = req.getUrl();
                String h = u.getHost();
                if ("file".equals(u.getScheme()) || (h != null && (h.equals("asbrewards.online") || h.endsWith(".asbrewards.online")))) return false;
                try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (Exception ignored) { }
                return true;   // bahar ke link (Telegram, Play Store…) phone ke browser/app me
            }

            @Override
            public void onReceivedError(WebView v, WebResourceRequest req, WebResourceError err) {
                if (req.isForMainFrame()) v.loadUrl("file:///android_asset/offline.html");
            }
        });

        if (saved != null) web.restoreState(saved);
        else web.loadUrl(BuildConfig.HOME_URL);

        if (Build.VERSION.SDK_INT >= 33) {
            getOnBackInvokedDispatcher().registerOnBackInvokedCallback(OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::goBack);
        }
        initConsentAndAds();
    }

    /* ---------------- back ---------------- */
    @SuppressWarnings("deprecation")
    @Override
    public void onBackPressed() { goBack(); }

    private void goBack() {
        web.evaluateJavascript("(function(){try{return !!(window.__asbBack&&window.__asbBack());}catch(e){return false;}})()", v -> {
            if ("true".equals(v)) return;
            if (web.canGoBack()) web.goBack();
            else finish();
        });
    }

    /* ---------------- poori screen ---------------- */
    private void immersive() {
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            WindowInsetsController c = getWindow().getInsetsController();
            if (c != null) {
                c.hide(WindowInsets.Type.systemBars());
                c.setSystemBarsBehavior(WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
            }
            root.setOnApplyWindowInsetsListener((v, ins) -> {
                android.graphics.Insets cut = ins.getInsets(WindowInsets.Type.displayCutout());
                v.setPadding(cut.left, cut.top, cut.right, cut.bottom);   // notch ke peeche button na chhupe
                return ins;
            });
        } else {
            getWindow().getDecorView().setSystemUiVisibility(View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY
                    | View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_LAYOUT_STABLE | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean hasFocus) {
        super.onWindowFocusChanged(hasFocus);
        if (hasFocus) immersive();
    }

    @Override protected void onPause() { web.onPause(); if (banner != null) banner.pause(); super.onPause(); }
    @Override protected void onResume() { super.onResume(); web.onResume(); if (banner != null) banner.resume(); }
    @Override protected void onSaveInstanceState(Bundle out) { super.onSaveInstanceState(out); web.saveState(out); }
    @Override protected void onDestroy() { if (banner != null) banner.destroy(); web.destroy(); super.onDestroy(); }

    /* ---------------- ads: pehle consent (Europe wagairah me zaroori), phir AdMob ---------------- */
    private void initConsentAndAds() {
        try {
            consent = UserMessagingPlatform.getConsentInformation(this);
            ConsentRequestParameters params = new ConsentRequestParameters.Builder().build();
            consent.requestConsentInfoUpdate(this, params,
                    () -> UserMessagingPlatform.loadAndShowConsentFormIfRequired(this, e -> { if (consent.canRequestAds()) startAds(); }),
                    e -> startAds());
            if (consent.canRequestAds()) startAds();
        } catch (Exception e) {
            startAds();
        }
    }

    private void startAds() {
        if (!adsStarted.compareAndSet(false, true)) return;
        new Thread(() -> MobileAds.initialize(this, st -> ui.post(() -> {
            if (!BuildConfig.INTER_ID.isEmpty()) loadInter();
            if (!BuildConfig.REWARDED_ID.isEmpty()) loadRewarded();
            if (!BuildConfig.BANNER_ID.isEmpty()) setupBanner();
            maybeAppOpen();
        }))).start();
    }

    /* App khulte waqt ka ad — narmi se: pehli 2 baar app khulne par kabhi nahi, 4 ghante me sirf 1 baar,
       aur sirf tab jab 4 second ke andar taiyaar ho (warna user ka intezaar nahi karwate). */
    private static final long APPOPEN_GAP_MS = 4 * 3600_000L;
    private void maybeAppOpen() {
        if (BuildConfig.APPOPEN_ID.isEmpty()) return;
        android.content.SharedPreferences sp = getSharedPreferences("ads", MODE_PRIVATE);
        int opens = sp.getInt("opens", 0) + 1;
        sp.edit().putInt("opens", opens).apply();
        long now = System.currentTimeMillis();
        if (opens < 3 || now - sp.getLong("appOpenAt", 0) < APPOPEN_GAP_MS) return;
        final long t0 = now;
        com.google.android.gms.ads.appopen.AppOpenAd.load(this, BuildConfig.APPOPEN_ID, req(),
            new com.google.android.gms.ads.appopen.AppOpenAd.AppOpenAdLoadCallback() {
                @Override public void onAdLoaded(com.google.android.gms.ads.appopen.AppOpenAd ad) {
                    if (isFinishing() || System.currentTimeMillis() - t0 > 4000) return;
                    sp.edit().putLong("appOpenAt", System.currentTimeMillis()).apply();
                    lastInter = System.currentTimeMillis();   // turant baad bada ad nahi
                    ad.setFullScreenContentCallback(new FullScreenContentCallback() {
                        @Override public void onAdDismissedFullScreenContent() { immersive(); }
                    });
                    ad.show(MainActivity.this);
                }
                @Override public void onAdFailedToLoad(LoadAdError e) { }
            });
    }

    private AdRequest req() { return new AdRequest.Builder().build(); }

    private void setupBanner() {
        DisplayMetrics dm = getResources().getDisplayMetrics();
        int wDp = (int) (dm.widthPixels / dm.density);
        banner = new AdView(this);
        banner.setAdUnitId(BuildConfig.BANNER_ID);
        banner.setAdSize(AdSize.getCurrentOrientationAnchoredAdaptiveBannerAdSize(this, Math.min(wDp, 728)));
        banner.setVisibility(View.GONE);
        banner.setAdListener(new com.google.android.gms.ads.AdListener() {
            @Override public void onAdLoaded() { bannerLoaded = true; applyBanner(); }
            @Override public void onAdFailedToLoad(LoadAdError e) { bannerLoaded = false; applyBanner(); }
        });
        FrameLayout.LayoutParams lp = new FrameLayout.LayoutParams(-2, -2, Gravity.BOTTOM | Gravity.CENTER_HORIZONTAL);
        root.addView(banner, lp);
        banner.loadAd(req());
    }

    private void applyBanner() {
        if (banner != null) banner.setVisibility(bannerWanted && bannerLoaded ? View.VISIBLE : View.GONE);
    }

    private void loadInter() {
        InterstitialAd.load(this, BuildConfig.INTER_ID, req(), new InterstitialAdLoadCallback() {
            @Override public void onAdLoaded(InterstitialAd ad) { inter = ad; }
            @Override public void onAdFailedToLoad(LoadAdError e) { inter = null; ui.postDelayed(MainActivity.this::loadInter, 60_000); }
        });
    }

    private void loadRewarded() {
        RewardedAd.load(this, BuildConfig.REWARDED_ID, req(), new RewardedAdLoadCallback() {
            @Override public void onAdLoaded(RewardedAd ad) { rewarded = ad; }
            @Override public void onAdFailedToLoad(LoadAdError e) { rewarded = null; ui.postDelayed(MainActivity.this::loadRewarded, 45_000); }
        });
    }

    private void js(String code) { ui.post(() -> web.evaluateJavascript(code, null)); }

    private void showInter() {
        long now = System.currentTimeMillis();
        if (inter == null || now - lastInter < INTER_GAP_MS || now - startAt < INTER_FIRST_MS) return;
        InterstitialAd ad = inter;
        inter = null;
        lastInter = now;
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() { loadInter(); immersive(); js("window.__asbAdClosed&&window.__asbAdClosed()"); }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) { loadInter(); }
        });
        ad.show(this);
    }

    private void showRewarded(final String id) {
        final String safeId = id == null ? "" : id.replaceAll("[^A-Za-z0-9_\\-]", "");
        if (rewarded == null) {
            js("window.__asbAd&&window.__asbAd('" + safeId + "',false)");
            loadRewarded();
            return;
        }
        RewardedAd ad = rewarded;
        rewarded = null;
        final boolean[] earned = {false};
        ad.setFullScreenContentCallback(new FullScreenContentCallback() {
            @Override public void onAdDismissedFullScreenContent() {
                loadRewarded(); immersive();
                lastInter = System.currentTimeMillis();   // abhi abhi ad dekha — turant bada ad nahi
                js("window.__asbAd&&window.__asbAd('" + safeId + "'," + earned[0] + ")");
            }
            @Override public void onAdFailedToShowFullScreenContent(AdError e) {
                loadRewarded();
                js("window.__asbAd&&window.__asbAd('" + safeId + "',false)");
            }
        });
        ad.show(this, item -> earned[0] = true);
    }

    /* ---------------- web ke liye ---------------- */
    private class Bridge {
        @JavascriptInterface public String info() { return "{\"v\":\"" + BuildConfig.VERSION_NAME + "\",\"ads\":true}"; }
        @JavascriptInterface public void banner(boolean on) { ui.post(() -> { bannerWanted = on; applyBanner(); }); }
        @JavascriptInterface public void interstitial(String tag) { ui.post(MainActivity.this::showInter); }
        @JavascriptInterface public void rewarded(String id) { ui.post(() -> showRewarded(id)); }
        @JavascriptInterface public boolean rewardedReady() { return rewarded != null; }
        /* TRUST NOTHING = aadi (landscape) screen, baaki games = khadi (portrait) */
        @JavascriptInterface public void orient(String m) {
            ui.post(() -> {
                int o = "landscape".equals(m) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE
                      : "portrait".equals(m) ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_PORTRAIT
                      : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED;
                if (getRequestedOrientation() != o) setRequestedOrientation(o);
            });
        }
        /* 🔔 notification: ijazat poochho (Android 13+), chalu hai ya nahi, aur X ghante baad yaad dilao */
        @JavascriptInterface public boolean notifyOk() {
            android.app.NotificationManager nm = (android.app.NotificationManager) getSystemService(NOTIFICATION_SERVICE);
            return nm != null && nm.areNotificationsEnabled();
        }
        @JavascriptInterface public void notifyAsk() {
            ui.post(() -> {
                if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != android.content.pm.PackageManager.PERMISSION_GRANTED)
                    requestPermissions(new String[]{"android.permission.POST_NOTIFICATIONS"}, 77);
            });
        }
        @JavascriptInterface public void remind(int hours, String title, String text) {
            Remind.schedule(MainActivity.this, Math.max(1, Math.min(72, hours)), title, text);
        }
        /* v72: game ko ghuma ke (landscape) khelna — game band hote hi wapas seedha */
        @JavascriptInterface public void setLandscape(final boolean on) {
            runOnUiThread(() -> setRequestedOrientation(on ? ActivityInfo.SCREEN_ORIENTATION_SENSOR_LANDSCAPE : ActivityInfo.SCREEN_ORIENTATION_UNSPECIFIED));
        }
        /* v71: ek se zyada game wali yaad (slot 0-3, 1 ghante se 7 din tak) */
        @JavascriptInterface public void remindAt(int slot, int hours, String title, String text) {
            Remind.schedule(MainActivity.this, slot, Math.max(1, Math.min(168, hours)), title, text);
        }
        /* games ki list par back = app band (pichhle page par nahi jaata) */
        @JavascriptInterface public void exit() { ui.post(MainActivity.this::finish); }
        @JavascriptInterface public void share(String text) {
            ui.post(() -> {
                try {
                    Intent i = new Intent(Intent.ACTION_SEND);
                    i.setType("text/plain");
                    i.putExtra(Intent.EXTRA_TEXT, text);
                    startActivity(Intent.createChooser(i, "Share"));
                } catch (Exception ignored) { }
            });
        }
    }

    private PermissionRequest camReq;

    @Override
    public void onRequestPermissionsResult(int code, String[] perms, int[] res) {
        super.onRequestPermissionsResult(code, perms, res);
        if (code == 79 && camReq != null) {
            PermissionRequest r = camReq; camReq = null;
            try {
                if (res.length > 0 && res[0] == android.content.pm.PackageManager.PERMISSION_GRANTED) r.grant(new String[]{PermissionRequest.RESOURCE_VIDEO_CAPTURE});
                else r.deny();
            } catch (Exception ignored) {}
        }
    }
}
