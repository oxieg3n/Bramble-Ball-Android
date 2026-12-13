# Bramble Ball 0.7.2 verification

The pause screen now has Music and Sound Effects sliders, each ranging from 0% to 100%. The default menu level stays at 0.31. Regular battles and boss rounds use 0.38 instead of 0.24, an increase of 3.99 dB before the existing limiter. Card picks, boss warnings and result cues still lower the music to 0.105.

## Audio and controls

- The offline Chromium mixer test used the signed APK's game page and real Web Audio buffers. It measured the two output channels separately, checked brief previews, silenced each channel independently, and verified master mute, unmute and the resumed music position.
- Tests covered a captured touch drag, tapping the endpoints, a simulated Android controller, keyboard input, an interrupted drag and reload. Preferences survived, the live match remained paused and the active Sprint checkpoint stayed unchanged. A preview requires the selected recording to have decoded.
- The audio playback and startup tests exercised all 22 recordings, including mission and campaign boss warnings, drafts, backgrounding and recovery. I inspected the pause layout on a phone-sized viewport, a narrow tablet and a widescreen layout with master mute and controller focus.

## Regression and packaging

All 95 groups in ten Node suites passed. The browser, ink, opening, reload, rail, controller, Workshop, run and throne checks passed. The upgrade suites preserved a 0.7.1 profile and active checkpoint, 0.4.0 Sprint saves and 0.5.0 pit, ready and relic saves in disposable browser profiles.

The Android preview has version code 9 and the same app ID, signing certificate, icon, local origin and backup policy as 0.7.1. The build passed v2 and v3 signature verification, ZIP alignment and manifest checks. The manifest declares zero permissions. Both assembled pages match the APK asset byte for byte. The ZIP contains one signed APK.

The command-line build reports an existing deprecation warning in the Java host. Physical Android installation, save retention on a phone, speaker and headphone balance, hardware controller input and the Windows Gradle build still need device testing. See [the Android checklist](android/README.md).

## SHA-256

    64ae028287eae71c001e2287d26ba2b50f8c7a215ad4c8dcfea50d3c1d23dc1a  Bramble-Ball-0.7.2.apk
    2d6deb53dcdc8e2767990634acc6412c61e168a5772f4682b856724fd913d5d2  Bramble-Ball-0.7.2-APK.zip

# Bramble Ball 0.7.1 verification

This preview reduces the work at the start of a match. Nine bundled backdrops and three crew sheets replace most first-frame drawing. The menu can prepare the first pit while idle. The countdown checks input every frame but only redraws when its word, view or controls change. Touch devices render at up to roughly 1.25 million canvas pixels. On dense screens, fine outlines can look slightly softer. The extra artwork increases the signed APK from 5.8 MB to 9.6 MB. Gameplay still runs at 120 fixed steps per simulated second.

## Opening performance

The test used the pages extracted from both signed APKs in offline Chromium, emulating an 850 × 393 touch viewport at 2.75× pixel density. Each trial opened a fresh browser context, enabled audio, waited half a second on the menu, tapped Quick Battle with seed 100 and held Track. The first countdown sample measures synchronous work inside one animation callback. The opening combat samples measure intervals between callback starts during the first 1.5 seconds of simulated play. Browser timings exclude some GPU work and do not establish on-device frame rates or touch latency.

In five paired trials with the included `checks/frame-times.cjs` benchmark, test order alternated on successive trials. Figures below are medians across the five trials for each version. Lower values mean less time spent or shorter intervals.

| Measurement | 0.7.0 | 0.7.1 |
| --- | ---: | ---: |
| First countdown callback | 484.2 ms | 35.0 ms |
| Opening combat, median interval | 41.6 ms | 24.3 ms |
| Opening combat, 95th percentile interval | 64.4 ms | 41.3 ms |
| Combat from 1.5 to 4.25 seconds, median interval | 43.0 ms | 25.5 ms |

The first callback took 388.3–617.0 ms on 0.7.0 and 21.1–58.1 ms on 0.7.1. Some long intervals remained. In one trial the opening 95th percentile increased from 49.6 to 82.1 ms. A separate three-pair profiling pass with individual draw and audio functions instrumented measured 404.4 and 20.8 ms for the median first callback.

## Regression checks

