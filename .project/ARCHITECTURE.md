# Architecture

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Current on this branch.** Use the [Play build guide](../PLAY.md) and [BB-018 verification](../.project/evidence/BB-018.md). The signed bundle was built and tested locally. Owner upload to internal testing is pending. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


Committed baseline 0.7.2: no engine/framework migration; vanilla JavaScript deterministic simulation plus Canvas rendering and Web Audio, single self-contained HTML asset in native Java Android WebView. Source order is explicit in assemble.py; Python embeds fonts, Ogg Opus recordings, cached WebP art and JS with no runtime web connection. Generated Bramble-Ball.html and android/app/src/main/assets/index.html are ignored and must be identical. 0.8.1 recovered uses same architecture with 212 Oggs and forced ball targeting.

| Path | Responsibility |
|---|---|
| game/sim.js | Seeded ThornSim fixed 1/120s ticks, central spike, collisions, AI movement, waves, boss state, draft |
| game/arsenal.js, forge.js | Weapons, elemental effects, PitSim recipes/relics |
| game/rail.js, arena.js, model.js, paint.js, press.js | Movement constraints, fixed projection, cached rendering and visual feedback |
| game/units.js, grindmaw.js, conquerors.js | Crew/boss art and variants |
| game/career.js, workshop.js, market.js, run.js | Profile, rigs, inventory, shop, checkpoints, run phases and rewards |
| game/menus.js, posters.js, play.js, controller.js | UI, frame loop, touch/key/gamepad, pause and view state |
| game/audio.js, audio_import.py, game/sounds/ | Offline mixer, cue routing, Opus conversion; gain/mute/priority |
| tools/bake-art.cjs, game/art/cache/ | Pre-render crew/sky assets |
| android/app/src/main/java/com/oxieg3n/thornshift/MainActivity.java | Java native host; WebView, stable local origin, lifecycle, one-way numeric bramblepad events |
| android/app/build.gradle, android/app/src/main/AndroidManifest.xml | Package/version/SDK; public baseline manifest has no permissions |
| checks/ | Node fixed-step regressions, Chromium UI/audio/profile upgrades |

Save boundary: profile key thornshift.profile.1; profile.gauntlet holds one detached active checkpoint (ready/pit/relic). Save crew, rig, seed and choices; do not serialize projectiles, live input, or loose crystals. Run reward bank once; crown stores detached profile.throne. Preserve legacy layouts and Sprint migration. Different Android IDs have separate data. See AGENTS for full contract.

## 0.8.2 candidate (prior record, not recovered source)
Native startup coordinator -> fixed HTTPS GitHub channel feed -> strict metadata/policy check -> bounded APK download with byte progress -> length/SHA-256/package/version/signing certificate validation -> PackageInstaller session (permission/confirmation as required) -> result/replacement receiver -> reopen or notification fallback. Skip/cancel/offline opens existing game. Update art is native overlay with running crystal-carrying ork, not WebView network. Prior handoff reports native policy/HTTP/installer tests and release preparation scripts; exact path names require BB-001. Do not fabricate source layout. Feed intended at updates/control-test/latest.json. Asset publication precedes feed activation.

Distribution: owner-designated website https://games.oxieg3n.com/BrambleBall, public GitHub repo, eventual separate Play distribution. Website implementation/deployment not in verified source baseline. No active GitHub releases or Actions runs at audit start.

## 0.8.3 reconstruction
Public overlay on `reconstruct-updater-0.8.3/reconstruction/0.8.3`: apply.py integrates exact 0.8.1 archive with UpdatePolicy.java (strict feed/URL/hash/length), StartupGate.java (native UI, HTTPS, installed/archive signer and package checks, installer, lifecycle), UpdateReceiver.java (private callback and notification fallback); default offline stub and separate direct manifest/source set. MainActivity retains WebView isolation, stable origin, controls/lifecycle, adds native startup and Back. Existing art reused; runner measures bytes. prepare_feed.py verifies signed APK/public bytes before feed. Game bytes unchanged. Both Android release configurations compiled/linted in BB-013; signed APK and compiled manifest/DEX isolation verified. Device validation remains BB-014. Explicit native Back flag and the API26-32 fallback annotation are documented in D-015.

## 0.8.4 native confirmation
New public overlay `reconstruction/0.8.4/` pins exact BB-013 private source ZIP. Only version metadata and direct StartupGate change: show installed PackageInfo version and keep one-time acknowledgement in native SharedPreferences `bb-update-ui/last_shown_code`. No newer update or unavailable feed can show the confirmation; Play/Back then uses existing game launch. Early skip does not consume unseen confirmation. No game storage/format/network/installer-policy change; offline source separation preserved.

## 0.8.5 original Runner
Public overlay `reconstruction/0.8.5/` pins the verified full 0.8.4 source. Direct-only `update-runner.webp` is an unchanged copy of original crew0.webp. Native Runner decodes/crops the original mint 144px tile once and releases the full atlas; small boot lifts/bob/lean affect pose, while clamped measured percentage alone positions the character. Endpoint margins and font-metric text fit the 76dp row. Existing first-launch notice keeps a static Ready character with no percent/track. Pause/resume/failure/destroy calls control only gait. Security policy, receiver, host, manifests, game and saves remain unchanged; offline packaging excludes all direct assets/implementation.


## BB-017 / released 0.8.6 mixer

Owner reports 0.8.5 worked great and requests maximum in-game music volume 250% of its current level. BB-017 is the released battle-music change in 0.8.6/code 16; normal battle base gain 0.38→0.95 and enraged boss music stem 0.235→0.5875 (2.5×, +7.96 dB before compression). Keep menu gain 0.31, ducked warning/result base 0.105 and rage 0.065, ambience, SFX, master gain/compressor and the saved 0–100 slider unchanged. At 40%, unducked battle gain equals the previous maximum. Existing runner, controls, all 212 recordings, game mechanics, save format and updater security remain unchanged. Only game/audio.js and game/score.js change at runtime; no new dependency, audio decode strategy, native update behavior or save schema change. Existing compression graph and music/effects buses remain. Both native variants, the signed APK, publication and live update feed are now verified. See current HANDOFF and evidence/BB-017.md for the completed release and remaining physical-device feedback.
