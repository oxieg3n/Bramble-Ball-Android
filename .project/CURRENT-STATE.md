# Current state | 2026-12-14

## CURRENT — owner-reported upgrade success; BB-016 visual update in progress

The owner reports that the 0.8.3→0.8.4 in-app update worked. This is OWNER-REPORTED evidence only; device/OS/WebView, precise prompts/reopening, saved-state retention and broader failure cases are not established. The published 0.8.4/code 14 APK and feed remain the last verified live release.

Active branch `update-runner-0.8.5`, base `4c32f5b5983b442ac206554713d06ba9090c6edf`. Planned 0.8.5/code 15 replaces the loading-bar character with the original mint Runner sprite selected in `crew.json` (`Runner/#41ffd3/0/0`, atlas 0, rectangle 864,432,144,144). Keep the game/save bytes, signer, updater validation and measured download progress intact. Integration, both release/lint builds, 25 policy/five publisher groups and initial signed-APK checks pass. Independent renderer review passes 45 state/size/density cases and nine continuous envelopes. Independent actual-APK review passes 71/71; browser visual review and durable source backup are complete; public delivery is pending. See HANDOFF and evidence/BB-016.md. Earlier sections below retain their checkpoint-specific status.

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
| GitHub feed and asset | LIVE: v0.8.4 public prerelease; public APK 20/20 and live feed/original-policy 13/13 checks pass; owner reports 0.8.3→0.8.4 update succeeded O; detailed device/save results remain U |
| Original in-game Runner on loading bar | BB-016 in progress, planned 0.8.5/code 15; exact sprite integrated; native build/lint and geometry review pass; same-signer code 15 APK locally verified; independent review complete; publication pending |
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
