# Start here | Bramble Ball | OPPS v1.0

## Current BB-017 checkpoint — signed 0.8.6 verified; publication pending

Both fresh 0.8.6/code16 Android release builds and lint passed with zero errors using the original pins (JDK21.0.2, Gradle8.13, AGP8.13.2, API36 rev2, Build Tools35.0.0). Lint reports 21 direct and six offline warnings; the additional version-availability advisory does not change the pinned build. The original Control Test identity signed the direct APK with verified v2/v3 signatures and alignment. Exact artifact: **Bramble-Ball-0.8.6-Control-Test.apk**, **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**. This exact APK is durably backed up privately.

Independent input review passed37/37 and actual APK review passed66/66. The compiled package/version/permissions, private receiver, Back callback, backup/cleartext flags, bundled HTML and original artwork are verified. Both actual native DEX files exactly equal verified0.8.5; offline remains permissionless without updater assets or installer/network classes. Original0.8.3 policy accepts the exact candidate from13/14/15, ignores16/17, and verifies the full local APK stream with bounded monotonic progress. Fresh focused music regression passes; unchanged broad suites were not repeated. Existing volume/audio/layers/score browser checks all pass on the exact packaged HTML using official Chrome for Testing159.0.8154.59 and disposable profiles. The bounded full-mix audio review is complete with a documented qualification: a dense real-time Gorruk fixture observed one sample at1.0008583 (+0.00745dBFS), and observer callback timing could not establish continuous coverage. A deterministic native OfflineAudioContext comparison of the same240 event points rendered1,234,800 channel samples per variant: prior peak0.9507169, candidate peak0.9883156, with zero full-scale samples in both. Preserve this evidence; it does not prove universal clip-free output or human/device listening. No audible/material regression was demonstrated by these bounded measurements, so the requested gains and existing compressor remain unchanged under D-024. Physical listening/device/save/failure tests remain owner feedback.

An authenticated GitHub draft has the exact verified APK attached, correct v0.8.6 tag intent, battle-music-0.8.6 target and prerelease label. It is **not published** and the live feed remains0.8.5/code15. The public0.8.4/0.8.5 releases, asset IDs/digests and tag commits passed37/37 preservation checks. Next: publish this exact staged APK, independently download/verify its public bytes, generate the feed with the existing publisher and activate main last; then verify actual fixed feed and synchronize final memory. Do not rebuild or replace the already verified candidate without a concrete failed gate.

These fresh results supersede previous missing-toolchain/native-build/browser-pending statements below. Historical reports remain provenance; [BB-017 evidence](.project/evidence/BB-017.md) is the current report.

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
