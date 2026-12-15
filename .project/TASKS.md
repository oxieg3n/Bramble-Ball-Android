# Prioritized backlog

## Current BB-017 checkpoint — signed 0.8.6 verified; publication pending

Both fresh 0.8.6/code16 Android release builds and lint passed with zero errors using the original pins (JDK21.0.2, Gradle8.13, AGP8.13.2, API36 rev2, Build Tools35.0.0). Lint reports 21 direct and six offline warnings; the additional version-availability advisory does not change the pinned build. The original Control Test identity signed the direct APK with verified v2/v3 signatures and alignment. Exact artifact: **Bramble-Ball-0.8.6-Control-Test.apk**, **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**. This exact APK is durably backed up privately.

Independent input review passed37/37 and actual APK review passed66/66. The compiled package/version/permissions, private receiver, Back callback, backup/cleartext flags, bundled HTML and original artwork are verified. Both actual native DEX files exactly equal verified0.8.5; offline remains permissionless without updater assets or installer/network classes. Original0.8.3 policy accepts the exact candidate from13/14/15, ignores16/17, and verifies the full local APK stream with bounded monotonic progress. Fresh focused music regression passes; unchanged broad suites were not repeated. Existing volume/audio/layers/score browser checks all pass on the exact packaged HTML using official Chrome for Testing159.0.8154.59 and disposable profiles. The bounded full-mix audio review is complete with a documented qualification: a dense real-time Gorruk fixture observed one sample at1.0008583 (+0.00745dBFS), and observer callback timing could not establish continuous coverage. A deterministic native OfflineAudioContext comparison of the same240 event points rendered1,234,800 channel samples per variant: prior peak0.9507169, candidate peak0.9883156, with zero full-scale samples in both. Preserve this evidence; it does not prove universal clip-free output or human/device listening. No audible/material regression was demonstrated by these bounded measurements, so the requested gains and existing compressor remain unchanged under D-024. Physical listening/device/save/failure tests remain owner feedback.

An authenticated GitHub draft has the exact verified APK attached, correct v0.8.6 tag intent, battle-music-0.8.6 target and prerelease label. It is **not published** and the live feed remains0.8.5/code15. The public0.8.4/0.8.5 releases, asset IDs/digests and tag commits passed37/37 preservation checks. Next: publish this exact staged APK, independently download/verify its public bytes, generate the feed with the existing publisher and activate main last; then verify actual fixed feed and synchronize final memory. Do not rebuild or replace the already verified candidate without a concrete failed gate.

These fresh results supersede previous missing-toolchain/native-build/browser-pending statements below. Historical reports remain provenance; [BB-017 evidence](evidence/BB-017.md) is the current report.

Owner = project owner; Agent = authorized developer. Status is as of 2026-12-14.

## Current priority

BB-017 source ready on battle-music-0.8.6; Next: use the verified source archive or apply reconstruction/0.8.6/apply.py to the exact 0.8.5 backup. Restore pinned Android Platform 36, Build Tools 35.0.0, Gradle 8.13/AGP 8.13.2 and JDK in a capable secure workspace; run browser volume/audio/layers and combat-mix listening/peak checks; build and lint both direct and offline configurations, align/sign with the existing Control Test identity, verify package/code/permissions/assets and actual signer, then publish distinct code 16 asset, independently verify public bytes and activate fixed main feed last. No replacement signer, uninstall, save reset, duplicate 0.8.5 release or synthetic live feed. Owner reports 0.8.5 worked great; record that as owner feedback only. Keep remaining device/save/failure cases open.

