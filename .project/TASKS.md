# Prioritized backlog

Owner = project owner; Agent = authorized developer. Status is as of 2026-12-14.

## Current priority

BB-016 on `update-runner-0.8.5`: replace the generic loading-bar character with the existing in-game Runner, planned 0.8.5/code 15. The owner reports the prior 0.8.3→0.8.4 upgrade worked; do not repeat that as an unstarted test or close the remaining device/save/failure checks without evidence. Renderer integration, both release/lint builds, source/geometry checks and local same-signer APK verification pass; independent package/visual review and durable backups are complete; publication is next. Preserve 0.8.4/code 14 and all prior checkpoints. See evidence/BB-016.md.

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
| BB-016 | P0 in progress; planned 0.8.5/code 15 | Agent | Owner visual request; verified 0.8.4 baseline | Reuse exact original mint Runner sprite on loading bar; review appearance/real-byte progress, pass affected direct/offline build/lint and same-signer artifact checks, preserve game/save/security bytes and immutable code 14; verify any later public asset before feed activation |

BB-013 evidence: source/build commit `9d858137ad98d5936bd57a19d93e476cb40ec1f3`; [build report](evidence/BB-013.md). Retain 22 direct/five offline nonblocking lint warnings for BB-010/BB-006 follow-up; no global suppression or device result inferred.

## Historical 0.8.4 preparation and publication notes

BB-014 preparation: owner reports 0.8.3 installed successfully;0.8.4/code 14 native version confirmation built/linted/signed/locally verified on `test-update-0.8.4`. Actual in-app upgrade/save checks remain pending. BB-015 controlled delivery prerequisite: release UI sign-in/publication readiness, immutable exact APK, public bytes and feed last. See evidence/BB-014.md.

BB-014 final preparation evidence: **59/59 independent APK checks passed**, including exact 0.8.3 policy acceptance of the real code14 metadata and bytes. Source/build commit `d4e782beb1465149ec85685b9bef908841aa59b9`. Signed APK and complete private source backup are durably retained; exact backup hash and recovery instructions are in HANDOFF.md. Public HTTP/feed and device update remain unverified.

Current delivery: 0.8.4 public prerelease and fixed feed are live and independently verified (20/20 public APK, 13/13 actual feed/policy). BB-014 next: owner test from installed 0.8.3, recording prompts/reopening/saves. No rebuild or repeat publication needed. BB-008 website and BB-009 Play remain pending. Earlier publication-pending entries describe preparation only.
