# Current state | 2026-12-14

## Current BB-017 checkpoint — signed 0.8.6 verified; publication pending

Both fresh 0.8.6/code16 Android release builds and lint passed with zero errors using the original pins (JDK21.0.2, Gradle8.13, AGP8.13.2, API36 rev2, Build Tools35.0.0). Lint reports 21 direct and six offline warnings; the additional version-availability advisory does not change the pinned build. The original Control Test identity signed the direct APK with verified v2/v3 signatures and alignment. Exact artifact: **Bramble-Ball-0.8.6-Control-Test.apk**, **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**. This exact APK is durably backed up privately.

Independent input review passed37/37 and actual APK review passed66/66. The compiled package/version/permissions, private receiver, Back callback, backup/cleartext flags, bundled HTML and original artwork are verified. Both actual native DEX files exactly equal verified0.8.5; offline remains permissionless without updater assets or installer/network classes. Original0.8.3 policy accepts the exact candidate from13/14/15, ignores16/17, and verifies the full local APK stream with bounded monotonic progress. Fresh focused music regression passes; unchanged broad suites were not repeated. Existing volume/audio/layers/score browser checks all pass on the exact packaged HTML using official Chrome for Testing159.0.8154.59 and disposable profiles. Full decoded combat-mix peak observation is the remaining audio check; physical listening/device/save/failure tests are not claimed.

An authenticated GitHub draft has the exact verified APK attached, correct v0.8.6 tag intent, battle-music-0.8.6 target and prerelease label. It is **not published** and the live feed remains0.8.5/code15. The public0.8.4/0.8.5 releases, asset IDs/digests and tag commits passed37/37 preservation checks. Next: finish the bounded mixed-audio observation, publish this exact staged APK, independently download/verify its public bytes, generate the feed with the existing publisher and activate main last; then verify actual fixed feed and synchronize final memory. Do not rebuild or replace the already verified candidate without a concrete failed gate.

These fresh results supersede previous missing-toolchain/native-build/browser-pending statements below. Historical reports remain provenance; [BB-017 evidence](evidence/BB-017.md) is the current report.

## Current execution checkpoint — 2026-12-15 BB-017 resumed

The owner explicitly resumed BB-017 compilation, signing, verification and publication. Current remote heads were verified as main `10817f1f232bf74b83c5b0b3c0a1ec370d9c6c17` and active `61fe9470ed45063e91a14f486430403e88326a17`; all required startup memory was read. The provided 0.8.6 source archive exactly matches the retained 38,308,575-byte SHA-256 `54f08144bc892a385cecd8bf60d039179c8a9dd037f93f0c9fb44884bcff8f5a`. ZIP integrity and a fresh assembly pass; both pages are 49,145,198 bytes with SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1`. No implementation changes were required.

The currently exposed command environment is a Linux workspace; this is not evidence that anything was removed from the owner's BLACKHAT-BASE Windows installation. Git clone and official HTTPS tool downloads work in this session. The build-toolchain worker has restored the pinned JDK/Gradle/SDK archives with matching checksums; isolated trust/proxy configuration and native build invocation are the next step. The former DNS failure is historical to the previous execution environment; no causal conclusion about High versus Pro is established. The original private Control Test key was securely recovered, its certificate matches the pinned signer and its private-key public component matches that certificate. No signing secret enters public Git or delivery archives.

Separate direct/offline native build trees are prepared. Independent source review and affected browser/audio verification are in progress. The 0.8.6 native builds/lint, APK signing/verification, release and feed activation are not yet complete. Live code15/0.8.5 is preserved. Next: finish both pinned release/lint builds sequentially, retain both actual APKs and lint evidence, verify affected audio, sign the direct code16 APK with the existing identity, independently verify it, publish the new immutable asset, verify public bytes and activate the fixed feed last. Owner-device listening/save/failure tests remain distinct from automated evidence.

Earlier environment and candidate-only paragraphs below are historical and superseded where this checkpoint provides fresh observations.

## CURRENT — BB-017 / 0.8.6 candidate

Owner reports 0.8.5 worked great and requests maximum in-game music volume 250% of its current level. BB-017 is a narrow battle-music change for candidate 0.8.6/code 16; normal battle base gain 0.38→0.95 and enraged boss music stem 0.235→0.5875 (2.5×, +7.96 dB before compression). Keep menu gain 0.31, ducked warning/result base 0.105 and rage 0.065, ambience, SFX, master gain/compressor and the saved 0–100 slider unchanged. At 40%, unducked battle gain equals the previous maximum. Existing runner, controls, all 212 recordings, game mechanics, save format and updater security remain unchanged.

**Source implemented, tested and backed up; APK build/publication pending.** Active branch [battle-music-0.8.6](https://github.com/oxieg3n/Bramble-Ball-Android/tree/battle-music-0.8.6), source commit `4822aaa72d7950ee29c16325912a8779cf825ad8`. Exact verified 0.8.5 full source archive reproduced the prior HTML; the new overlay reproducibly generates identical standalone/Android HTML, 49,145,198 bytes, SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1`. All 13 standalone Node suites pass (including focused mixer test with mocked audio nodes). Original source comparison found only audio.js, score.js, checks/volume.cjs and build.gradle changed before adding the new test and reconstruction note; 212 Oggs unchanged. FFmpeg actual recording analysis gives conservative music-only peak bound 0.799033 (-1.95 dBFS) after 0.88 master gain, before compression. This is not full combat clipping or physical listening evidence. Browser navigation blocked by administrator for both file and intercepted test origin; browser suites not run. SDK/Build Tools, Gradle and its cache are absent; GitHub DNS and official Gradle checksum download failed in this runtime. No native build/lint, signing, APK creation, release or feed change. Live 0.8.5/code 15 remains untouched.

