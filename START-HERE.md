# Start here | Bramble Ball | OPPS v1.0

Repository: https://github.com/oxieg3n/Bramble-Ball-Android
Default branch main; active branch [battle-music-0.8.6](https://github.com/oxieg3n/Bramble-Ball-Android/tree/battle-music-0.8.6). Historical 0.8.2 branch not recovered.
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

**BB-017 source ready; 0.8.6/code 16 is NOT published.** Owner reports 0.8.5 worked great and asks for 250% maximum battle music. The source overlay is tested, committed and backed up; the Android SDK/Gradle/signing build and real audio listening checks remain pending. 0.8.5/code 15 remains the live feed. Read the current HANDOFF and evidence/BB-017.md. Preserve all prior release bytes, original signer and saved data. Resume with the pinned Android toolchain, run both builds/lint and verify the new immutable asset before feed activation. Do not rebuild or replace the live 0.8.5 asset.

For public 0.7.2 play and controls, read [PLAYER-GUIDE.md](PLAYER-GUIDE.md). For precise balance, art, audio and legacy tests consult [GAME-DESIGN.md](GAME-DESIGN.md), [AUDIO.md](AUDIO.md), [VERIFICATION.md](VERIFICATION.md), and [android/README.md](android/README.md); these describe the committed version, not the unpublished candidate.

At each atomic checkpoint update memory and push safely. A task is incomplete until its documentation is synchronized and verified.


**2026-12-15 BB-017 resume:** exact source and original signing key/certificate recovered and verified. Actual pinned Gradle build fails before startup due to DNS/toolchain absence; browser policy still blocks audio tests. No signed APK or release. Private local build runner retained in Library. Resume in a network-capable Android SDK/Gradle workspace; see current HANDOFF. 0.8.5 remains live.
