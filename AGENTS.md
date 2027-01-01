# Bramble Ball engineering guide | OPPS v1.0

## BB-019 | Google Play privacy update 0.8.8 (18) | 2027-01-01

**Source only.** Home now includes PRIVACY beside SAVES. Build, sign and verify code 18 using [PLAY.md](PLAY.md) before uploading it to the existing Bramble Ball entry for worldwide production review. BB-018 evidence applies only to code 17. Preserve the original installation and the code 16 feed.

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Previous candidate.** Use the [Play build guide](PLAY.md) and [BB-018 verification](.project/evidence/BB-018.md). The signed bundle was built and tested locally. Superseded for production by BB-019 because code 17 lacks an in-app privacy policy. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


## Current — BB-017 complete: 0.8.6/code 16 published and updater live

**Install/update now:** fully close and reopen the installed Control Test game while online, accept Android installation confirmation, and reopen if needed. The Ready screen identifies **Bramble Ball 0.8.6**. Keep the existing installation and app data. [APK](https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/v0.8.6/Bramble-Ball-0.8.6-Control-Test.apk) · [Release](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.6).

Published **2026-12-15T13:48:14Z**, release **483290986**, asset **885308352**, immutable-by-project-policy tag commit **`0d8af5a597cf52631dc7d683fcf8ed7d7eded25c`**. Exact APK: **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**; package `com.oxieg3n.brambleball.controltest`, original certificate `7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935`, verified v2/v3 and alignment, min26/target36, release mode. Existing 0.8.4/0.8.5 assets and tags are preserved; future changed APKs require code 17+. GitHub's immutable-release flag is false; preservation is project policy.

The existing publisher independently verified the actual public APK before activating the fixed main feed in **`c2693b3d2151a3228704bde5451afa6518a93b75`**. Exact feed **342 bytes**, SHA-256 **`e1037e5c9f7d605e87d798841627ba9cdc540e34d51879fb285ff678ca8c1593`**. The first actual fixed-URL request returned 0.8.6 / code 16 and passed 18/18 checks with the original updater headers/policy: accepted from 13/14/15, ignored from 16/17, complete public APK stream verified with bounded monotonic progress. Public APK 28/28, release/tag identities 11/11 and prior-release preservation 30/30 also passed.

Both pinned native release/lint builds passed (zero errors; 21 direct/six offline warnings, including the newer-Gradle advisory). Independent inputs 37/37 and actual APK 66/66 passed. Both actual DEX files exactly equal verified 0.8.5, preserving the native host, installer/security and original Runner. All 212 recordings/art/game/save/control bytes are preserved apart from the two approved battle/rage gain edits. Exact packaged HTML is 49,145,198 bytes, SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1`. Implementation commit remains `4822aaa72d7950ee29c16325912a8779cf825ad8`; no new production code change was needed in this session. Public main game source remains 0.7.2; rebuild current 0.8.6 only from the retained integrated archive or its pinned reconstruction overlay.

The four affected browser suites (volume/audio/layers/score) passed. Bounded audio review remains **qualified**: a dense real-time Gorruk fixture observed one captured sample at 1.0008583 (+0.00745dBFS), with observer timing limits. A deterministic native render of the same 240 event points produced 1,234,800 channel samples per variant: prior peak 0.9507169, new peak 0.9883156, zero full-scale samples in both. No demonstrated audible/material regression justified changing D-024's gains/compressor. This is not a universal zero-clipping or human/device-listening claim. Exact results and initial tool/observer failures are retained.

The signed APK and original full 0.8.6 source archive are durably retained privately. Source archive SHA-256 `54f08144bc892a385cecd8bf60d039179c8a9dd037f93f0c9fb44884bcff8f5a`, 38,308,575 bytes. Signing recovery stays private; no key or password enters public Git or source backups. A refreshed complete source backup, `Bramble-Ball-0.8.6-BB-017-Verified-Source.zip`, is also durably retained privately: 38,409,788 bytes, 384 entries, SHA-256 `c2115b6d50be2dd56a64f662298ee491eec58d794db852cd77127ef4bdbdb262`. ZIP integrity and original product/source preservation passed; signing material and generated APK/HTML are excluded. See `BB-017-backup.json` in the evidence directory for the public retention receipt. Current Git handoff records add that receipt after the archive snapshot.

**Next checkpoint:** owner feedback on 0.8.6 installation and music balance. Physical listening, explicit save-retention comparison, detailed installer/failure cases, hardware/controller/performance, website and Play remain separate open tasks. Do not rebuild, republish or replace this completed 0.8.6 APK. Read the current report and continue preserving OPPS memory; historical pending/blocker paragraphs below describe earlier states and are superseded by this checkpoint.

## Permanent persistence contract
The repository is authoritative project memory. At startup follow START-HERE.md in order; inspect the latest remote head, local branch, dirty worktree and parallel changes. Do not assume prior chat output proves implementation or deployment. Preserve the existing repo and source history. Before each checkpoint, record changed files, tests, failures, evidence, decisions, risks, branch, base revision, artifacts and exact next action in the relevant .project files. Commit and push recoverable changes regularly; verify remote content. At interruption complete a bounded atomic step if safe, preserve dirty work, update HANDOFF.md and blockers, commit/push recoverable files, confirm synchronization; disclose anything not saved. Never force-push, erase user saves, overwrite concurrent work or commit credentials. Keep private artifacts and signing secrets outside this public repository. Do not publish an APK solely for a documentation task. Keep public source version, candidate and published release distinct.

## Current constraints
Owner reports 0.8.5 worked great and requests maximum in-game music volume 250% of its current level. BB-017 is the released battle-music change in 0.8.6/code 16; normal battle base gain 0.38→0.95 and enraged boss music stem 0.235→0.5875 (2.5×, +7.96 dB before compression). Keep menu gain 0.31, ducked warning/result base 0.105 and rage 0.065, ambience, SFX, master gain/compressor and the saved 0–100 slider unchanged. At 40%, unducked battle gain equals the previous maximum. Existing runner, controls, all 212 recordings, game mechanics, save format and updater security remain unchanged. Active BB-017 branch battle-music-0.8.6; source implementation and 13 Node checks complete. APK build/signing/publication and affected browser checks are now verified; 0.8.6 / code 16 is live. Physical-device listening and detailed device/save tests remain feedback. Read HANDOFF and evidence/BB-017.md. Preserve codes 14/15, reserved 12, original Control Test signer/package, original artwork/audio clearance and all earlier decisions. Full source archives, masters, signing material and recovery records stay private. Do not claim native release completion from source tests.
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


**Historical early resume on 2026-12-15 — superseded by the completed publication checkpoint above:** exact source and original signing key/certificate recovered and verified. Actual pinned Gradle build fails before startup due to DNS/toolchain absence; browser policy still blocks audio tests. No signed APK or release. Private local build runner retained in Library. Resume in a network-capable Android SDK/Gradle workspace; see current HANDOFF. 0.8.5 remains live.
