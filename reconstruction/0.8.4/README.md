# Bramble Ball 0.8.4 — controlled updater test

BB-014 continues from the verified BB-013 APK. The owner reported that 0.8.3 installed successfully on 2026-12-14 and requested a small update to test the update process. This report does not by itself prove an in-app upgrade or retained saves.

## Small change

Version **0.8.4 / code 14** adds the installed version to the native update screen. When this version first finds no newer update or cannot check the feed, the screen says **“Bramble Ball 0.8.4 is running.”** Tap **Play** to continue. The next launch resumes normal startup behavior. The separate native `bb-update-ui` preference records only the acknowledged version code. It does not read or change the game profile.

The label reads Android's installed package metadata. It confirms the running version without claiming how installation happened or whether saved data survived. Skip/Back still enters the game; skipping before the confirmation is shown leaves it available next launch. An offline feed still permits the confirmation and Play. All game files, recordings, storage origin, profile key, installer checks, fixed feed, package ID and signing identity are preserved.

## Reproduce the source and build

Read the repository's current START-HERE.md, AGENTS.md and required .project files first. This public overlay contains no private game assets or signing material. Use the exact separately retained `Bramble-Ball-0.8.3-BB-013-Source.zip`, SHA-256 `5ff1b6a9a272bf4095281214346e553d11f4d24045984f298715341620ac7e3b`.

```sh
python reconstruction/0.8.4/apply.py /path/to/Bramble-Ball-0.8.3-BB-013-Source.zip /path/to/new-0.8.4-source
```

In the new source directory, run `python assemble.py`. Both pages must still have SHA-256 `b9c2f62d0b2b610545dac3e176f48f35c87f702d31178480eecce7f1fec0027a`. In `android/`, use the existing JDK 17/21, Gradle 8.13, AGP 8.13.2, Platform 36 and Build Tools 35.0.0:

```sh
sh gradlew -PcontrolTest=true :app:assembleRelease :app:lintRelease
```

Use a separate source directory for the default offline build, omitting `-PcontrolTest=true`; both configurations write the same APK output filename. Align the direct output and sign with the **existing** Control Test key. Verify package `com.oxieg3n.brambleball.controltest`, version 0.8.4/code 14, v2/v3 signatures, certificate SHA-256 `7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935`, alignment, exact game bytes and the existing three direct permissions. See the 0.8.3 README for signing and policy/publisher test commands. No new signer or data clearing is permitted.

## Make the existing 0.8.3 updater discover it

The installed 0.8.3 reads only `updates/control-test/latest.json` on main. It requires a public immutable GitHub Release asset at the exact `v0.8.4/Bramble-Ball-0.8.4-Control-Test.apk` path. A published prerelease is suitable; a draft, private attachment, alternate feed or Library link cannot exercise that updater. This is a real compatible Control Test update, not a synthetic invalid-APK fixture. Keep failure fixtures away from the shared channel feed.

After authorized publication of the verified asset, use the existing publisher. It independently verifies the remote APK before producing a candidate feed:

```sh
python reconstruction/0.8.3/prepare_feed.py /path/to/Bramble-Ball-0.8.4-Control-Test.apk 0.8.4 14 /path/to/sdk/build-tools/35.0.0 /path/to/new-candidate.json
```

Commit `updates/control-test/latest.json` to main **last**, after successful public byte verification. This shared feed makes all lower-code compatible Control Test installs eligible; there is no per-device rollout. Read current .project/HANDOFF.md for actual publication status. Do not infer live availability from this README.

## Owner test

Before updating, note a recognizable rig, progression or active checkpoint, and both volume settings. Fully close and reopen installed 0.8.3 while online; returning to an already running game does not recheck. Watch the download progress, grant installation permission if Android requests it, and confirm the update. Reopen Bramble Ball if Android closes it. Confirm the 0.8.4 message, tap Play, and compare the saved values. Report the device/Android version and any unexpected prompt or failure.

Do not manually install 0.8.4 as the primary updater test: that bypasses 0.8.3's download/install path. Never uninstall or clear app data. Android may require confirmation or manual reopening. The small native change still downloads a complete APK of about 38 MB; binary patches are not implemented. Full device/failure-path coverage remains separately tracked in BB-014/BB-005.
