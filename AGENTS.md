# Bramble Ball engineering guide | OPPS v1.0

## Current BB-017 checkpoint — signed 0.8.6 verified; publication pending

Both fresh 0.8.6/code16 Android release builds and lint passed with zero errors using the original pins (JDK21.0.2, Gradle8.13, AGP8.13.2, API36 rev2, Build Tools35.0.0). Lint reports 21 direct and six offline warnings; the additional version-availability advisory does not change the pinned build. The original Control Test identity signed the direct APK with verified v2/v3 signatures and alignment. Exact artifact: **Bramble-Ball-0.8.6-Control-Test.apk**, **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**. This exact APK is durably backed up privately.

Independent input review passed37/37 and actual APK review passed66/66. The compiled package/version/permissions, private receiver, Back callback, backup/cleartext flags, bundled HTML and original artwork are verified. Both actual native DEX files exactly equal verified0.8.5; offline remains permissionless without updater assets or installer/network classes. Original0.8.3 policy accepts the exact candidate from13/14/15, ignores16/17, and verifies the full local APK stream with bounded monotonic progress. Fresh focused music regression passes; unchanged broad suites were not repeated. Existing volume/audio/layers/score browser checks all pass on the exact packaged HTML using official Chrome for Testing159.0.8154.59 and disposable profiles. The bounded full-mix audio review is complete with a documented qualification: a dense real-time Gorruk fixture observed one sample at1.0008583 (+0.00745dBFS), and observer callback timing could not establish continuous coverage. A deterministic native OfflineAudioContext comparison of the same240 event points rendered1,234,800 channel samples per variant: prior peak0.9507169, candidate peak0.9883156, with zero full-scale samples in both. Preserve this evidence; it does not prove universal clip-free output or human/device listening. No audible/material regression was demonstrated by these bounded measurements, so the requested gains and existing compressor remain unchanged under D-024. Physical listening/device/save/failure tests remain owner feedback.

An authenticated GitHub draft has the exact verified APK attached, correct v0.8.6 tag intent, battle-music-0.8.6 target and prerelease label. It is **not published** and the live feed remains0.8.5/code15. The public0.8.4/0.8.5 releases, asset IDs/digests and tag commits passed37/37 preservation checks. Next: publish this exact staged APK, independently download/verify its public bytes, generate the feed with the existing publisher and activate main last; then verify actual fixed feed and synchronize final memory. Do not rebuild or replace the already verified candidate without a concrete failed gate.

These fresh results supersede previous missing-toolchain/native-build/browser-pending statements below. Historical reports remain provenance; [BB-017 evidence](.project/evidence/BB-017.md) is the current report.

## Permanent persistence contract
The repository is authoritative project memory. At startup follow START-HERE.md in order; inspect the latest remote head, local branch, dirty worktree and parallel changes. Do not assume prior chat output proves implementation or deployment. Preserve the existing repo and source history. Before each checkpoint, record changed files, tests, failures, evidence, decisions, risks, branch, base revision, artifacts and exact next action in the relevant .project files. Commit and push recoverable changes regularly; verify remote content. At interruption complete a bounded atomic step if safe, preserve dirty work, update HANDOFF.md and blockers, commit/push recoverable files, confirm synchronization; disclose anything not saved. Never force-push, erase user saves, overwrite concurrent work or commit credentials. Keep private artifacts and signing secrets outside this public repository. Do not publish an APK solely for a documentation task. Keep public source version, candidate and published release distinct.