- All 95 groups in ten Node suites passed, including all 12 knockout orders and 2,266,081 crew separation checks. The tests exercised all three campaign bosses, movement, weapons, reloads, cards, relics and rewards.
- Offline Chromium passed the opening, browser, ink, rail, controller, reload, Workshop, run, throne, audio and sound startup checks. The opening check covered the three countdown words, held movement and fire, resizing, nine arenas, Endless and 164 sprite entries. The campaign replay completed all nine stages and relaunched Endless.
- All 22 recordings played offline. The audio tests compared the converted bytes, exercised the older WebView fallback, checked cancellation of obsolete music requests and verified music and warning behavior on pause.
- Disposable profiles preserved all three rigs, purchases, mission progress and balances across 0.7.0 to 0.7.1. The save fixture uses seed 359 for moving rivals because the previous test input lost the duel with seed 100 before earning the purchase. Save assertions are unchanged. The Workshop checks covered 0.6.0 and 0.7.0 checkpoints. Separate tests passed for the 0.4.0 Sprint migration and 0.5.0 pit, ready and relic checkpoints.

## Android package

The signed preview uses version code 8 and the existing app ID `com.oxieg3n.thornshift.preview`. Its certificate matches 0.7.0. Verification covered v2 and v3 signatures, ZIP alignment, the launcher icon, DEX, local origin, backup flag and zero manifest permissions. The APK page matches both assembled pages and a clean build from the Git index byte for byte. The delivery ZIP contains one signed APK.

See [test commands](START-HERE.md) and the [device checklist](android/README.md). The preview was built with Android command-line tools. The Java host still produces a deprecation warning. Physical Android installation over 0.7.0, save retention on-device, WebView audio, memory, phone frame pacing, hardware controllers and Windows Gradle builds remain untested.

## SHA-256

    1a84e902e024d0ba693b4b1f455e7aa6e307d348d30426af82fcc9cd936b055e  Bramble-Ball-0.7.1.apk
    48b2f5b89ffcacaa348c804839237d96bc9718658891d65d9142d98a9161be40  Bramble-Ball-0.7.1-APK.zip

# Bramble Ball 0.7.0 verification

The Android preview uses version code 7 and `com.oxieg3n.thornshift.preview`. The signing certificate matches 0.6.0. The build passed v2 and v3 signature verification, ZIP alignment, DEX, launcher resource, local origin and manifest checks. The manifest requests zero permissions. The HTML extracted from the signed APK matches both assembled pages byte for byte. The delivery ZIP contains one signed APK.

## Results for 0.7.0

- All 95 groups in ten Node suites passed. The clearance suite checked 62,472 frames across every two-knockout order in both directions, including the wrap between seats 3 and 0. The minimum modeled clearance between deck corners was 0.619 arena units. Over 2.26 million crew pairs were checked during normal play, contractions, boss fights, Endless and a forced pileup.
- All three champions and both mission bosses moved and braced for their attack warnings. The tests covered movement limits, shield columns, scoring zones, lane attachment, rotating Cleave, frozen drafts and motion after the player is knocked out. A point-blank regression covered five launcher types, three front slots and three distances.
- Offline Chromium tested the two-pointer controls, keyboard, cancel on pause, projected stick aim, menus and disconnect. The camera checks tracked fixed world points through the entire player arc at 1040 × 720, 850 × 393 and 1280 × 720. Both gamepad inputs were simulated, using browser gamepads and the numeric WebView event.
- The Workshop checks covered eight modules, Quick Reload, power, unlocks, one-time purchases, three saved rigs and an existing 0.6.0 checkpoint. The simulation covered individual weapon behavior, poison cleanup, ammo delivery, interception, respawn, magazine upgrades and reload timing.
- The browser runs cleared all eight missions and Sprint. A replay from the packaged HTML cleared all nine Gauntlet rounds with three Legends and one HP remaining, then verified the crown, Endless start and relaunch. Moving crews and opponents alter seeded outcomes. The replay seeds were updated while retaining the victory and progression checks.
- All 22 P1 recordings played offline in Chromium. Tests exercised both audio warning interruptions, a pause and a crew draft. The 216 crew variants and phone and tablet layouts passed the artwork checks.
- Disposable browser profiles from 0.1.0 through 0.6.0 retained the tested purchases, rigs, ranks, balances and missions. The 0.4.0 Sprint migration, 0.5.0 pit, ready and relic checkpoints and 0.6.0 Workshop run were tested separately.