Private Library backup `/Bramble Ball/Bramble-Ball-0.8.6-BB-017-Source.zip`, 38,308,575 bytes, SHA-256 `54f08144bc892a385cecd8bf60d039179c8a9dd037f93f0c9fb44884bcff8f5a`, 358 ZIP entries and integrity verified; includes complete integrated source, original audio/art, reproducible overlay and test, but no generated pages/APKs, caches or signing material. The project documentation inside the ZIP is historical; read current GitHub memory.

Next: use the verified source archive or apply reconstruction/0.8.6/apply.py to the exact 0.8.5 backup. Restore pinned Android Platform 36, Build Tools 35.0.0, Gradle 8.13/AGP 8.13.2 and JDK in a capable secure workspace; run browser volume/audio/layers and combat-mix listening/peak checks; build and lint both direct and offline configurations, align/sign with the existing Control Test identity, verify package/code/permissions/assets and actual signer, then publish distinct code 16 asset, independently verify public bytes and activate fixed main feed last. No replacement signer, uninstall, save reset, duplicate 0.8.5 release or synthetic live feed.

## Previous verified release — BB-016 complete; 0.8.5 live

The owner reports successful 0.8.3→0.8.4 in-app updating (O). BB-016 is now delivered as 0.8.5/code 15: actual original mint Runner on the native progress bar, small gait/bob/lean, real-byte position and static Ready pose. Both builds/lint and 71 independent artifact checks pass; 28 actual public-APK and 17 actual live-feed/original-policy checks pass; release/tag identity checks 11/11. Feed activation `1acac2593cdcbab7ca486c7b278dc475d2727459`. Full source/APK/preview retained; see HANDOFF for exact hashes/IDs. Active branch `update-runner-0.8.5`, source/build `cdaa917b681966de763494fb85bc86aeea897cfd`.

All 255 game files/212 recordings, HTML, background, host, manifests and security policy/receiver are unchanged. Physical 0.8.5 appearance/update and detailed device/save/failure cases remain unverified. Next owner action: fully close/reopen 0.8.4 online, update and inspect the Ready-screen Runner after installation. Preserve published 14/15 and reserved 12; future changed APK requires 16+. Earlier sections below retain their historical checkpoint status.

Evidence levels: S = committed source inspected/documented; A = recovered 0.8.1 artifact and fresh assembler/Node checks; B = verified BB-013 build and signed APK; P = prior recorded tests only; O = OWNER-REPORTED result; U = unverified/not published. A feature can be implemented/tested without a public GitHub Release.

