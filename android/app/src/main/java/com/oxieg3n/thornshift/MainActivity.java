package com.oxieg3n.thornshift;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.content.res.AssetManager;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceRequest;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/** Offline host for the single HTML game. This activity is the only WebView owner. */
public final class MainActivity extends Activity {
    // A stable localStorage origin. The application never requests this address.
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private static final String PAUSE_EVENT =
            "window.dispatchEvent(new Event('thornshiftpause'));";
    private FrameLayout arena;
    private WebView game;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        arena = new FrameLayout(this);
        if (Build.VERSION.SDK_INT >= 30) {
            getWindow().setDecorFitsSystemWindows(false);
            arena.setOnApplyWindowInsetsListener((v, insets) -> {
                // Keep actionable controls clear of punch holes and desktop window captions.
                android.graphics.Insets pad = insets.getInsets(
                        WindowInsets.Type.displayCutout() | WindowInsets.Type.captionBar());
                v.setPadding(pad.left, pad.top, pad.right, pad.bottom);
                return WindowInsets.CONSUMED;
            });
        }
        setContentView(arena);
        enterFullscreen();
        try {
            game = new WebView(this);
        } catch (RuntimeException unavailable) {
            showError();
            return;
        }
        configureGame();
        arena.addView(game, FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT);
        final AssetManager assets = getAssets();
        new Thread(() -> loadGame(assets), "thornshift-assets").start();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureGame() {
        WebSettings settings = game.getSettings();
        // JavaScript runs only inside the bundled page. No Java interface is exposed.
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(true);
        settings.setAllowContentAccess(false);
        settings.setAllowFileAccess(false);
        settings.setBlockNetworkLoads(true);
        settings.setMixedContentMode(WebSettings.MIXED_CONTENT_NEVER_ALLOW);
        settings.setSupportZoom(false);
        settings.setSupportMultipleWindows(false);
        settings.setJavaScriptCanOpenWindowsAutomatically(false);
        settings.setGeolocationEnabled(false);
        game.setBackgroundColor(getColor(R.color.ink));
        game.setVerticalScrollBarEnabled(false);
        game.setHorizontalScrollBarEnabled(false);
        game.setOverScrollMode(View.OVER_SCROLL_NEVER);
        game.setLongClickable(false);
        game.setWebViewClient(new WebViewClient() {
            @Override
            public boolean shouldOverrideUrlLoading(WebView view, WebResourceRequest request) {
                // The game is a single document with no links to visit.
                return true;
            }

            @Override
            public boolean onRenderProcessGone(WebView view, RenderProcessGoneDetail detail) {
                if (game == view) {
                    releaseGame();
                    if (!isFinishing() && !isDestroyed()) showError();
                }
                return true;
            }
        });
    }

    private void loadGame(AssetManager assets) {
        try (InputStreamReader input = new InputStreamReader(
                assets.open("index.html"), StandardCharsets.UTF_8)) {
            StringBuilder page = new StringBuilder();
            char[] buffer = new char[8192];
            int count;
            while ((count = input.read(buffer)) != -1) page.append(buffer, 0, count);
            String html = page.toString();
            runOnUiThread(() -> {
                if (game == null || isFinishing() || isDestroyed()) return;
                game.loadDataWithBaseURL(ORIGIN, html, "text/html", null, ORIGIN);
            });
        } catch (IOException failure) {
            runOnUiThread(() -> {
                if (game == null || isFinishing() || isDestroyed()) return;
                releaseGame();
                showError();
            });
        }
    }

    private void showError() {
        getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        TextView error = new TextView(this);
        error.setGravity(Gravity.CENTER);
        error.setPadding(48, 24, 48, 24);
        error.setText(R.string.game_error);
        arena.addView(error, FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT);
    }

    @SuppressWarnings("deprecation")
    private void enterFullscreen() {
        if (Build.VERSION.SDK_INT >= 30) {
            WindowInsetsController controller = getWindow().getInsetsController();
            if (controller != null) {
                controller.setSystemBarsBehavior(
                        WindowInsetsController.BEHAVIOR_SHOW_TRANSIENT_BARS_BY_SWIPE);
                controller.hide(WindowInsets.Type.systemBars());
            }
        } else {
            getWindow().getDecorView().setSystemUiVisibility(
                    View.SYSTEM_UI_FLAG_FULLSCREEN | View.SYSTEM_UI_FLAG_HIDE_NAVIGATION
                    | View.SYSTEM_UI_FLAG_IMMERSIVE_STICKY | View.SYSTEM_UI_FLAG_LAYOUT_STABLE
                    | View.SYSTEM_UI_FLAG_LAYOUT_FULLSCREEN | View.SYSTEM_UI_FLAG_LAYOUT_HIDE_NAVIGATION);
        }
    }

    @Override
    public void onWindowFocusChanged(boolean focused) {
        super.onWindowFocusChanged(focused);
        if (focused) enterFullscreen();
        else if (game != null) game.evaluateJavascript(PAUSE_EVENT, null);
    }

    @Override
    protected void onPause() {
        if (game != null) {
            game.evaluateJavascript(PAUSE_EVENT, null);
            game.onPause();
            // Process-wide. This app hosts exactly one WebView.
            game.pauseTimers();
        }
        super.onPause();
    }

    @Override
    protected void onResume() {
        super.onResume();
        if (game != null) {
            game.resumeTimers();
            game.onResume();
        }
        // A paused battle waits for the player to resume inside the game.
    }

    private void releaseGame() {
        if (game != null) {
            arena.removeView(game);
            game.destroy();
            game = null;
        }
    }

    @Override
    protected void onDestroy() {
        releaseGame();
        super.onDestroy();
    }
}