## Current constraints
Owner reports 0.8.5 worked great and requests maximum in-game music volume 250% of its current level. BB-017 is a narrow battle-music change for candidate 0.8.6/code 16; normal battle base gain 0.38→0.95 and enraged boss music stem 0.235→0.5875 (2.5×, +7.96 dB before compression). Keep menu gain 0.31, ducked warning/result base 0.105 and rage 0.065, ambience, SFX, master gain/compressor and the saved 0–100 slider unchanged. At 40%, unducked battle gain equals the previous maximum. Existing runner, controls, all 212 recordings, game mechanics, save format and updater security remain unchanged. Active BB-017 branch battle-music-0.8.6; source implementation and 13 Node checks complete. APK build/signing/publication and browser/physical audio verification pending; 0.8.5/code 15 remains live. Read HANDOFF and evidence/BB-017.md. Preserve codes 14/15, reserved 12, original Control Test signer/package, original artwork/audio clearance and all earlier decisions. Full source archives, masters, signing material and recovery records stay private. Do not claim native release completion from source tests.
Offline gameplay remains network-free, without login, analytics or ads. The approved direct-distribution updater is the narrow exception: native startup only, fixed HTTPS GitHub feed, bounded download, strict version/package/URL/length/hash/certificate checks; allow skip, cancel and offline play. The public 0.7.2 and default 0.8.3 offline manifests are permissionless. The verified 0.8.3 direct APK declares exactly INTERNET, REQUEST_INSTALL_PACKAGES and POST_NOTIFICATIONS; preserve the compiled separation. Play distribution must use Play-managed updates, without direct APK self-updating. Do not relax WebView isolation. 0.8.1+ controls are mandatory ball tracking: FIRE/RT/A/Space shoots at ball, MOVE changes angle, no manual right-stick or arena aiming. Fixed camera, moving rivals, no overlaps, crystal XP, original art, separate persistent music/SFX volume. Update-screen contract: Bramble Ball ork scene and crystal-carrying ork moving along the bottom with measured download progress. Current 0.8.3 reuses original Scrapjaw art under D-014; do not claim the lost 0.8.2 artwork was recovered. Consult DECISIONS for source-specific status.


## Gameplay and compatibility boundaries
- Keep play offline, with bots, local saves and bundled art and fonts. See the narrowly scoped native direct-channel updater exception above.
- Preserve the over-collector perspective, one central spike and the shrinking arena. Only the spike can cost a collector HP. A breach can jam it. Crew XP comes from delivered crystals. Keep that XP, run currency and permanent rewards separate.
- Keep artwork and names original. Retain the bundled font and Gradle wrapper licenses. Keep credentials and private signing files outside the source archive.
- Test migrations with disposable profiles. Preserve the `thornshift.profile.1` local storage key, the `.preGrid` backup for legacy layouts, all three rigs, purchases, mission progress and the active run. Never erase the owner's saved data.
- Bramble Ball is the public name. Preserve original preview ID `com.oxieg3n.thornshift.preview` and signing identity if recovered, origin `https://appassets.androidplatform.net/` and event `thornshiftpause`. Android Studio uses `com.oxieg3n.thornshift` with separate data. The Control Test channel is `com.oxieg3n.brambleball.controltest` (0.8.1 code 11; candidate 0.8.2 code 12), separate save and signer. Never substitute certificates or assume the channels migrate automatically.

## Code map

All JavaScript paths below are relative to `game/`. The order in `assemble.py` determines which globals are available.

| Path | Responsibility | Regression check |
| --- | --- | --- |
| `sim.js` | Seeded `ThornSim` physics, crews, cards, zones, bosses and rival effects | Run the simulation, expansion, Gauntlet and campaign checks |
| `forge.js` | `PitSim` extends `ThornSim` for run fights. It handles legendary recipes, relic effects, Quick Hands and rerolls | Exercise all six recipes and nine relics in `checks/forge.js` |
| `career.js`, `workshop.js` | Permanent profile, rewards, missions, grid validation, rig copies and Field Roster | Compare all rigs and unlocks after a reload |
| `run.js` | Run creation, checkpoint validation, migration, pit choices, rivals, banking and Endless | Exercise every phase and check rewards before and after reload |
| `posters.js` | Act previews, pit stops, relic choices and the Legends book | Inspect all three acts, both recipe pages and the crown choice |
| `market.js` | Sprocket's Scrap Truck, prices, stock, purchase limits and the seeded crate | Reload after a purchase and check the balance, gear and sold items |
| `arena.js`, `paint.js`, `press.js`, `model.js` | Camera, aim projection, cached scenery, collector models and effects | Check every zone, contraction, resize and return home |
| `units.js`, `grindmaw.js`, `conquerors.js` | Crew variants, rivals and boss portraits | Inspect both phases of all three bosses and the legendary forms |
| `menus.js`, `play.js` | Navigation, HUD, input, audio, pause and the frame loop | Test simultaneous touches, lifecycle and unclipped warnings |

Keep simulation independent of rendering, storage and audio. The current 0.8.1+/0.8.3 game calls `sim.step(1/120, {move, fire, active, reload})` (public 0.7.2 uses the older aim input), drains the events queue and routes draft picks through `sim.choose(index)`. Reproduce balance issues with a seed, rig, inputs and card choices. Keep art randomness separate. The sky and floor cache follow `sim.zone` and viewport changes. Keep the floor aligned with the camera while the ring shrinks.

## Run and save contract