| Feature | Status and evidence |
|---|---|
| Central spike, shrinking arena, bots, HP rules, deterministic fixed ticks | Implemented/tested S+A; sim.js and seeded suites |
| Move, stationary camera, moving rivals/bosses, non-overlap | Implemented/tested S+A; clearance and rail suites fresh |
| Roguelike cards, crystals/crew XP, Sprint/Gauntlet/Endless, relics/Legends | Implemented/tested S+A; campaign/forge/gauntlet suites fresh |
| Three rigs, specialist trees, permanent rank/scrap, missions, shop, checkpoints | Implemented S+A; prior browser tests P; on-device persistence U |
| Shared magazine, 1.5s reload, ammo orc, elemental arsenal | Implemented/tested S+A |
| Startup cache and staggered audio | Implemented S+A; 0.7.1 browser timing P, device U |
| Music/SFX sliders and louder battle music | Implemented S+A; prior mixer browser tests P |
| Full 212 recordings | Implemented in recovered 0.8.0/0.8.1 A; 212 Ogg and exact asset bytes fresh; offline decode/routes P |
| Mandatory ball tracking, MOVE + FIRE, right-stick aim removed | Implemented/tested A; 0.8.1 ball-tracking and reload fresh; real hardware U |
| Android host min API 26, target 36 | Built/linted and verified from both 0.8.3 APKs B; physical compatibility U |
| 0.8.1 separately signed Control Test | Recovered A; hash/HTML and v2/v3 signer freshly verified B; distinct package/save |
| Native updater, progress ork, download/security/install/reopen | Compiled/linted/signed B; public HTTP/feed verified in BB-014; 0.8.3→0.8.4 upgrade success O; detailed installer/reopen/save/failure results U |
| GitHub feed and asset | LIVE: v0.8.5 prerelease; 28/28 public APK, 17/17 live feed/policy and 11/11 identity checks pass; prior update success owner-reported O; physical 0.8.5 results U |
| Original in-game Runner on loading bar | BB-016 complete: exact original sprite integrated, built/signed, visually reviewed and published as 0.8.5/code 15; owner appearance feedback pending |
| Website and media | Owner-designated URL; prior kit exists; live deployment/download unverified |
| Google Play | Proposed; organization verification, policy-compliant separate update channel and listing pending |

Public main source 0.7.2; 0.8.1 recovered archive; historical 0.8.2 candidate; 0.8.3 signed private candidate verified in BB-013. Game balance is documented in GAME-DESIGN.md; prior and fresh seeded victories are regression evidence, not proof of universal difficulty or real-device performance. No production release inferred.

## Historical 0.8.3 candidate — BB-013 complete
Owner-approved overlay on exact 0.8.1; public main game remains 0.7.2. Source/build commit `9d858137ad98d5936bd57a19d93e476cb40ec1f3` on `reconstruct-updater-0.8.3`. Direct and default offline release builds pass lint (0 errors; 22 and 5 warnings). Signed direct APK is 37,810,874 bytes, SHA-256 `079be7cbd7445ffb82734d81bbc8eabc8d1aa0b679d1407d01185800bd2b7ac0`; original Control Test signer, code 13, v2/v3, alignment, package, permissions, release mode, compiled Back flag and exact asset bytes verified. All 255 game files/212 recordings unchanged. Twelve game suites, 25 JVM policy checks, five publisher groups and 47 independent APK checks passed.

At the BB-013 checkpoint, next was BB-014 disposable-device bootstrap/save retention and a higher-code in-app upgrade; no live HTTP/device/installer/reopen result is claimed. No public release or active feed. See HANDOFF and evidence/BB-013.md for artifacts, remaining warnings and exact next steps.

## Historical 0.8.4 preparation — before publication
Owner reports 0.8.3 installed successfully. New branch `test-update-0.8.4` carries the minimal native version/first-launch confirmation overlay on the exact verified BB-013 backup. Signed 0.8.4/code 14 APK: 37,810,874 bytes, SHA-256 `20c98e856d9ce3f90f59dfcf77101c5fb3cf49b89751d011e9186da64de914f8`. Same Control Test package/certificate, v2/v3/alignment and actual asset equality verified. Direct/offline release builds and lint pass (0 errors;23/5 warnings); 25 JVM checks and 5 publisher groups pass. All 255 game files/212 Oggs unchanged.

The prepared APK is private. Release upload access, public byte verification and feed activation remain pending, followed by actual 0.8.3→0.8.4 download/install/reopen/save checks. The owner report does not close all BB-014 tests. No website/public release result inferred. See evidence/BB-014.md and current HANDOFF.

BB-014 final preparation evidence: **59/59 independent APK checks passed**, including exact 0.8.3 policy acceptance of the real code14 metadata and bytes. Source/build commit `d4e782beb1465149ec85685b9bef908841aa59b9`. Signed APK and complete private source backup are durably retained; exact backup hash and recovery instructions are in HANDOFF.md. Public HTTP/feed and device update remain unverified.

## Historical publication checkpoint — 0.8.4 live; owner result not yet reported
Public Control Test prerelease v0.8.4 and fixed main feed are live. Exact previously verified signed APK published without rebuild. Independent anonymous public-APK verification 20/20 and actual live feed/original-policy checks 13/13 passed. Feed activation `9552b9f8491d2cab69d3f010e1f3351f05e66c53`; release/asset IDs 482218446/881478171. Owner confirmed original artwork/audio distribution clearance (D-017). Next is actual owner-device 0.8.3→0.8.4 download/install/reopen/save retention. No physical result inferred. Website/Play remain separate. Earlier preparation status above is superseded.
