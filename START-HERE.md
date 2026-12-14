# Start here | Bramble Ball | OPPS v1.0

Repository: https://github.com/oxieg3n/Bramble-Ball-Android
Default branch main; active branch [update-runner-0.8.5](https://github.com/oxieg3n/Bramble-Ball-Android/tree/update-runner-0.8.5). Historical 0.8.2 branch not recovered.
Public code baseline: 0.7.2, commit 8daaa28f4a1581b5a0038e73d78134b63e34dc0f. Audit as of 2026-12-14. The 0.8.1 archive is a separately verified local recovery baseline; 0.8.2 is a documented, unpublished candidate.

## Mandatory startup
1. Fetch current repository state, branch head, status and concurrent changes. Read this file.
2. Read [AGENTS.md](AGENTS.md).
3. Read [.project/HANDOFF.md](.project/HANDOFF.md).
4. Read [.project/CURRENT-STATE.md](.project/CURRENT-STATE.md).
5. Read [.project/TASKS.md](.project/TASKS.md).
6. Read [.project/BLOCKERS.md](.project/BLOCKERS.md).
7. Read [.project/DECISIONS.md](.project/DECISIONS.md).
8. Consult [architecture](.project/ARCHITECTURE.md), [environment](.project/ENVIRONMENT.md), [testing](.project/TESTING.md), [releases](.project/RELEASES.md), [roadmap](.project/ROADMAP.md), [skills](.project/SKILLS.md), [project brief](.project/PROJECT.md) and [changelog](CHANGELOG.md) as needed.

**BB-016 is complete: 0.8.5 / code 15 is published and the fixed Control Test feed is live.** The native loading bar now uses the actual original mint Runner, with real-byte progress and a static Ready pose on first launch. Both builds/lint, 71 independent APK checks, 28 public APK checks, 17 live feed/original-policy checks and source/visual reviews pass. Full source/APK backups are retained. The owner reports the prior 0.8.3→0.8.4 update worked; physical 0.8.5 appearance and detailed device/save/failure cases remain feedback. Read current HANDOFF and evidence/BB-016.md for exact hashes/IDs and recovery. Preserve published 0.8.4 and 0.8.5, reserved code 12, existing identity/security/game/save content and public main baseline. A changed future APK needs code 16+. Next: fully close/reopen 0.8.4 online, update and inspect the new Runner after installation; no rebuild or duplicate publication.

For public 0.7.2 play and controls, read [PLAYER-GUIDE.md](PLAYER-GUIDE.md). For precise balance, art, audio and legacy tests consult [GAME-DESIGN.md](GAME-DESIGN.md), [AUDIO.md](AUDIO.md), [VERIFICATION.md](VERIFICATION.md), and [android/README.md](android/README.md); these describe the committed version, not the unpublished candidate.

At each atomic checkpoint update memory and push safely. A task is incomplete until its documentation is synchronized and verified.
