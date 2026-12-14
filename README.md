# Bramble Ball for Android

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

Official project site: https://games.oxieg3n.com/BrambleBall (deployment and download destination require verification). [GitHub releases](https://github.com/oxieg3n/Bramble-Ball-Android/releases) is the intended distribution location; no GitHub releases were present on 2026-12-14. Do not treat source snapshots as published APKs.

The separate 0.8.1 Control Test preview is a private development build; lost 0.8.2 is superseded by [0.8.3 reconstruction](https://github.com/oxieg3n/Bramble-Ball-Android/tree/reconstruct-updater-0.8.3/reconstruction/0.8.3). BB-013 Android build/lint, signing and APK verification are complete; BB-014 device validation and public release remain pending; see [.project/RELEASES.md](.project/RELEASES.md) for version and signing details. Never uninstall an older game to resolve a signature mismatch. Screenshots and trailer exist in the owner's media kit but are not verified as published; no invented public links.

## Developer entry point

Read [START-HERE.md](START-HERE.md), [AGENTS.md](AGENTS.md), and the authoritative [.project/HANDOFF.md](.project/HANDOFF.md). OPPS v1.0 governs every session. The public source, recovered private build evidence, and released artifacts are tracked separately.

## BB-014 update prepared
The owner reports successful 0.8.3 installation. A small 0.8.4/code 14 Control Test update is compiled, linted, signed with the same identity and locally verified. It adds an installed-version label and first-launch confirmation. Public delivery and the actual in-app/save-retention test remain pending; no live feed is claimed. [Current handoff](.project/HANDOFF.md), [verification report](.project/evidence/BB-014.md), and [active overlay](https://github.com/oxieg3n/Bramble-Ball-Android/tree/test-update-0.8.4/reconstruction/0.8.4) identify exact bytes and next steps. Public main gameplay remains0.7.2; full private assets and signing secrets are not committed.