| ID | Priority/status | Owner | Depends | Acceptance |
|---|---|---|---|---|
| BB-000 | P0 complete | Agent | none | Verified all 20 documentation changes on main; startup and supporting docs read back; no source change |
| BB-001 | Superseded by owner (0.8.3) | Agent + owner if needed | old workspace/export | Recover exact 0.8.2 tree, inventory, candidate, artwork and logs; verify hashes; preserve 0.8.1 fallback |
| BB-002 | Superseded | Agent | BB-001 | Compare against live main; attach verified source to reviewed branch without overwriting OPPS or concurrent work; source checkout reproducible |
| BB-003 | Superseded | Agent | BB-001, BB-002, authorized publication access | Verify signer/package/code/hash, publish candidate asset, retrieve public bytes, then activate strict channel feed; no secret leakage |
| BB-004 | Superseded | Agent + owner | BB-003 | Deliver one-time Control Test-compatible APK and clean background; verify same-package 0.8.1→0.8.2 with disposable save and later higher-code auto-update |
| BB-005 | P1 pending | Agent + owner | BB-013 | Test bad hash, size, signer, old/same version, HTTP failure, cancellation, permission denial, installer callback, reopen, offline skip, true percent |
| BB-006 | P1 pending | Agent | Android device | Phone/tablet, controller, input, audio, first match performance, multi-round heat/memory; log hardware/WebView and measurements |
| BB-007 | P1 partially complete | Agent | SDK/JDK/Gradle | Linux release builds/lint and package/signature/assets verified in BB-013; Windows/debug still pending |
| BB-008 | P1 pending | Agent | BB-015 | Website HTTPS, mobile, trailer/screenshots, truthful APK download and update instructions checked |
| BB-009 | P2 pending | Owner + agent | verified entity/account | Play organization verification, store identity, AAB and Play signing, policy review and Play-managed updates; no sideload installer in Play package |
| BB-010 | P2 ongoing | Agent | reproducible evidence | Balance/bug triage with seeds, rigs, inputs, tests and device feedback; no speculative redesign |
| BB-011 | P0 ongoing | Agent | every checkpoint | Update memory and push safely, verify remote, preserve evidence and blockers |

No open GitHub issues were returned at audit start. This is the canonical backlog unless owner decides to mirror to issues.

| ID | Priority/status | Owner | Depends | Acceptance |
|---|---|---|---|---|
| BB-012 | P0 complete (source only) | Agent | Owner approval | 0.8.3 overlay, verified private integrated backup, unchanged game, policy/publisher/game tests |
| BB-013 | P0 complete: both release builds/lint and signed APK verified | Agent | Android SDK/JDK | Build/lint direct and offline; secure same-signer code 13 APK, actual permission/signature/package/asset checks |
| BB-014 | Partially complete: 0.8.3→0.8.4 success OWNER-REPORTED; detailed device/save/failure checks open | Agent + owner | BB-013, disposable device | Manual 0.8.1 to 0.8.3 bootstrap then higher-code in-app upgrade, preserve saves, test failures and actual installer/reopen |
| BB-015 | Public Control Test asset/feed verified; website follow-up pending | Agent | BB-013/014, rights and publication | Immutable approved release asset, independent public byte verification, feed last, then website |
| BB-016 | Complete: 0.8.5/code 15 public asset/feed verified; owner appearance feedback next | Agent | Owner visual request; verified 0.8.4 baseline | Exact original Runner, truthful progress/Ready state; both builds/lint, 71 artifact, 28 public APK and 17 live feed checks pass; source/APK retained and game/save/security/signer preserved |

BB-013 evidence: source/build commit `9d858137ad98d5936bd57a19d93e476cb40ec1f3`; [build report](evidence/BB-013.md). Retain 22 direct/five offline nonblocking lint warnings for BB-010/BB-006 follow-up; no global suppression or device result inferred.

## Historical 0.8.4 preparation and publication notes

BB-014 preparation: owner reports 0.8.3 installed successfully;0.8.4/code 14 native version confirmation built/linted/signed/locally verified on `test-update-0.8.4`. Actual in-app upgrade/save checks remain pending. BB-015 controlled delivery prerequisite: release UI sign-in/publication readiness, immutable exact APK, public bytes and feed last. See evidence/BB-014.md.

BB-014 final preparation evidence: **59/59 independent APK checks passed**, including exact 0.8.3 policy acceptance of the real code14 metadata and bytes. Source/build commit `d4e782beb1465149ec85685b9bef908841aa59b9`. Signed APK and complete private source backup are durably retained; exact backup hash and recovery instructions are in HANDOFF.md. Public HTTP/feed and device update remain unverified.

Current delivery: 0.8.4 public prerelease and fixed feed are live and independently verified (20/20 public APK, 13/13 actual feed/policy). BB-014 next: owner test from installed 0.8.3, recording prompts/reopening/saves. No rebuild or repeat publication needed. BB-008 website and BB-009 Play remain pending. Earlier publication-pending entries describe preparation only.


| ID | Priority/status | Owner | Depends | Acceptance |
|---|---|---|---|---|
| BB-017 | P0 source complete/tested and backed up; native build/signing/public delivery pending | Agent | owner audio request, verified 0.8.5, Android build environment | 2.5x battle/rage gain, unchanged menu/SFX/ducks/saves; 13 Node suites passed; browser and full combat-mix audio, Android release/lint/signing/public bytes/feed pending. See evidence/BB-017.md. |
