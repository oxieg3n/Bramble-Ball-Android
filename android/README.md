# Bramble Ball for Android

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Current on this branch.** Use the [Play build guide](../PLAY.md) and [BB-018 verification](../.project/evidence/BB-018.md). The signed bundle was built and tested locally. Owner upload to internal testing is pending. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


## Historical 0.7.2 project

This is an Android Studio source project for an offline game. The arena is bundled at `app/src/main/assets/index.html`. Its Java host launches it fullscreen in a hardware-accelerated system WebView. You can play the HTML edition separately while setting up Android. The two editions keep separate local saves.

## Update the 0.7.1 preview and keep your profile

This audio update keeps the Android app ID, signing key and local save location from 0.7.1.

1. Finish your match and return to the main menu. Note your rank, scrap balance, active rig and equipped parts so you can check them after the update.
2. **Leave the existing app installed.** Extract the APK if it came in a ZIP. On the same Android device and user profile, open `Bramble-Ball-0.7.2.apk` and choose **Update**. For a first installation, choose **Install**.
3. Open Bramble Ball and check your profile and all three rigs in the Workshop. An active 0.4.0 Gauntlet continues as a **3-Round Sprint**. Finish it before starting the new nine-round campaign. The green orc launcher icon is unchanged.

If Android reports a conflict, a signature mismatch or an unexpected fresh installation, stop and check which edition is installed. Keep the existing app and its data intact. Uninstalling or clearing storage erases the local profile. The preview has no cloud save and requests no Android backup. After the app process ends, Gauntlet restores the pending pit stop or relic choice, or restarts the current round from its opening. An interrupted quick battle or mission cannot resume.

The supplied previews share `com.oxieg3n.thornshift.preview`, the signing certificate, the local WebView origin `https://appassets.androidplatform.net/` and the save key `thornshift.profile.1`. Version code 9 supersedes version code 8. The Android Studio project uses `com.oxieg3n.thornshift` and a separate signing key. Each install has its own profile. The HTML edition also saves separately. The source archive excludes signing credentials.

## Optional update with Android Platform-Tools

