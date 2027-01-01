# Bramble Ball for Android

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Current on this branch.** Use the [Play build guide](PLAY.md) and [BB-018 verification](.project/evidence/BB-018.md). The signed bundle was built and tested locally. Owner upload to internal testing is pending. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


**Latest installable release: [Bramble Ball 0.8.6](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.6). The automatic-update feed is live.**

**Public source baseline: 0.7.2.** This version adds separate **Music** and **Sound Effects** sliders on the pause screen. Both remember your levels. Battles and bosses have louder music by default. The menu keeps its previous level.

Drive your collector around the rim from a fixed view. Rivals and bosses move too. Defend your collector, knock the spike into rival gates and escort crystal carriers home. Play against bots offline in Quick Battle, eight missions, Sprint, a nine-round Gauntlet or Endless.

## Play from source

Run `python assemble.py` from the project root using Python 3.9 or newer. Open the resulting `Bramble-Ball.html` locally. The same command creates the identical Android asset. Both generated files are excluded from Git. Run the assembler before the first Android Studio build and after game changes.

Slide with **Move**, A/D or the left stick. Aim with the right stick and fire with RT. Hold **Track** or Space to follow the spike. Drag to aim manually. Tap **Reload** or press **R** between volleys. A full stock magazine lasts 3.4 seconds under continuous fire. The launchers need 1. 5 seconds to refill. Save **Burst** for a dangerous return while they are down.

Try **Workshop → Parts → Supply** for a Drum Mag and an Ammo Orc. **Parts → Arsenal** includes a free Venom Lobber. Fit Quick Reload under **Active**. All gear works offline.

## Build and verify

The [Android guide](android/README.md) covers Android Studio setup and the two app IDs. The preview signing key is private. A development build has separate save data. Audio, fonts and artwork are built into the game. No account, network permission or online service is used for play.

- [Player guide and controls](PLAYER-GUIDE.md)
- [Rules, campaign and balance](GAME-DESIGN.md)
- [Audio pipeline and recording list](AUDIO.md)
- [Checks and outstanding device tests](VERIFICATION.md)

Keep WAV masters in the ignored `audio/` folder. Use [the recording importer](audio_import.py) only when changing the source recordings. Ordinary builds use the 22 compressed files in `game/sounds/`. Font licenses are under `game/fonts/` and the Gradle wrapper license is in `android/gradle/LICENSE`.

The battle uses the checked-in artwork under `game/art/cache/`. After changing crew or skyline art, run `node tools/bake-art.cjs` with Playwright and Chromium, then rebuild with `python assemble.py`. Ordinary builds use the supplied files directly.

## Project status and downloads

Official project site: https://games.oxieg3n.com/BrambleBall (deployment and download destination require verification). [GitHub releases](https://github.com/oxieg3n/Bramble-Ball-Android/releases) now hosts the verified 0.8.6 Control Test prerelease. The initial 2026-12-14 audit had no releases; see current publication below. Do not treat source snapshots as published APKs.

The separate 0.8.1 Control Test preview is a private development build; lost 0.8.2 is superseded by [0.8.3 reconstruction](https://github.com/oxieg3n/Bramble-Ball-Android/tree/reconstruct-updater-0.8.3/reconstruction/0.8.3). BB-013 Android build/lint, signing and APK verification are complete; BB-014 in-app upgrade success is owner-reported, with detailed device/save/failure validation still pending; the 0.8.6 Control Test release/feed is now live; see [.project/RELEASES.md](.project/RELEASES.md) for version and signing details. Never uninstall an older game to resolve a signature mismatch. Screenshots and trailer exist in the owner's media kit but are not verified as published; no invented public links.

## Developer entry point

Read [START-HERE.md](START-HERE.md), [AGENTS.md](AGENTS.md), and the authoritative [.project/HANDOFF.md](.project/HANDOFF.md). OPPS v1.0 governs every session. The public source, recovered private build evidence, and released artifacts are tracked separately.

## Previous Control Test 0.8.5 release

[Public prerelease](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.5) and [fixed update feed](updates/control-test/latest.json) are live. Fully close and reopen installed 0.8.4 online to update. Version 0.8.5 uses the exact original crystal-carrying mint Runner on the loading bar, with small boot steps, bob and lean. Progress remains tied to real bytes. After installation, the existing first-launch version screen keeps the new ork visible in a static Ready pose.

The old 0.8.4 app draws this download using its previous artwork. The new character appears once 0.8.5 starts and during future downloads. Android may request installation confirmation or reopening. Keep the existing app/data; do not uninstall or clear saves.

Both release builds/lint and 71 independent APK checks pass; public APK checks 28/28, actual live feed/original-policy checks 17/17 and release/tag identities 11/11 pass. All game content and the original Control Test signer are preserved. The owner reports the prior update worked; physical 0.8.5 appearance and detailed device/save/failure cases remain feedback. [Current handoff](.project/HANDOFF.md) and [verification report](.project/evidence/BB-016.md) record exact bytes and backups.

Public main gameplay remains 0.7.2. The [verified 0.8.5 overlay](https://github.com/oxieg3n/Bramble-Ball-Android/tree/cdaa917b681966de763494fb85bc86aeea897cfd/reconstruction/0.8.5) and retained private source archive reproduce the current build. Source archives, masters and signing secrets remain private. BB-016 is complete; preserve published codes 14/15 and use 16+ for a changed future APK.


## Current Control Test 0.8.6 update is live

[Install Bramble-Ball-0.8.6-Control-Test.apk](https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/v0.8.6/Bramble-Ball-0.8.6-Control-Test.apk) · [Public prerelease](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.6)

Maximum battle and enraged-boss music gains are now 250% of their previous level before the existing compressor. Menu/effects/ducking/saved sliders remain unchanged; the original crystal Runner remains on the loading bar. Close and reopen the installed Control Test game online to update, accept Android's prompt, and reopen if needed. Keep the current app/data.

Both release builds/lint and same-signer v2/v3 verification pass. Independent APK 66/66, public APK 28/28, live feed 18/18, identities 11/11 and prior-release preservation 30/30 pass. Four affected browser suites and bounded mix comparison are complete, with the documented extreme transient qualification. No physical-device listening/save result is inferred. [Current handoff](.project/HANDOFF.md) and [BB-017 evidence](.project/evidence/BB-017.md) contain exact bytes and backups.

Public game source remains 0.7.2. Use the [0.8.6 reconstruction overlay](https://github.com/oxieg3n/Bramble-Ball-Android/tree/4822aaa72d7950ee29c16325912a8779cf825ad8/reconstruction/0.8.6) and retained integrated source for this release. Preserve published 14/15/16; future changed APKs use 17+.
