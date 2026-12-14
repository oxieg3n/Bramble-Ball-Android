# Start here | Bramble Ball | OPPS v1.0

Repository: https://github.com/oxieg3n/Bramble-Ball-Android
Default branch main; active verified branch [reconstruct-updater-0.8.3](https://github.com/oxieg3n/Bramble-Ball-Android/tree/reconstruct-updater-0.8.3). Historical 0.8.2 branch not recovered.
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

BB-013 is complete: 0.8.3/code 13 compiled, linted, signed with the existing Control Test identity and independently verified. Source/build commit `9d858137ad98d5936bd57a19d93e476cb40ec1f3` on the active branch. **Next objective BB-014:** disposable-device 0.8.1→0.8.3 bootstrap/save-retention tests and controlled code14+ in-app upgrade. Read .project/HANDOFF.md and .project/evidence/BB-013.md for the exact APK/hash and commands. Code 12 remains reserved. The public overlay is under reconstruction/0.8.3 on the active branch; full game assets remain private and public main gameplay remains 0.7.2. No feed activation or destructive save migration.

For public 0.7.2 play and controls, read [PLAYER-GUIDE.md](PLAYER-GUIDE.md). For precise balance, art, audio and legacy tests consult [GAME-DESIGN.md](GAME-DESIGN.md), [AUDIO.md](AUDIO.md), [VERIFICATION.md](VERIFICATION.md), and [android/README.md](android/README.md); these describe the committed version, not the unpublished candidate.

At each atomic checkpoint update memory and push safely. A task is incomplete until its documentation is synchronized and verified.
