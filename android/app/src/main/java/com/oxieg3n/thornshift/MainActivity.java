package com.oxieg3n.thornshift;

import android.annotation.SuppressLint;
import android.app.Activity;
import android.app.AlertDialog;
import android.content.Intent;
import android.net.Uri;
import android.widget.Toast;
import java.io.ByteArrayOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import org.json.JSONObject;
import org.json.JSONTokener;
import android.content.res.AssetManager;
import android.hardware.input.InputManager;
import android.os.Build;
import android.os.Bundle;
import android.view.Gravity;
import android.view.InputDevice;
import android.view.KeyEvent;
import android.view.MotionEvent;
import android.view.View;
import android.view.WindowInsets;
import android.view.WindowInsetsController;
import android.view.WindowManager;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;
import android.widget.TextView;

import java.io.IOException;
import java.io.InputStreamReader;
import java.nio.charset.StandardCharsets;

/** Offline host for the single HTML game. This activity is the only WebView owner. */
public final class MainActivity extends Activity implements InputManager.InputDeviceListener {
    // A stable localStorage origin. Only the bundled index is served here.
    private static final String ORIGIN = "https://appassets.androidplatform.net/";
    private static final String PAUSE_EVENT =
            "window.dispatchEvent(new Event('thornshiftpause'));";
    private FrameLayout arena;
    private WebView game;
    private boolean fallbackStarted;
    private InputManager devices;
    private int padId = -1;
    private int padKeys, padAxes, leftX, leftY, rightX, rightY;
    private boolean padScheduled;
    private final Runnable pushPad = this::sendPad;