See [the test commands](START-HERE.md) and [device checklist](android/README.md). Actual Android installation over 0.6.0, save retention on a device, hardware controller mappings and latency, WebView audio, sleep, memory and frame times still need device testing. The command-line Android build reported an existing deprecated API in the Java host. Android Studio and Windows Gradle builds were not run.

## Release SHA-256 digests

    c231f9fe95aa43f674d80e5b2f12177f667c3d6fc2efec1b2dc4273baa633e4d  Bramble-Ball-0.7.0.apk
    7fabbe0dcd58b635503bff4f1d18f448fbfd2e8478483ee0f880f2bb2df5b1ad  Bramble-Ball-0.7.0-APK.zip
    d8220778e37aa0c2bcccb05cdf2eee9de2cb6e3737ecc942adc8e5b2693abbb1  Bramble-Ball.html

# Bramble Ball 0.6.0 verification

The preview uses Android version code 6, the existing app ID `com.oxieg3n.thornshift.preview` and the same certificate as 0.5.0. It has zero requested permissions. The ZIP contains one signed APK. The standalone HTML, Android source asset and HTML extracted from the signed package are identical.

## Results for this release

- Verified the source pack against all 22 supplied SHA-256 hashes. The offline playback test observed all 19 one-shots and all three stereo loops in native Chromium Web Audio. The analyser detected a nonzero output signal. Tests covered persistent mute, music transitions, warning recovery after a pause or a draft, and no HTTP requests.
- All 72 groups across seven simulation suites passed. A single stock load lasted 3.4 seconds. Automatic fire resumed on reload tick 180. The tests also covered shared ammunition, Scatter, manual top-ups, Haste-independent refill timing, jamming, independent Sentries, active powers, drafts and round resets.
- Offline Chromium exercised real touch and keyboard inputs, simultaneous Track and Reload, all eight missions, the Workshop, portrait controls, four layouts and 216 crew variants. The stock Sprint replay used Burst against incoming returns at Grindmaw. The packaged campaign replay forged three Legends, completed all nine rounds and launched Endless.
- New firing cadence changed two old simulation replays and both run-through tests. The simulation runs use new seeds. The browser Sprint keeps its seeds and uses Burst for Grindmaw. The campaign browser replay uses a new round-four seed and defensive Burst from round five. Outcomes, earnings and health were simulated during play.
- Disposable profiles from versions 0.1.0 to 0.5.0 preserved the tested rigs, gear, missions, rank and scrap. The 0.4.0 pit and ready states carried into Sprint. A separate 0.5.0 upgrade replay kept the full saved profile including a purchased core, the mute setting, the crew and pending pit, ready or relic state.
- The command-line Android build verified the v2 and v3 signatures, signing identity, launcher resources, DEX, ABI-independent WebView host, ZIP alignment, asset, save origin and manifest. The compiler reported an existing deprecated API in the Java host.

The [player guide](START-HERE.md) lists commands. The Android build needs a phone or emulator test for actual in-place installation, on-device audio latency and loop transitions, Android app switching, memory, performance and WebView save retention. The Android Studio and Windows Gradle build paths were not run.

## Release SHA-256 digests

    0b275b0ebedc12de1124ebe3715d6dfc8d1860d3caa992c841b5f1ad4b5b6971  Bramble-Ball-0.6.0.apk
    e171e78a684686c9269e9c29ee36bfda5c905b4ab66b3b75a1fc154329baf72b  Bramble-Ball-0.6.0-APK.zip
    5ad7a4ce449d27881bddfb18fc09920c7c65c0460170a15f666c52762685ddc1  Bramble-Ball.html

# Archived verification for Bramble Ball 0.5.0

The signed Android preview retains the existing com.oxieg3n.thornshift.preview application ID and save location. Version code 5. The Android Studio project uses a separate application ID. See android/README.md for the build steps.

## What passed