- Stage 0 covers Quick Battle and missions. Sprint covers stages 1–3. The main campaign has three acts of three rounds. Grindmaw, Scrap Butcher and Gorruk occupy seat `sim.byId[2]` in zones 3, 6 and 9. Use `bossKey`, `warning`, `power` and `enraged` to draw their cues.
- Preserve the absolute round in `sim.stage`. Endless starts at 10 and cycles through zones 4–9. Keep `zoneOf(stage)` in sync with `sim.zone`. Save the current Endless seed in `endSeed` so retries keep the same setup.
- `profile.gauntlet` holds one active run. `openRun()` copies a 0.4.0 version 1 checkpoint into a version 2 Sprint, retaining the original three seeds, equipment and progress. Starting a quick match, completing a mission or editing a Workshop rig must leave that checkpoint intact.
- `ready` restores the opening of the current round. `pit` resumes shopping and perk selection after repairs. `relic` resumes the pending boss choice. An ordinary pause keeps the live fight in memory. Keep projectiles, field units, loose crystals and input out of saves.
- `sim.crewState()` is a detached snapshot of permanent crew, level, progress, health, deck and perks. Preserve the saved roster through JSON round trips. Apply automatic repairs and each Pit Armor gain once. The next simulation rebuilds bonuses from the copied rig, perks, deck and relics. Temporary waves must stay out of the permanent roster.
- Store bolts, cores, rerolls, shop purchases and relics in the run. Apply a loan mount to a copy of the run kit for one round. A shop transaction saves its cost, effect and sold status together. The recipe table and relic list come from `PitSim.recipes` and `PitSim.relics`. Only a valid legendary pick spends its core.
- `resolveMatch()` and `complete()` bank each finished round once. Preserve Sprint, campaign and Endless records, discoveries and rival history. Knockout and confirmed End Run clear the active checkpoint. Previously banked rewards survive. Claiming the ninth-round crown preserves a detached `profile.throne` for Endless. Starting Endless resets run totals and leaves the crowned crew available.

## Rebuild and verify

Edit source files only. When working in parallel, reserve both generated pages and APK packaging for the integrator. From the project root use Python 3.9 or newer, then compare the two generated pages byte for byte. The five simulation suites use Node without external packages.

```sh
python assemble.py
python -c "from pathlib import Path as P; assert P('Bramble-Ball.html').read_bytes() == P('android/app/src/main/assets/index.html').read_bytes()"
node checks/simtest.js
node checks/expansion.js
node checks/gauntlet.js
node checks/campaign.js
node checks/forge.js
```

The browser checks need Playwright and Chromium. Run these against the newly assembled page. If Playwright uses a separate browser, set `CHROME` to the executable path. For example, run `CHROME=/path/to/chromium node checks/throne.cjs` in a POSIX shell. In PowerShell set `$env:CHROME = 'C:\path\to\chrome.exe'` before the commands.

```sh
node checks/browser.cjs
node checks/ink.cjs
node checks/run.cjs
node checks/throne.cjs
```

With the earlier HTML page available, run `node checks/upgrade.cjs old.html Bramble-Ball.html`. To verify both saved checkpoint types from 0.4.0, also run `node checks/sprint-upgrade.cjs old-0.4.0.html Bramble-Ball.html`. Follow `android/README.md` for the Java WebView build and device checklist. Verify the packaged `assets/index.html` matches the standalone page. Check the APK's version, ID, certificate and permissions. Confirm actual update behavior on a disposable Android profile with two compatible signed builds from the same channel. Use the expanded checks and release gates in .project/TESTING.md and .project/RELEASES.md. Report which checks ran and any untested device behavior.

## Release and integration discipline
Run tests against the actual checked-out baseline, compare generated pages with packaged HTML, record hashes, and verify Android version, package ID, signature, alignment and permission set. Use a disposable device profile for upgrade tests. Only publish when the owner-approved release objective and gates are satisfied. Update the direct-channel feed last, after remote asset verification; keep signing material in owner-controlled secure storage. Use a separate branch for independent work when concurrent agents are active; fast-forward only or review/merge deliberately. Link the active branch from the default branch handoff. Review external skills before installation; do not execute untrusted instructions.


**2026-12-15 BB-017 resume:** exact source and original signing key/certificate recovered and verified. Actual pinned Gradle build fails before startup due to DNS/toolchain absence; browser policy still blocks audio tests. No signed APK or release. Private local build runner retained in Library. Resume in a network-capable Android SDK/Gradle workspace; see current HANDOFF. 0.8.5 remains live.
