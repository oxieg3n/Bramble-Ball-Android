# Changelog

## 2026-12-15 — BB-017 0.8.6 published and updater activated

Built/linted both release configurations with pinned tools, signed code 16 using the original Control Test identity, and passed 37 independent input/66 actual APK checks. The exact two approved music-gain changes remain the only game changes; native DEX is identical to 0.8.5. Four affected browser suites passed; full-mix measurements and their real-time transient qualification are preserved. Published immutable-by-policy v0.8.6, verified actual public bytes 28/28 and release identities 11/11, then activated the fixed feed last and verified it 18/18. Prior releases preserved 30/30; full source and signed APK retained. Physical 0.8.6 listening/update/save results remain owner feedback. See .project/evidence/BB-017.md.

Dates below are Git timestamps in UTC or prior artifact evidence; "source committed" is not a GitHub Release.

| Version | Date | Evidence and changes |
|---|---|---|
| 0.1–0.2 Thornshift | Before 2026-12-13 21:47 UTC | Earlier playable browser/APK artifacts and migration described in PLAYER-GUIDE.md; exact dates not established. |
| 0.3–0.4 | 2026-12-13, exact time unknown | Source/APK archives exist; 0.4 introduced three-round checkpoint path later migrated to Sprint. |
| 0.5.0 | 2026-12-13 21:52 UTC | 2e7e65a: offline Android game, nine-round campaign, Sprint, Endless, forge/legends and tests. |
| 0.6.0 | 2026-12-13 22:05 UTC | d65e05a: 22 offline recordings, shared magazines, reload. |
| 0.7.0 | 2026-12-13 22:49 UTC | e00adf1: movement, fixed camera, moving rivals/bosses, clearance, ammo orc/supplies, elemental weapons, controller support. |
| 0.7.1 | 2026-12-13 23:24 UTC | bc92aba: cached art, staggered audio, lower startup stalls. |
| 0.7.2 | 2026-12-13 23:38 UTC | 8daaa28: separate saved music and effects sliders, battle music +3.99 dB; public committed game source. |
| 0.8.0 | 2026-12-14 (artifact report) | 212 recordings, layered music/ambience/voice and audio routing, offline pack. Private preview; not committed to main. |
| 0.8.1 | 2026-12-14 (source archive comment 3d7ebad73837c0faa0c5f998612731127ca51093) | Mandatory ball tracking, no manual aiming, muzzle clearance fixes, FIRE controls. Separate signed Control Test package. Source and APK recovered and rechecked in audit. |
| 0.8.2 | 2026-12-14 (historical handoff c7654d0) | Native updater, animated ork carrying crystal, installer callbacks, Back fix, verified candidate as reported; source/art/APK not recovered in current workspace; no release/feed. |
| OPPS v1.0 | 2026-12-14 | Documentation-only audit and persistent memory checkpoint; no game version bump or APK publication. |

| 0.8.3 | 2026-12-14 | Owner-approved reconstruction on exact 0.8.1; native updater overlay committed on `reconstruct-updater-0.8.3`; 25 JVM policy checks, 5 publisher groups, 12 game suites and unchanged HTML verified. Android build/signing/device/release pending. |

## 2026-12-14 — BB-013 native build and signing
Compiled and linted both 0.8.3 release configurations with pinned tools. Made native Back callback opt-in explicit and documented the legacy API26-32 lint exception without disabling project lint. Signed code 13 with the verified existing Control Test identity; validated v2/v3, alignment, actual manifest/DEX separation and exact unchanged game assets. Independent APK review passed 47/47; direct lint 0 errors/22 warnings; offline 0 errors/5 warnings. Private artifact only; BB-014 device and BB-015 publication gates remain. See .project/evidence/BB-013.md.

## 2026-12-14 — BB-014 small 0.8.4 update prepared
Owner reports 0.8.3 installed successfully. Added native installed-version label and one-time running-version confirmation using separate native UI preferences. Bumped to 0.8.4/code 14, preserving exact game bytes and updater/security behavior. Both release builds/lint pass (0 errors;23/5 warnings), same-key v2/v3 signing, alignment, publisher checks,25 JVM policy checks and 5 publisher groups pass. Private signed candidate; public asset/feed/device test pending. See .project/evidence/BB-014.md.

## 2026-12-14 — 0.8.4 Control Test prerelease and feed live
Owner confirmed original artwork/audio distribution clearance. Published exact verified code 14 APK without rebuilding; public byte/signature verification 20/20 passed, then activated fixed feed and verified actual anonymous feed with original 0.8.3 policy (13/13). Release v0.8.4, tag 2af657d, feed activation 9552b9f. Native version confirmation is the small change; actual owner-device update and save retention remain pending. Current handoff and evidence record exact next steps.

## 2026-12-14 — owner-reported 0.8.4 success; BB-016 started
The owner reports that the 0.8.3→0.8.4 in-app update worked and requests that the loading-bar ork match an actual in-game ork. BB-016 on `update-runner-0.8.5` plans 0.8.5/code 15 using the original mint Runner atlas sprite. This initial checkpoint records the owner report and visual scope only; renderer, build, artifact verification and release are pending. Detailed device/save/failure results are not inferred. Published 0.8.4/code 14 remains immutable. See .project/evidence/BB-016.md.

## 2026-12-14 — BB-016 original Runner in live 0.8.5
Replaced the generic native progress figure with the exact in-game mint Runner, preserving cap/goggles/tusks/armor/crystal, with small boot lifts/bob/lean and real-byte position. Added static Ready pose to existing first-launch notice; corrected endpoint/text fit and visual lifecycle stopping. No game/save/security change. Same-key code 15 built/linted, signed and independently verified (71 APK checks); actual public bytes pass 28 checks, then feed activated last and actual live feed/policy passes 17 checks. Release/tag identities pass 11 checks. Full source/APK/preview retained and handoff synchronized. Prior 0.8.3→0.8.4 success is owner-reported; physical 0.8.5 feedback remains next. See .project/evidence/BB-016.md.


## 2026-12-14 — BB-017 0.8.6 source candidate
Owner reports 0.8.5 worked great. Raised maximum battle music base and rage-stem gains by 2.5x; left menu, warnings, effects, saved sliders and game/updater behavior unchanged. Rebuilt identical output pages and passed 13 Node checks. Audio-only conservative headroom check passed; full combat mix, browser and Android native verification remain pending. No APK or public update yet. See .project/evidence/BB-017.md.