- The signed preview uses Android version code 5. The app ID, v2 and v3 signatures, certificate, ZIP alignment, DEX, adaptive icon and local WebView origin passed the preview packaging checks against version code 4. The packaged manifest requests zero permissions and disables Android backup. The APK ZIP contains a single APK, which matches the signed file byte for byte.
- The page extracted from the 0.5.0 APK, the Android asset and the standalone page are identical. The source archive omits private keys. I extracted it into a separate directory and rebuilt the standalone and Android pages to verify the files match.
- All 60 simulation test groups passed. These cover fixed-step mechanics, mission and arena bots, the original Gauntlet, the nine rounds of the campaign, the first Endless rematch, six legendary forms and nine relics. Individual abilities are tested with small controlled scenarios. Full seeded replays use ordinary game inputs. These runs do not establish a general win rate.
- Offline Chromium verified the controls, local saves, drag and drop, multi-touch, all eight missions and Sprint. A separate test loaded the game extracted from the signed APK, used touch menus, held Track and picked cards with the battle clock accelerated. A starter rig completed all nine rounds, saw all six campaign boss abilities, forged three legendary types, banked the three boss rewards and reopened each boss loot choice. It claimed the crown and took the winning crew into Endless. A disposable copy of an earned pit save covered the remaining shop items.
- Disposable browser profiles from 0.1.0, 0.2.0, 0.3.0 and 0.4.0 were upgraded by replacing the old extracted APK page at the same path. Each earned a mission win and purchased a Hammer. All three-rig saves included edited rigs and different branches. For 0.4.0, two additional tests restored actual Gauntlet checkpoints at a pit and a round start as Sprints, keeping the crew, inventory, health, seed and perk.
- Preview images and video show scripted browser gameplay. The video uses cuts to highlight individual encounters and uses the built-in sound effects. The final packaging pass adjusts pit labels for small screens, singular labels and the count of inherited legendary crew in Endless.

## Remaining Android checks

A hardware phone and Android emulator were unavailable. Physical update behavior, phone performance, app switching, Android audio and WebView storage retention need device checks. The preview was built with Android command-line tools. The Windows PowerShell and Gradle pipelines have not been exercised here. Android compilation emitted a deprecation notice for the compatibility code. Preview signing credentials are excluded.

## SHA-256 digests

    0b4be22b7be1af8ac9eed2a843c84b83f5adde67d032b3ee023e728787fb1a00  Bramble-Ball-0.5.0.apk
    4ade713ad17f97dfe8af21ea11f02cea81962967f3538585a555fb00ae9c78c4  Bramble-Ball-0.5.0-APK.zip
    9ade171ce70c12d30286f90a2be2c50ea688cc3a9a819a03c2de7d87b2fe475b  Bramble-Ball-0.5.0.html

## Core simulation

```text
PASS Stable physics with 30 and 120 Hz frame schedules
PASS Mounted shields cover only their own third and recharge
PASS Loose ammo cannot score. Core can bank off neutral rail
PASS Core contact, Ward interception and long-rally overload
PASS Launcher offsets, ammunition, passives and active cooldowns
PASS Shared lanes, reinforced wave, no collector damage on breach
PASS Rostered units push a lane without direction from the player
PASS 4 to 3 to 2 animated contractions, new routes and one winner
PASS Human knockout freezes the crew while bots finish both contractions
PASS Only banking earns XP. A courier must physically return before upgrading
PASS A killed runner spills cargo and own crystals. Rivals can take the stack
PASS A loose crystal can be contested. It is collected exactly once
PASS Unbanked cargo survives contractions. Eliminated carriers drop it
PASS Draft freezes play. Each recipe works in either order and survives respawn
PASS Each boss announces and performs its own special
arena leading win 69s 4 drafts 27 peak units first draft 5.4s 56 banked
duel leading win 17s 1 drafts 12 peak units first draft 12.8s 12 banked
boss leading win 21s 1 drafts 13 peak units first draft 5.5s 16 banked
boss2 leading win 33s 2 drafts 17 peak units first draft 4.6s 30 banked
arena idle loss 136s 5 drafts 26 peak units first draft 7.2s 85 banked
PASS Seeded full matches in all modes reach terminal states
```

## Workshop and army