Connect one authorized Android device and open a shell beside the supplied APK. The `-r` option asks Android to retain existing app data during installation. See [ADB install options](https://developer.android.com/tools/adb) and [Android update requirements](https://developer.android.com/google/play/app-updates).

```powershell
adb devices
adb install -r Bramble-Ball-0.7.2.apk
adb shell am start -n com.oxieg3n.thornshift.preview/com.oxieg3n.thornshift.MainActivity
```

The preview is a local development build. The in-place upgrade still needs a device test to confirm that the game reads the saved profile. Phone performance, the Windows script and the full Gradle pipeline also need testing.

## Build the separate Android Studio edition from Windows

1. Run `python assemble.py` from the repository root using Python 3.9 or newer. This builds the identical HTML editions from the bundled audio, scripts, art and fonts.
2. Install [Android Studio](https://developer.android.com/studio). In **SDK Manager**, select **Android SDK Platform 36** under **SDK Platforms**. Under **SDK Tools**, check **Show Package Details** and select **Android SDK Build-Tools 35.0.0** and **Android SDK Platform-Tools**. Apply the selection.
3. Open this `android` directory in Android Studio. Let Gradle sync with the bundled wrapper. Use a Gradle JDK of 17 or 21. The first build downloads Gradle and the Android build plugin. There are no third-party runtime libraries.
4. Run on an Android 8.0 or newer phone with a current Android System WebView. Enable **USB debugging** for the test, connect by USB, approve your computer on the phone, select it in the device list, then click **Run**. Alternatively, create a recent phone in **Device Manager** with hardware graphics enabled. [Physical device setup](https://developer.android.com/studio/run/device)
5. Check the tests below on an actual phone. An emulator alone cannot establish touch comfort or device performance.

## Build a debug APK with PowerShell

Run `python assemble.py` from the project root first. With the SDK installed, open PowerShell in this directory. The script looks for `ANDROID_HOME` and `JAVA_HOME`, then the usual Windows SDK and Android Studio JDK locations.

```powershell
.\Build-Debug.ps1
```

To use nonstandard paths, replace these examples with your own.

```powershell
.\Build-Debug.ps1 -Sdk 'D:\Android\Sdk' -Jdk 'D:\Java\jdk-17'
```

The script checks the Gradle wrapper, assembles the debug build, verifies its signature and compares the embedded page with the source. It leaves a locally signed test build at `app\build\outputs\apk\debug\app-debug.apk`. It does not install or publish the build.

If local policy blocks PowerShell scripts, use Android Studio or run the standard Gradle command in a shell where the SDK and JDK are configured.

```powershell
.\gradlew.bat :app:assembleDebug
```

For macOS or Linux use `sh gradlew :app:assembleDebug`. Run `:app:lintDebug` as an additional check. For a single intended development device connected over USB, the Gradle task `:app:installDebug` installs the debug build. If the device reports a signing-key mismatch, recover the original key or test with a separate app ID. Uninstalling or clearing storage erases the local profile.

## What to test

- In Pause, drag Music and Sound Effects to different levels. Check the samples, mute each slider separately at zero, toggle Mute All and resume. Restart the app and check both percentages. Test controller adjustments too.
- Listen on speakers and headphones. Compare the louder battle and boss loops against the unchanged menu level. Check the three music loops, home and rival damage cues, and the sound switch across launches. Interrupt a boss warning with a pause and a draft.
- Test a paired Android controller. Move with the left stick, point the right stick at a moving rig, fire with RT and check X, B, A, both shoulders and Start. Check disconnect, reconnect, card choice and pause. Test analog triggers and controllers with either Z/RZ or RX/RY right-stick axes.
- Hold Move and Track together. Sweep both ends of the rail. Check the view remains fixed and the scoring strips, shields and rival decks stay apart. Check a boss warning, a crate drop-off and Quick Reload.
- Hold Track until the magazine empties. Verify 1.5 seconds of downtime, automatic restart and a manual top-up with a second finger. Confirm that Burst still works during a reload.

- Compare the launcher icon on round and squircle masks. The brass spikes and central mark should remain intact. Some launchers apply a system color theme.
- Start a Gauntlet run in airplane mode after installing. Check each arena transition and the return to Quick Battle. The arena should load without prompts. Try a long press, drag and a second finger on the active control. Watch for stuck fire and system zoom.
- Check both landscape rotations, including a screen with a camera cutout. No action buttons should sit behind a cutout. Check that the HUD fits a narrow display and a tablet.
- Background the app mid-match and return. The match should pause, input should reset and audio should stay quiet until you resume. Repeat with the notification shade and screen lock. End the app process after a pit purchase, at a pending relic choice and during a round. Confirm that purchases persist and restarting the round never duplicates the previous rewards.
- With sound on, launch a first Quick Battle immediately after opening the app. Hold Move and Track during the countdown. Check input response at FIRE and the first wave of enemies. Repeat in a saved boss round and a second match. Compare 0.7.1 on the same device if available.
- Complete a match, change a loadout, close and reopen the game. The profile and selected parts should persist. Clear the app's data only on a disposable test profile when testing a clean first launch.
- Test on the lowest target phone with an up-to-date WebView. Check frame pacing and overheating through several matches. The minimum SDK is a packaging choice. The game still depends on the installed WebView's JavaScript and graphics support.

## Maintenance

Keep the Android asset synchronized with the standalone game. The Java host reads one UTF-8 document, uses a stable HTTPS origin for local storage and blocks network, filesystem and content-provider loads. The manifest declares no permissions. JavaScript has no native interface. The host forwards numeric controller state through the one-way `bramblepad` event and releases it on focus loss. The browser edition can use the standard Gamepad API. Audio requires a gesture. Keep `window`'s `thornshiftpause` listener idempotent and also observe page visibility. The system Back gesture keeps its normal Android behavior. The project's package name is `com.oxieg3n.thornshift` and the current version is `0.7.2` (code 9). Reserve a release ID and signing process before store submission.

## Toolchain and provenance

- The preview build uses the project's resources, Java and single HTML asset. AAPT2 links the manifest under the preview ID and retains the original Java namespace. The JDK 21 compiler targets Java 17. D8 emits DEX for API 26, zipalign aligns the finished entries and apksigner signs using the original preview key. Verification compares the application ID, version, certificate, launcher icon, storage origin and backup flag with the prior APK. It also checks the v2 and v3 signatures, alignment, launcher, absence of permissions and byte equality of the HTML asset. For your own build use the Gradle project above.
- The preview tool versions are [Build-Tools 35.0.0](https://developer.android.com/tools/releases/build-tools) and Android Platform 36 revision 2. The Linux tool archives `build-tools_r35_linux.zip` and `platform-36_r02.zip` matched Google's [repository metadata](https://dl.google.com/android/repository/repository2-3.xml). Neither archive is included.
- [Android Gradle Plugin 8.13.2](https://developer.android.com/build/releases/agp-8-13-0-release-notes), Gradle 8.13, Java source level 17, compile and target SDK 36, build tools 35.0.0, minimum SDK 26.
- [Android local HTML guidance](https://developer.android.com/develop/ui/views/layout/webapps/load-local-content), [WebView lifecycle](https://developer.android.com/reference/android/webkit/WebView), [WebView settings](https://developer.android.com/reference/android/webkit/WebSettings), [immersive display](https://developer.android.com/develop/ui/views/layout/immersive), [building from the command line](https://developer.android.com/build/building-cmdline).
- The standard wrapper scripts `gradlew`, `gradlew.bat` and `gradle/wrapper/gradle-wrapper.jar` come from [Gradle v8.13.0](https://github.com/gradle/gradle/tree/v8.13.0). The Gradle license is in `gradle/LICENSE`. This project supplies separate properties targeting the final release and pins the distribution digest. Both SHA-256 values come from [Gradle's published checksums](https://gradle.org/release-checksums/).
- Wrapper JAR SHA-256 is `81a82aaea5abcc8ff68b3dfcb58b3c3c429378efd98e7433460610fecd7ae45f`.
- Distribution SHA-256 is `20f1b1176237254a6fc204d8434196fa11a4cfb387567519c61556e8710aed78`.
