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

**BB-016 is in progress: refresh the loading-bar ork using original in-game Runner art, planned as 0.8.5 / code 15.** The owner reports that the 0.8.3→0.8.4 in-app update worked: “That worked. Update went through beautifully.” This is OWNER-REPORTED success; device/Android/WebView details, specific prompts/reopening behavior, saved-state retention and the broader failure suite are not established by that report. The live 0.8.4/code 14 release and feed remain the last verified publication. Preserve their immutable bytes, the existing Control Test identity/security checks and exact game/save content. Read the current HANDOFF and evidence/BB-016.md; the original-sprite renderer and both builds/lint are complete, and the same-signer code 15 APK is locally verified. Independent actual-APK review passes 71/71; browser visual check and durable source/APK backup are complete; public delivery is next; live feed remains 0.8.4.

For public 0.7.2 play and controls, read [PLAYER-GUIDE.md](PLAYER-GUIDE.md). For precise balance, art, audio and legacy tests consult [GAME-DESIGN.md](GAME-DESIGN.md), [AUDIO.md](AUDIO.md), [VERIFICATION.md](VERIFICATION.md), and [android/README.md](android/README.md); these describe the committed version, not the unpublished candidate.

At each atomic checkpoint update memory and push safely. A task is incomplete until its documentation is synchronized and verified.