```text
PASS Grid copy, five columns, three rows, launch sites and AI legacy rigs
PASS Shield cells protect their own fifth with independent recharge
PASS Plates, coolers, mills and passive multipliers stack only at deposit
PASS Orthogonal relays speed shots, including stacked bonuses, without row wrap
PASS Beacon and nest units are permanent and accept specialization upgrades
PASS Coils boost returning carriers only near home
PASS A prism targets only nearby enemy orcs and never pushes the ball
PASS Six branches, twelve exclusive paths, capstones and retained respawn state
PASS Brute frenzy or cleave, with melee healing after War Chief
PASS Mechs resist damage or double-fire. Walker bolts deal splash
PASS Smith guard or sentry, plus group repairs from Forge Rig
PASS Faster cargo or physical theft, extra piles collected by Vault Hauler
PASS Beast trample or long jam. Stampede damages units but leaves the gate intact
PASS Captain movement and offensive or defensive aura, plus Marshal reinforcement
PASS An early recruit can specialize before the first orc takes its capstone
Brute Frenzy win 100s 6 cards 5.6s first 139 crystals
Brute Cleave win 98s 6 cards 5.6s first 140 crystals
Mech Carapace win 92s 6 cards 4.9s first 118 crystals
Mech Double tap win 99s 7 cards 4.9s first 163 crystals
Smith Rampart win 65s 5 cards 6.9s first 84 crystals
Smith Sentry win 65s 5 cards 6.9s first 106 crystals
Runner Fleetfoot win 123s 8 cards 8.1s first 206 crystals
Runner Cutpurse win 108s 7 cards 8.1s first 171 crystals
Rider Gate crash win 105s 6 cards 6.8s first 136 crystals
Rider Trample win 94s 6 cards 6.8s first 115 crystals
Captain War drums loss 163s 10 cards 7.4s first 291 crystals
Captain Honor guard win 135s 9 cards 7.4s first 249 crystals
PASS All twelve paths finish real arena matches and reconcile their XP
```

## Gauntlet simulation

```text
PASS Quick matches ignore stage perks. Stage one retains normal arena physics
PASS Stage two collects three fresh elite crews and leaves the human rig alone
PASS Crew snapshots detach completely and transport only permanent units
PASS Plates, mills and escorts are cumulative with no duplicate grants or healing
PASS Grindmaw alternates two fully telegraphed powers, doubles raids and strengthens Redline
Stage 1 seed 1 time 127.1 HP 5 level 9 banked 216 permanent orcs 6
Stage 2 seed 3 time 136.2 HP 5 level 14 banked 256 permanent orcs 8
Stage 3 seed 1 time 127.2 HP 1 level 19 banked 234 permanent orcs 9
PASS Rig 1 clears all three stages without a heal, perk, or injected reward
```

## Nine rounds and Endless

```text
PASS Exact stage, looping zone, every third boss, bounded enemy scaling
PASS One returning rival. Shell toughens, Scout gathers, Shock reloads
PASS Poison attacks orcs. Stolen crystals stay on the ground until collected
PASS Rustbone armor, Thunder chain bolts, Black Forge inherited evolutions
PASS Very large swarm stacks still allow reaction time and respawn delays
PASS Butcher curves the spike and fans bolts. Burst cancels the hook
PASS Gorruk pulls the spike. One charge per lane becomes two at half HP
Stage 1 seed 1 seconds 127.1 HP 5 crew level 9
Stage 2 seed 3 seconds 136.2 HP 7 crew level 14
Stage 3 seed 1 seconds 127.2 HP 4 crew level 19
Stage 4 seed 4 seconds 129.9 HP 6 crew level 24
Stage 5 seed 5 seconds 124.3 HP 7 crew level 29
Stage 6 seed 6 seconds 109.9 HP 8 crew level 36
Stage 7 seed 7 seconds 106.0 HP 9 crew level 50
Stage 8 seed 8 seconds 151.4 HP 7 crew level 71
Stage 9 seed 9 seconds 113.0 HP 8 crew level 89
Stage 10 seed 10 seconds 137.7 HP 8 crew level 102
PASS Seeded starter rig clears nine zones and the first endless rematch
```

## Legends and relics

```text
PASS Ironjaw Colossus recipe, carry and ability
PASS Walking Artillery Fortress recipe, carry and ability
PASS Fortress Crusher recipe, carry and ability
PASS Storm Titan recipe, carry and ability
PASS Goblin Loot Convoy recipe, carry and ability
PASS Armored Battle Mammoth recipe, carry and ability
PASS Rerolls are seeded, distinct, limited and leave progression unchanged
PASS Quick Hands survives a pit stop and only accelerates friendly action timers
PASS Iron Jaw blocks a physical goal, recharges and yields to overload
PASS Furnace Heart blasts nearby enemies only on the tenth kill
PASS Raider’s Horn and Storm Crown add temporary reinforcements each wave
PASS Sawhide protects friendly carriers only. Loot Magnet multiplies delivered XP once
PASS Scrap Cleaver boosts every split launcher shot and preserves ball impulse
PASS War Drum, Loot Magnet and Iron Oath rebuild once across repeated loads and respawns
```

