# Bramble Ball on Google Play

This branch targets 0.8.8 (18) from the integrated BB-017 game. The BB-018 test report covers 0.8.7 (17) only. Build and verify the new bundle on the signing workstation before upload. Google Play handles installation and updates. The former direct channel and its immutable releases are historical. Do not update the feed, publish a GitHub binary or use the old debug guide for this build.

## Rebuild on the signing workstation

Use Python 3.9+, Android SDK Platform 37 (37.0), Build Tools 36.0.0, JDK 25, the checked-in Gradle 9.6.0 wrapper and AGP 9.5.0. The tested Windows setup uses Android Studio's JBR. From this checkout, set the environment and run the following in PowerShell. Point the restore command at the extracted BB-017 **project** containing assemble.py. It reads the original files and refuses to overwrite different local copies.

```powershell
$env:JAVA_HOME = 'C:\Program Files\Android\Android Studio\jbr'
$env:ANDROID_HOME = 'F:\Android'
$env:Path = "$env:JAVA_HOME\bin;$env:ANDROID_HOME\platform-tools;$env:Path"
python -B tools/restore-audio.py '..\BrambleBall\Bramble-Ball-0.8.6\project'
if ($LASTEXITCODE) { throw 'Check BB-017 inputs' }
powershell.exe -NoProfile -File .\tools\build-play.ps1
if ($LASTEXITCODE) { throw 'Release failed' }
python -B checks/play.py '..\BrambleBall-Verify\bundletool.jar'
if ($LASTEXITCODE) { throw 'Bundle checks failed' }
```

Only **delivery/Bramble-Ball-0.8.8-18.aab** is the signed upload artifact. The raw Gradle bundle is unsigned. The script uses a private PKCS12 store and Windows DPAPI secret under the current user profile. Use the creating Windows account on the same machine. No credentials are required in Git, command arguments or local.properties. Back up the identity and recoverable password securely outside this tree. The public fingerprint in checks/play.py is the upload certificate. Google Play App Signing signs the installed app with its own key. Record both certificates separately in Console.

The script runs **:app:playUpload** with configuration cache disabled. That task regenerates HTML, runs release lint, builds the Play bundle and calls jarsigner with the upload key. Strict verification uses the private trust anchor. checks/play.py independently verifies the upload certificate, signature, bundletool validation, final manifest, DEX, packaged game, offline policy, font notices and absence of native libraries. Use [bundletool 1.18.3](https://github.com/google/bundletool/releases/tag/1.18.3), whose checksum is pinned in that check. A fresh signature can change the file hash. Never reuse a version code already uploaded.

The public repository carries source, font licenses, existing art, cue order and hashes. The 212 exact Opus inputs belong in ignored .private-assets/sounds. The few old public samples under game/sounds are insufficient. Gradle fails on any missing or different recording. Keep private archives, masters, test saves, signing material and built files outside public Git.

## Save transfer and compatibility

The app ID is com.oxieg3n.brambleball. The Java namespace remains com.oxieg3n.thornshift. The offline WebView serves only the bundled HTML at https://appassets.androidplatform.net/ and retains thornshift.profile.1 and thornshiftpause. There is no network or storage permission. An app ID change creates separate Android storage.

**The original 0.8.6 installation has no export command.** Keep it and its data. A migration from that install requires a separately authorized higher-code legacyExportRelease helper, built with the same save logic and signed with the original Control Test key. Never sign that helper with the Play key or install it on the owner's phone as a test. The helper flavor is unsigned by default. It contains no updater. No helper is distributed here.

In an export-capable build choose **SAVES → Export** on the home screen. Use a private local folder. In Play choose **SAVES → Export** first if there is progress to keep, then **SAVES → Import**. Select your own JSON file and confirm **Replace**. The import validates the envelope, inventory, rigs and checkpoints before replacing the profile, retaining a local beforeImport copy. It transfers saved checkpoints, never a frame in progress. Verify all rigs and the active run before removing any copies. Files are plaintext and remain under user control.

## Repeat tests

Run `node checks/privacy.cjs` from the repository root for the menu regression test. Run all checks/*.js files with Node. For browser tests use Node 26, Playwright 1.66.1 and Chrome, with CHROME pointing to chrome.exe. Install test dependencies into a separate tools directory and set NODE_PATH to its node_modules. Reassemble an untouched BB-017 **copy** for upgrade.cjs and check the baseline hash in the evidence report.

```powershell
Get-ChildItem checks/*.js | ForEach-Object {
    node $_.FullName
    if ($LASTEXITCODE) { throw $_.Name }
}
foreach ($name in 'transfer','controller','volume','audio','layers','score','reload','run','workshop7','browser','throne','ink','rail','progress-sound','opening') {
    node "checks/$name.cjs"
    if ($LASTEXITCODE) { throw $name }
}
node checks/upgrade.cjs '..\BrambleBall-Verify\baseline\Bramble-Ball.html'
```

Use a fresh disposable emulator, always selecting its exact adb serial. Generate connected-device APK sets from the upload AAB with bundletool build-apks and an explicit disposable non-debug QA key. Use the same QA key for lower-code fixtures. Never omit signing options or use a production key for QA splits. Install with bundletool install-apks or adb install-multiple -r using every generated device split. Verify the actual application label, package, version, permissions and APK signatures. Keep airplane mode on and Wi-Fi off.

1. Seed a legacy-ID isolated fixture with Rig 2 and export. Seed an isolated Play-ID code 17 fixture with Rig 3. Upgrade it in place to 18 and check Rig 3.
2. Import the Rig 2 export through Android's picker. Check Workshop, start Quick Battle, fire, reload, draft upgrades and background the app. Check the pause screen, audio state and resume.
3. Finish the match, record banked rewards, terminate only the disposable process and relaunch. Check progress, rig, volumes and absence of any installation prompt. Run a separate internal-track update after enrollment.
4. From Home in airplane mode, open **PRIVACY**. Scroll to the contact address, close with OK and repeat with Android Back. Check **SAVES** still opens the separate transfer dialog. Confirm both controls work in landscape on a small screen and with a controller.

## Console handoff

Use the existing Bramble Ball entry in Powered by Oxieg3n. Confirm version code 18 is unused and verify Play App Signing settings. Check [the public policy](https://games.oxieg3n.com/BrambleBall/privacy) against the offline text in `android/app/src/main/res/values/bramble_privacy.xml`. Supply the store listing, support contact, public privacy policy, content rating, audience, ads declaration, app access and Data safety responses. See [Google's Data safety guidance](https://support.google.com/googleplay/android-developer/answer/10787469).

The build has no accounts, ads, analytics, tracking SDKs, network permissions or in-app purchases. The game processes progress and preferences locally. A user may explicitly copy a save with Android's local document picker. The app performs no transmission to the developer or other services. Proposed Data safety answers are no data collected and none shared. Review against the final listing and any later SDK changes.

### Draft release notes

Play Bramble Ball offline. Build three rigs in the Workshop, battle rival crews and take on the nine-round Gauntlet. Save or restore your progress from the home screen. Google Play now handles updates.
