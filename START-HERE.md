# Start here | Bramble Ball | OPPS v1.0

Repository: https://github.com/oxieg3n/Bramble-Ball-Android
Default branch main; active branch [test-update-0.8.4](https://github.com/oxieg3n/Bramble-Ball-Android/tree/test-update-0.8.4). Historical 0.8.2 branch not recovered.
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

**0.8.4 / code 14 is published and the fixed Control Test feed is live.** BB-013 is complete; the owner reports successful 0.8.3 installation. BB-014 next is the actual 0.8.3→0.8.4 in-app/device/save-retention test. Existing signed APK published without rebuild; independent public APK checks 20/20 and live feed/original-policy checks 13/13 passed. Feed activation commit `9552b9f8491d2cab69d3f010e1f3351f05e66c53`; original artwork/audio clearance recorded in D-017. Read current HANDOFF and evidence/BB-014.md for exact IDs, hashes, backups and next steps. Preserve published 0.8.4 bytes, completed 0.8.3 checkpoint, reserved code 12, private archives/signing material and public main 0.7.2 gameplay. Future changed APK uses code 15 or higher.

For public 0.7.2 play and controls, read [PLAYER-GUIDE.md](PLAYER-GUIDE.md). For precise balance, art, audio and legacy tests consult [GAME-DESIGN.md](GAME-DESIGN.md), [AUDIO.md](AUDIO.md), [VERIFICATION.md](VERIFICATION.md), and [android/README.md](android/README.md); these describe the committed version, not the unpublished candidate.

At each atomic checkpoint update memory and push safely. A task is incomplete until its documentation is synchronized and verified.