## Controls and missions

```text
PASS legacy profile conversion, local backup, inventory and persistence
PASS rearrange, preview, validate, undo, choose branches and persist three independent rigs
PASS real browser touch events, simultaneous track, lane, active, manual aim, pause and resume
PASS real card draft, keyboard lane isolation, last collector and offline career save
PASS portrait input transform and mission deployment
Mission, seed, delivered [[0,100,81],[1,100,188],[2,100,188],[3,100,188],[4,100,81],[5,100,188],[6,100,95],[7,100,63]]
PASS all missions, unlocks, single purchase, no page errors or HTTP requests
```

## Sprint replay

```text
PASS round clear, single payout, repairs, pit reload, independent Workshop rigs and Quick Battle, complete crew carryover
PASS saved round restart, paid stages, two armor perks, both boss powers and rage, single champion bonus and final persistence
PASS forfeit confirmation, defeat clears checkpoint, fresh quick match after run
PASS offline run with no external requests or script errors
```

## Nine-round browser replay

```text
Round 1 outcome, seconds, HP, level, legends, scrap ["win",95,5,8,0,143]
PASS one-time shop purchase, checkpoint reload, saved core and run currency
Round 2 outcome, seconds, HP, level, legends, scrap ["win",145,5,14,1,347]
Round 3 outcome, seconds, HP, level, legends, scrap ["win",101,7,18,1,639]
Round 4 outcome, seconds, HP, level, legends, scrap ["win",181,2,24,2,923]
PASS repairs, Quick Hands, extra Wisp, temporary Hammer, reroll token and crate on a separate copy of the earned checkpoint
Round 5 outcome, seconds, HP, level, legends, scrap ["win",124,1,28,2,1113]
Round 6 outcome, seconds, HP, level, legends, scrap ["win",90,2,31,2,1379]
Round 7 outcome, seconds, HP, level, legends, scrap ["win",119,2,41,3,1627]
Round 8 outcome, seconds, HP, level, legends, scrap ["win",149,3,54,3,2024]
Round 9 outcome, seconds, HP, level, legends, scrap ["win",89,4,63,3,2427]
PASS all nine rounds, rival Moglash, legendary draft, six boss powers, rage, three saved relic screens, one crown and three payouts
PASS crowned roster, Endless launch and relaunch, permanent rival memory, blank new run and no network or script errors
```

## Art and layouts

```text
PASS title, cover art, 216 distinct crew variants with intact edges and working cache
PASS four phone and tablet layouts, both bosses, control bounds and offline artwork
```

## 0.1.0 three mounts

```text
PASS prior1.html Thornshift • Scrap League duel, Hammer purchase, Bramble Ball migration and rig switches with reload
Preserved 165 XP, 71 scrap, 1 win, mission 0 and 7 original unlocks
```

## 0.2.0 rigs

```text
PASS prior2.html Thornshift • Scrap League duel, Hammer purchase, Bramble Ball migration and rig switches with reload
Preserved 163 XP, 60 scrap, 1 win, mission 0 and 10 original unlocks
```

## 0.3.0 rigs

```text
PASS prior3.html Bramble Ball • Scrapjaw Pit duel, Hammer purchase, Bramble Ball migration and rig switches with reload
Preserved 163 XP, 60 scrap, 1 win, mission 0 and 10 original unlocks
```

## 0.4.0 rigs

```text
PASS prior4.html Bramble Ball • Scrapjaw Pit duel, Hammer purchase, Bramble Ball migration and rig switches with reload
Preserved 163 XP, 60 scrap, 1 win, mission 0 and 10 original unlocks
```

## 0.4.0 Gauntlet recovery

```text
PASS original 0.4.0 Pit Stop restores the same Sprint crew, Mill, rig, seed, profile balances and 40 bolts
PASS original 0.4.0 round start restores the same Sprint crew, Mill, rig, seed, profile balances and 40 bolts
```
