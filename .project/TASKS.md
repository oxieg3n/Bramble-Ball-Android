# Prioritized backlog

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

## Current priority

BB-017 is complete and 0.8.6 is live. Next is owner feedback on installation and music balance, with detailed device/save/failure checks tracked under BB-014/BB-005/BB-006. Continue BB-011 persistence. Preserve the released APK and do not repeat completed build/publication work.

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
| BB-017 | Complete: 0.8.6 / code 16 public asset/feed verified; owner listening/update feedback next | Agent | owner music request, verified 0.8.5 | Both builds/lint, same-key signing, 37 input/66 APK checks, 4 affected browser suites, qualified real mix comparison, 28 public APK/18 live feed checks, backups and synchronized handoff |