    @Override
    protected void onCreate(Bundle state) {
        super.onCreate(state);
        devices = getSystemService(InputManager.class);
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
        startGame();
        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);
    }

    private static final int WRITE_SAVE = 41, READ_SAVE = 42;
    private static final int MAX_BYTES = 512 * 1024;

    private void pickSave(boolean write) {
        Intent intent = new Intent(write ? Intent.ACTION_CREATE_DOCUMENT : Intent.ACTION_OPEN_DOCUMENT)
                .addCategory(Intent.CATEGORY_OPENABLE).setType(write ? "application/json" : "*/*")
                .putExtra(Intent.EXTRA_LOCAL_ONLY, true);
        if (write) intent.putExtra(Intent.EXTRA_TITLE, "Bramble-Ball.json");
        try {
            startActivityForResult(intent, write ? WRITE_SAVE : READ_SAVE);
        } catch (android.content.ActivityNotFoundException e) {
            notice("No document picker available");
        }
    }

    private void notice(String text) {
        if (!isDestroyed()) Toast.makeText(this, text, Toast.LENGTH_LONG).show();
    }

    @Override protected void onActivityResult(int request, int result, Intent data) {
        super.onActivityResult(request, result, data);
        if (result != RESULT_OK || data == null || game == null) return;
        Uri uri = data.getData();
        if (uri == null || !"content".equals(uri.getScheme())) return;
        if (request == WRITE_SAVE) {
            game.evaluateJavascript("exportSave()", encoded ->
                    new Thread(() -> writeSave(uri, encoded)).start());
        } else if (request == READ_SAVE) {
            new Thread(() -> readSave(uri)).start();
        }
    }

    private void writeSave(Uri uri, String encoded) {
        try {
            Object value = new JSONTokener(encoded).nextValue();
            if (!(value instanceof String)) throw new IOException();
            byte[] bytes = ((String) value).getBytes(StandardCharsets.UTF_8);
            if (bytes.length > MAX_BYTES) throw new IOException();
            try (OutputStream out = getContentResolver().openOutputStream(uri, "wt")) {
                if (out == null) throw new IOException();
                out.write(bytes);
            }
            runOnUiThread(() -> notice("Save exported"));
        } catch (Exception e) {
            runOnUiThread(() -> notice("Export failed. Keep your original save."));
        }
    }

    private void readSave(Uri uri) {
        try (InputStream in = getContentResolver().openInputStream(uri)) {
            if (in == null) throw new IOException();
            ByteArrayOutputStream bytes = new ByteArrayOutputStream();
            byte[] chunk = new byte[8192];
            int n;
            while ((n = in.read(chunk)) != -1) {
                if (bytes.size() + n > MAX_BYTES) throw new IOException();
                bytes.write(chunk, 0, n);
            }
            String text = StandardCharsets.UTF_8.newDecoder()
                    .decode(java.nio.ByteBuffer.wrap(bytes.toByteArray())).toString();
            runOnUiThread(() -> confirmImport(text));
        } catch (Exception e) {
            runOnUiThread(() -> notice("Could not read this save"));
        }
    }

    private void confirmImport(String text) {
        if (game == null || isDestroyed() || isFinishing()) return;
        new AlertDialog.Builder(this).setTitle("Replace this save?")
                .setMessage("Import only your own Bramble Ball file. This replaces all progress on this installation. Export first to keep a separate copy.")
                .setNegativeButton("Cancel", null)
                .setPositiveButton("Replace", (dialog, which) -> {
                    if (game == null) return;
                    game.evaluateJavascript("importSave(" + JSONObject.quote(text) + ")", ok -> {
                        if ("true".equals(ok)) {
                            notice("Save imported");
                            recreate();
                        } else notice("Import failed. Your save is unchanged.");
                    });
                }).show();
    }

    private void startGame() {
        if (game != null || isFinishing() || isDestroyed()) return;
        try {
            game = new WebView(this);
        } catch (RuntimeException unavailable) {
            showError();
            return;
        }
        configureGame();
        arena.addView(game, FrameLayout.LayoutParams.MATCH_PARENT,
                FrameLayout.LayoutParams.MATCH_PARENT);
        game.loadUrl(ORIGIN);
    }

    // Android WebView does not always expose a Gamepad API. Keep all input
    // one-way and numeric. Bit positions follow the standard browser layout.
    private static int keyBit(int key) {
        switch (key) {
            case KeyEvent.KEYCODE_DPAD_CENTER:
            case KeyEvent.KEYCODE_BUTTON_A: return 1;
            case KeyEvent.KEYCODE_BUTTON_B: return 1 << 1;
            case KeyEvent.KEYCODE_BUTTON_X: return 1 << 2;
            case KeyEvent.KEYCODE_BUTTON_L1: return 1 << 4;
            case KeyEvent.KEYCODE_BUTTON_R1: return 1 << 5;
            case KeyEvent.KEYCODE_BUTTON_R2: return 1 << 7;
            case KeyEvent.KEYCODE_BUTTON_START: return 1 << 9;
            case KeyEvent.KEYCODE_DPAD_UP: return 1 << 12;
            case KeyEvent.KEYCODE_DPAD_DOWN: return 1 << 13;
            case KeyEvent.KEYCODE_DPAD_LEFT: return 1 << 14;
            case KeyEvent.KEYCODE_DPAD_RIGHT: return 1 << 15;
            default: return 0;
        }
    }

    @Override
    public boolean dispatchKeyEvent(KeyEvent event) {
        int bit = keyBit(event.getKeyCode());
        if (game == null || bit == 0 || !hasWindowFocus()) return super.dispatchKeyEvent(event);
        InputDevice device = event.getDevice();
        if (!event.isFromSource(InputDevice.SOURCE_GAMEPAD)
                && !event.isFromSource(InputDevice.SOURCE_JOYSTICK)
                && (device == null || !device.supportsSource(InputDevice.SOURCE_GAMEPAD))) {
            return super.dispatchKeyEvent(event);
        }
        if (padId != -1 && event.getDeviceId() != padId) return true;
        if (event.getRepeatCount() > 0 && event.getAction() == KeyEvent.ACTION_DOWN) return true;
        if (event.getAction() == KeyEvent.ACTION_DOWN) {
            padId = event.getDeviceId();
            padKeys |= bit;
        } else if (event.getAction() == KeyEvent.ACTION_UP) {
            padKeys &= ~bit;
        } else return super.dispatchKeyEvent(event);
        sendPad();
        return true;
    }

    private static int axis(MotionEvent event, int code) {
        return Math.round(Math.min(1f, Math.max(-1f, event.getAxisValue(code))) * 1000);
    }

    @Override
    public boolean dispatchGenericMotionEvent(MotionEvent event) {
        if (game == null || !hasWindowFocus() || !event.isFromSource(InputDevice.SOURCE_JOYSTICK)
                || event.getActionMasked() != MotionEvent.ACTION_MOVE) {
            return super.dispatchGenericMotionEvent(event);
        }
        if (padId != -1 && event.getDeviceId() != padId) return true;
        InputDevice device = event.getDevice();
        if (device == null) return true;
        // Most Android pads report Z/RZ. Others use RX/RY for the second stick.
        boolean useZ = device.getMotionRange(MotionEvent.AXIS_Z, event.getSource()) != null
                && device.getMotionRange(MotionEvent.AXIS_RZ, event.getSource()) != null;
        int lx = axis(event, MotionEvent.AXIS_X), ly = axis(event, MotionEvent.AXIS_Y);
        int rx = axis(event, useZ ? MotionEvent.AXIS_Z : MotionEvent.AXIS_RX);
        int ry = axis(event, useZ ? MotionEvent.AXIS_RZ : MotionEvent.AXIS_RY);
        int hatX = axis(event, MotionEvent.AXIS_HAT_X), hatY = axis(event, MotionEvent.AXIS_HAT_Y);
        int trigger = Math.max(axis(event, MotionEvent.AXIS_RTRIGGER), axis(event, MotionEvent.AXIS_GAS));
        int bits = (hatX < -500 ? 1 << 14 : hatX > 500 ? 1 << 15 : 0)
                | (hatY < -500 ? 1 << 12 : hatY > 500 ? 1 << 13 : 0)
                | (trigger > 350 ? 1 << 7 : 0);
        if (padId == -1 && bits == 0 && lx*lx + ly*ly < 32400 && rx*rx + ry*ry < 32400) return true;
        padId = event.getDeviceId();
        leftX = lx;
        leftY = ly;
        rightX = rx;
        rightY = ry;
        if (padAxes != bits) {
            padAxes = bits;
            sendPad(); // Retain even a short trigger or D-pad press.
        } else if (!padScheduled) {
            padScheduled = true;
            game.postOnAnimation(pushPad);
        }
        return true;
    }

    private void sendPad() {
        if (game == null || padId == -1) return;
        if (padScheduled) game.removeCallbacks(pushPad);
        padScheduled = false;
        game.evaluateJavascript("window.dispatchEvent(new CustomEvent('bramblepad',{detail:["
                + (padKeys | padAxes) + "," + leftX + "," + leftY + "," + rightX + "," + rightY
                + "]}));", null);
    }

    private void forgetPad() {
        if (game != null && padId != -1) {
            game.removeCallbacks(pushPad);
            game.evaluateJavascript("window.dispatchEvent(new CustomEvent('bramblepad',{detail:[]}));", null);
        }
        padId = -1;
        padScheduled = false;
        padKeys = padAxes = leftX = leftY = rightX = rightY = 0;
    }

    @Override public void onInputDeviceAdded(int id) { }
    @Override public void onInputDeviceChanged(int id) { }
    @Override public void onInputDeviceRemoved(int id) {
        if (id == padId) forgetPad();
    }

    @SuppressLint("SetJavaScriptEnabled")
    private void configureGame() {
        WebSettings settings = game.getSettings();
        // JavaScript runs only inside the bundled page. No Java interface is exposed.
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        // Native gamepad packets use a custom event that WebView does not
        // count as a touch. The offline game still waits for player input
        // before creating or resuming its AudioContext.
        settings.setMediaPlaybackRequiresUserGesture(false);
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
        game.setWebChromeClient(new android.webkit.WebChromeClient() {
            @Override public boolean onJsAlert(WebView view, String url, String message,
                                               android.webkit.JsResult result) {
                result.confirm();
                if (game != view || !ORIGIN.equals(url)) return true;
                if ("bramble-privacy".equals(message)) {
                    // The native message area scrolls even in landscape. No URL is opened.
                    new AlertDialog.Builder(MainActivity.this)
                            .setTitle(R.string.bramble_privacy_title)
                            .setMessage(R.string.bramble_privacy_body)
                            .setPositiveButton(android.R.string.ok, null).show();
                } else if ("bramble-saves".equals(message)) {
                    new AlertDialog.Builder(MainActivity.this)
                            .setTitle("Transfer save")
                            .setMessage("Choose a private folder on this device. Your file includes all rigs, progress and any saved run.")
                            .setPositiveButton("Export", (dialog, which) -> pickSave(true))
                            .setNegativeButton("Import", (dialog, which) -> pickSave(false))
                            .setNeutralButton("Cancel", null).show();
                }
                return true;
            }
        });
        game.setWebViewClient(new WebViewClient() {
            @Override
            public WebResourceResponse shouldInterceptRequest(WebView view, WebResourceRequest request) {
                // Stream the expanded sound bank from the APK. Never copy a URL
                // path into AssetManager. Network loads remain blocked.
                if (request.isForMainFrame() && ORIGIN.equals(request.getUrl().toString())) {
                    try {
                        return new WebResourceResponse("text/html", "UTF-8",
                                getAssets().open("index.html", AssetManager.ACCESS_STREAMING));
                    } catch (IOException ignored) {
                        view.post(() -> fallback(view));
                    }
                }
                return new WebResourceResponse("text/plain", "UTF-8", null);
            }

            @Override
            public void onReceivedError(WebView view, WebResourceRequest request, WebResourceError error) {
                if (request.isForMainFrame() && ORIGIN.equals(request.getUrl().toString())) {
                    fallback(view);
                }
            }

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

    // Retain the previous loading path for WebViews which reject the initial
    // main-frame request before offering it to the local asset handler.
    private void fallback(WebView view) {
        if (game != view || fallbackStarted || isFinishing() || isDestroyed()) return;
        fallbackStarted = true;
        final AssetManager assets = getAssets();
        new Thread(() -> loadGame(assets), "thornshift-assets").start();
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
        else if (game != null) {
            forgetPad();
            game.evaluateJavascript(PAUSE_EVENT, null);
        }
    }

    @Override
    protected void onPause() {
        if (devices != null) devices.unregisterInputDeviceListener(this);
        forgetPad();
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
        if (devices != null) devices.registerInputDeviceListener(this, null);
        if (game != null) {
            game.resumeTimers();
            game.onResume();
        }
        // A paused battle waits for the player to resume inside the game.
    }

    private void handleBack() {
        if (game != null) game.evaluateJavascript(PAUSE_EVENT, null);
        else finish();
    }
    // API 33+ uses the native OnBackInvokedCallback registered in onCreate.
    // Keep this override for API 26-32, where that dispatcher is unavailable.
    @SuppressLint("GestureBackNavigation")
    @Override public void onBackPressed() { handleBack(); }

    private void releaseGame() {
        if (game != null) {
            // The renderer may already be gone. Do not send it a final packet.
            game.removeCallbacks(pushPad);
            padId = -1;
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
