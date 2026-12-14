#!/usr/bin/env python3
"""Apply this reconstruction to the verified, separately held 0.8.1 source ZIP.
Creates a new directory; never modifies an existing checkout or reads signing material.
"""
import argparse, hashlib, pathlib, shutil, zipfile
P=pathlib.Path
EXPECTED='728590b7712607d82bcbe727d55a295062a3e08725751a17ad4dd483f9de4af1'
HERE=P(__file__).resolve().parent

def apply(archive, dest):
    with archive.open('rb') as f:
        if hashlib.sha256(f.read()).hexdigest()!=EXPECTED: raise ValueError('Wrong 0.8.1 archive')
    if dest.exists(): raise FileExistsError(dest)
    dest.mkdir(parents=True)
    with zipfile.ZipFile(archive) as z:
        prefix='Bramble-Ball-0.8.1/project/'
        for item in z.infolist():
            if not item.filename.startswith(prefix) or item.is_dir(): continue
            name=item.filename[len(prefix):]; path=P(name)
            if path.is_absolute() or '..' in path.parts: raise ValueError('Invalid archive path')
            if any(t in name.lower() for t in ('signing-recovery','keystore','.jks','password')): continue
            target=dest/path; target.parent.mkdir(parents=True,exist_ok=True);target.write_bytes(z.read(item))
    app=dest/'android/app'; main=app/'src/main'; base='com/oxieg3n/thornshift'; direct=app/'src/direct'; offline=app/'src/offline';
    for folder in [direct/'java'/base,offline/'java'/base,direct/'assets']:folder.mkdir(parents=True)
    for name in ['UpdatePolicy.java','StartupGate.java','UpdateReceiver.java']:shutil.copyfile(HERE/name,direct/'java'/base/name)
    shutil.copyfile(dest/'game/art/scrapjaw.webp',direct/'assets/update-background.webp')
    (offline/'java'/base/'StartupGate.java').write_text('package com.oxieg3n.thornshift;\nimport android.app.Activity;import android.widget.FrameLayout;\nfinal class StartupGate {StartupGate(Activity a,FrameLayout f,Runnable play){play.run();} void resume(){} void pause(){} boolean back(){return false;} void destroy(){}}\n',encoding='utf-8')
    manifest=(main/'AndroidManifest.xml').read_text().replace('android:allowBackup="false"', 'android:allowBackup="false"\n        android:enableOnBackInvokedCallback="true"', 1)
    (main/'AndroidManifest.xml').write_text(manifest,encoding='utf-8')
    manifest=manifest.replace('    <application','    <uses-permission android:name="android.permission.INTERNET" />\n    <uses-permission android:name="android.permission.REQUEST_INSTALL_PACKAGES" />\n    <uses-permission android:name="android.permission.POST_NOTIFICATIONS" />\n    <application',1).replace('android:label="@string/app_name"','android:label="Bramble Ball Test"').replace('    </application>','        <receiver android:name=".UpdateReceiver" android:exported="false">\n            <intent-filter><action android:name="android.intent.action.MY_PACKAGE_REPLACED" /></intent-filter>\n        </receiver>\n    </application>');(direct/'AndroidManifest.xml').write_text(manifest,encoding='utf-8')
    gradle=app/'build.gradle';s=gradle.read_text().replace('android {','def controlTest = providers.gradleProperty("controlTest").map { it == "true" }.orElse(false).get()\n\nandroid {',1).replace("applicationId 'com.oxieg3n.thornshift'","applicationId(controlTest ? 'com.oxieg3n.brambleball.controltest' : 'com.oxieg3n.thornshift')").replace('versionCode 11','versionCode 13').replace("versionName '0.8.1'","versionName '0.8.3'").replace('    compileOptions {','    sourceSets {\n        main {\n            java.srcDir(controlTest ? "src/direct/java" : "src/offline/java")\n            if (controlTest) {\n                manifest.srcFile "src/direct/AndroidManifest.xml"\n                assets.srcDir "src/direct/assets"\n            }\n        }\n    }\n    compileOptions {');gradle.write_text(s,encoding='utf-8')
    host=main/'java'/base/'MainActivity.java';s=host.read_text().replace('    private WebView game;','    private WebView game;\n    private StartupGate updater;').replace('        enterFullscreen();\n        try {','        enterFullscreen();\n        updater = new StartupGate(this, arena, this::startGame);\n        if (Build.VERSION.SDK_INT >= 33) getOnBackInvokedDispatcher().registerOnBackInvokedCallback(android.window.OnBackInvokedDispatcher.PRIORITY_DEFAULT, this::handleBack);\n    }\n\n    private void startGame() {\n        if (game != null || isFinishing() || isDestroyed()) return;\n        try {',1).replace('    private void releaseGame() {','    private void handleBack() {\n        if (updater != null && updater.back()) return;\n        if (game != null) game.evaluateJavascript(PAUSE_EVENT, null);\n        else finish();\n    }\n    // API 33+ uses the native OnBackInvokedCallback registered in onCreate.\n    // Keep this override for API 26-32, where that dispatcher is unavailable.\n    @SuppressLint("GestureBackNavigation")\n    @Override public void onBackPressed() { handleBack(); }\n\n    private void releaseGame() {',1).replace('    protected void onPause() {','    protected void onPause() {\n        if (updater != null) updater.pause();',1).replace('        super.onResume();','        super.onResume();\n        if (updater != null) updater.resume();',1).replace('    protected void onDestroy() {','    protected void onDestroy() {\n        if (updater != null) updater.destroy();',1)
    host.write_text(s,encoding='utf-8')
    (dest/'RECONSTRUCTION.md').write_text('0.8.3 source candidate, code 13. Native Android build/signing/device verification required. Use -PcontrolTest=true for the direct channel. Default build remains offline. Do not activate feed or install over a different signer. Game assets from exact owner archive; redistribution review pending.\n',encoding='utf-8')

if __name__=='__main__':
    parser=argparse.ArgumentParser(description=__doc__);parser.add_argument('archive',type=P);parser.add_argument('destination',type=P);args=parser.parse_args();apply(args.archive,args.destination)
