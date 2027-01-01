# Current state | 2026-12-15

## BB-019 | Google Play privacy update 0.8.8 (18) | 2027-01-01

**Source only.** Home now includes PRIVACY beside SAVES. Build, sign and verify code 18 using [PLAY.md](../PLAY.md) before uploading it to the existing Bramble Ball entry for worldwide production review. BB-018 evidence applies only to code 17. Preserve the original installation and the code 16 feed.

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Previous candidate.** Use the [Play build guide](../PLAY.md) and [BB-018 verification](../.project/evidence/BB-018.md). The signed bundle was built and tested locally. Superseded for production by BB-019 because code 17 lacks an in-app privacy policy. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


## Current — BB-017 complete: 0.8.6/code 16 published and updater live

**Install/update now:** fully close and reopen the installed Control Test game while online, accept Android installation confirmation, and reopen if needed. The Ready screen identifies **Bramble Ball 0.8.6**. Keep the existing installation and app data. [APK](https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/v0.8.6/Bramble-Ball-0.8.6-Control-Test.apk) · [Release](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.6).

Published **2026-12-15T13:48:14Z**, release **483290986**, asset **885308352**, immutable-by-project-policy tag commit **`0d8af5a597cf52631dc7d683fcf8ed7d7eded25c`**. Exact APK: **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**; package `com.oxieg3n.brambleball.controltest`, original certificate `7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935`, verified v2/v3 and alignment, min26/target36, release mode. Existing 0.8.4/0.8.5 assets and tags are preserved; future changed APKs require code 17+. GitHub's immutable-release flag is false; preservation is project policy.

The existing publisher independently verified the actual public APK before activating the fixed main feed in **`c2693b3d2151a3228704bde5451afa6518a93b75`**. Exact feed **342 bytes**, SHA-256 **`e1037e5c9f7d605e87d798841627ba9cdc540e34d51879fb285ff678ca8c1593`**. The first actual fixed-URL request returned 0.8.6 / code 16 and passed 18/18 checks with the original updater headers/policy: accepted from 13/14/15, ignored from 16/17, complete public APK stream verified with bounded monotonic progress. Public APK 28/28, release/tag identities 11/11 and prior-release preservation 30/30 also passed.

Both pinned native release/lint builds passed (zero errors; 21 direct/six offline warnings, including the newer-Gradle advisory). Independent inputs 37/37 and actual APK 66/66 passed. Both actual DEX files exactly equal verified 0.8.5, preserving the native host, installer/security and original Runner. All 212 recordings/art/game/save/control bytes are preserved apart from the two approved battle/rage gain edits. Exact packaged HTML is 49,145,198 bytes, SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1`. Implementation commit remains `4822aaa72d7950ee29c16325912a8779cf825ad8`; no new production code change was needed in this session. Public main game source remains 0.7.2; rebuild current 0.8.6 only from the retained integrated archive or its pinned reconstruction overlay.

The four affected browser suites (volume/audio/layers/score) passed. Bounded audio review remains **qualified**: a dense real-time Gorruk fixture observed one captured sample at 1.0008583 (+0.00745dBFS), with observer timing limits. A deterministic native render of the same 240 event points produced 1,234,800 channel samples per variant: prior peak 0.9507169, new peak 0.9883156, zero full-scale samples in both. No demonstrated audible/material regression justified changing D-024's gains/compressor. This is not a universal zero-clipping or human/device-listening claim. Exact results and initial tool/observer failures are retained.

The signed APK and original full 0.8.6 source archive are durably retained privately. Source archive SHA-256 `54f08144bc892a385cecd8bf60d039179c8a9dd037f93f0c9fb44884bcff8f5a`, 38,308,575 bytes. Signing recovery stays private; no key or password enters public Git or source backups. A refreshed complete source backup, `Bramble-Ball-0.8.6-BB-017-Verified-Source.zip`, is also durably retained privately: 38,409,788 bytes, 384 entries, SHA-256 `c2115b6d50be2dd56a64f662298ee491eec58d794db852cd77127ef4bdbdb262`. ZIP integrity and original product/source preservation passed; signing material and generated APK/HTML are excluded. See `BB-017-backup.json` in the evidence directory for the public retention receipt. Current Git handoff records add that receipt after the archive snapshot.

**Next checkpoint:** owner feedback on 0.8.6 installation and music balance. Physical listening, explicit save-retention comparison, detailed installer/failure cases, hardware/controller/performance, website and Play remain separate open tasks. Do not rebuild, republish or replace this completed 0.8.6 APK. Read the current report and continue preserving OPPS memory; historical pending/blocker paragraphs below describe earlier states and are superseded by this checkpoint.

## Historical execution checkpoint — 2026-12-15 BB-017 resumed

The owner explicitly resumed BB-017 compilation, signing, verification and publication. Current remote heads were verified as main `10817f1f232bf74b83c5b0b3c0a1ec370d9c6c17` and active `61fe9470ed45063e91a14f486430403e88326a17`; all required startup memory was read. The provided 0.8.6 source archive exactly matches the retained 38,308,575-byte SHA-256 `54f08144bc892a385cecd8bf60d039179c8a9dd037f93f0c9fb44884bcff8f5a`. ZIP integrity and a fresh assembly pass; both pages are 49,145,198 bytes with SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1`. No implementation changes were required.

The currently exposed command environment is a Linux workspace; this is not evidence that anything was removed from the owner's BLACKHAT-BASE Windows installation. Git clone and official HTTPS tool downloads work in this session. The build-toolchain worker has restored the pinned JDK/Gradle/SDK archives with matching checksums; isolated trust/proxy configuration and native build invocation are the next step. The former DNS failure is historical to the previous execution environment; no causal conclusion about High versus Pro is established. The original private Control Test key was securely recovered, its certificate matches the pinned signer and its private-key public component matches that certificate. No signing secret enters public Git or delivery archives.

Separate direct/offline native build trees are prepared. Independent source review and affected browser/audio verification are in progress. The 0.8.6 native builds/lint, APK signing/verification, release and feed activation are not yet complete. Live code15/0.8.5 is preserved. Next: finish both pinned release/lint builds sequentially, retain both actual APKs and lint evidence, verify affected audio, sign the direct code16 APK with the existing identity, independently verify it, publish the new immutable asset, verify public bytes and activate the fixed feed last. Owner-device listening/save/failure tests remain distinct from automated evidence.

Earlier environment and candidate-only paragraphs below are historical and superseded where this checkpoint provides fresh observations.

## Historical BB-017 / 0.8.6 source candidate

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
