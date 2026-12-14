# Prioritized backlog

Owner = project owner; Agent = authorized developer. Status is as of 2026-12-14.

| ID | Priority/status | Owner | Depends | Acceptance |
|---|---|---|---|---|
| BB-000 | P0 OPPS documentation implemented; verify remote | Agent | none | All requested docs and archive present, cold-readable, no source change |
| BB-001 | P0 blocked | Agent + owner if needed | old workspace/export | Recover exact 0.8.2 tree, inventory, candidate, artwork and logs; verify hashes; preserve 0.8.1 fallback |
| BB-002 | P0 pending | Agent | BB-001 | Compare against live main; attach verified source to reviewed branch without overwriting OPPS or concurrent work; source checkout reproducible |
| BB-003 | P0 blocked | Agent | BB-001, BB-002, authorized publication access | Verify signer/package/code/hash, publish candidate asset, retrieve public bytes, then activate strict channel feed; no secret leakage |
| BB-004 | P0 pending | Agent + owner | BB-003 | Deliver one-time Control Test-compatible APK and clean background; verify same-package 0.8.1→0.8.2 with disposable save and later higher-code auto-update |
| BB-005 | P1 pending | Agent + owner | BB-001 | Test bad hash, size, signer, old/same version, HTTP failure, cancellation, permission denial, installer callback, reopen, offline skip, true percent |
| BB-006 | P1 pending | Agent | Android device | Phone/tablet, controller, input, audio, first match performance, multi-round heat/memory; log hardware/WebView and measurements |
| BB-007 | P1 pending | Agent | SDK/JDK/Gradle | Reproducible Windows Gradle/debug and clean Linux build; package/signature/asset audit |
| BB-008 | P1 pending | Agent | BB-003 | Website HTTPS, mobile, trailer/screenshots, truthful APK download and update instructions checked |
| BB-009 | P2 pending | Owner + agent | verified entity/account | Play organization verification, store identity, AAB and Play signing, policy review and Play-managed updates; no sideload installer in Play package |
| BB-010 | P2 ongoing | Agent | reproducible evidence | Balance/bug triage with seeds, rigs, inputs, tests and device feedback; no speculative redesign |
| BB-011 | P0 ongoing | Agent | every checkpoint | Update memory and push safely, verify remote, preserve evidence and blockers |

No open GitHub issues were returned at audit start. This is the canonical backlog unless owner decides to mirror to issues.
