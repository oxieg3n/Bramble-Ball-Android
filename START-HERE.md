# Start here | Bramble Ball | OPPS v1.0

## BB-019 | Google Play privacy update 0.8.8 (18) | 2027-01-01

**Source only.** Home now includes PRIVACY beside SAVES. Build, sign and verify code 18 using [PLAY.md](PLAY.md) before uploading it to the existing Bramble Ball entry for worldwide production review. BB-018 evidence applies only to code 17. Preserve the original installation and the code 16 feed.

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Previous candidate.** Use the [Play build guide](PLAY.md) and [BB-018 verification](.project/evidence/BB-018.md). The signed bundle was built and tested locally. Superseded for production by BB-019 because code 17 lacks an in-app privacy policy. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


## Current — BB-017 complete: 0.8.6/code 16 published and updater live

**Install/update now:** fully close and reopen the installed Control Test game while online, accept Android installation confirmation, and reopen if needed. The Ready screen identifies **Bramble Ball 0.8.6**. Keep the existing installation and app data. [APK](https://github.com/oxieg3n/Bramble-Ball-Android/releases/download/v0.8.6/Bramble-Ball-0.8.6-Control-Test.apk) · [Release](https://github.com/oxieg3n/Bramble-Ball-Android/releases/tag/v0.8.6).

Published **2026-12-15T13:48:14Z**, release **483290986**, asset **885308352**, immutable-by-project-policy tag commit **`0d8af5a597cf52631dc7d683fcf8ed7d7eded25c`**. Exact APK: **38,298,369 bytes**, SHA-256 **`789e15e3e2ed8cc9a4478eadc71155a6d6ecaca2fce8771f9748f068b2a9746a`**; package `com.oxieg3n.brambleball.controltest`, original certificate `7ff82a57154053eb5bfc5e44e37b565849739aabf47792efd664ba1a355e4935`, verified v2/v3 and alignment, min26/target36, release mode. Existing 0.8.4/0.8.5 assets and tags are preserved; future changed APKs require code 17+. GitHub's immutable-release flag is false; preservation is project policy.

The existing publisher independently verified the actual public APK before activating the fixed main feed in **`c2693b3d2151a3228704bde5451afa6518a93b75`**. Exact feed **342 bytes**, SHA-256 **`e1037e5c9f7d605e87d798841627ba9cdc540e34d51879fb285ff678ca8c1593`**. The first actual fixed-URL request returned 0.8.6 / code 16 and passed 18/18 checks with the original updater headers/policy: accepted from 13/14/15, ignored from 16/17, complete public APK stream verified with bounded monotonic progress. Public APK 28/28, release/tag identities 11/11 and prior-release preservation 30/30 also passed.

Both pinned native release/lint builds passed (zero errors; 21 direct/six offline warnings, including the newer-Gradle advisory). Independent inputs 37/37 and actual APK 66/66 passed. Both actual DEX files exactly equal verified 0.8.5, preserving the native host, installer/security and original Runner. All 212 recordings/art/game/save/control bytes are preserved apart from the two approved battle/rage gain edits. Exact packaged HTML is 49,145,198 bytes, SHA-256 `b5653103fb2902ba724c94a61e6ea91976a15d934869c4f883fa83e70957b6f1`. Implementation commit remains `4822aaa72d7950ee29c16325912a8779cf825ad8`; no new production code change was needed in this session. Public main game source remains 0.7.2; rebuild current 0.8.6 only from the retained integrated archive or its pinned reconstruction overlay.

The four affected browser suites (volume/audio/layers/score) passed. Bounded audio review remains **qualified**: a dense real-time Gorruk fixture observed one captured sample at 1.0008583 (+0.00745dBFS), with observer timing limits. A deterministic native render of the same 240 event points produced 1,234,800 channel samples per variant: prior peak 0.9507169, new peak 0.9883156, zero full-scale samples in both. No demonstrated audible/material regression justified changing D-024's gains/compressor. This is not a universal zero-clipping or human/device-listening claim. Exact results and initial tool/observer failures are retained.

The signed APK and original full 0.8.6 source archive are durably retained privately. Source archive SHA-256 `54f08144bc892a385cecd8bf60d039179c8a9dd037f93f0c9fb44884bcff8f5a`, 38,308,575 bytes. Signing recovery stays private; no key or password enters public Git or source backups. A refreshed complete source backup, `Bramble-Ball-0.8.6-BB-017-Verified-Source.zip`, is also durably retained privately: 38,409,788 bytes, 384 entries, SHA-256 `c2115b6d50be2dd56a64f662298ee491eec58d794db852cd77127ef4bdbdb262`. ZIP integrity and original product/source preservation passed; signing material and generated APK/HTML are excluded. See `BB-017-backup.json` in the evidence directory for the public retention receipt. Current Git handoff records add that receipt after the archive snapshot.

**Next checkpoint:** owner feedback on 0.8.6 installation and music balance. Physical listening, explicit save-retention comparison, detailed installer/failure cases, hardware/controller/performance, website and Play remain separate open tasks. Do not rebuild, republish or replace this completed 0.8.6 APK. Read the current report and continue preserving OPPS memory; historical pending/blocker paragraphs below describe earlier states and are superseded by this checkpoint.

## Mandatory startup
1. Fetch current repository state, branch head, status and concurrent changes. Read this file.
2. Read [AGENTS.md](AGENTS.md).
3. Read [.project/HANDOFF.md](.project/HANDOFF.md).
4. Read [.project/CURRENT-STATE.md](.project/CURRENT-STATE.md).
5. Read [.project/TASKS.md](.project/TASKS.md).
6. Read [.project/BLOCKERS.md](.project/BLOCKERS.md).
7. Read [.project/DECISIONS.md](.project/DECISIONS.md).
8. Consult [architecture](.project/ARCHITECTURE.md), [environment](.project/ENVIRONMENT.md), [testing](.project/TESTING.md), [releases](.project/RELEASES.md), [roadmap](.project/ROADMAP.md), [skills](.project/SKILLS.md), [project brief](.project/PROJECT.md) and [changelog](CHANGELOG.md) as needed.

**BB-017 complete: 0.8.6 / code 16 is published and the actual live updater feed is verified.** Read the current checkpoint above and evidence/BB-017.md. Preserve this exact APK, original signer, saved data and the earlier release bytes; next is owner-device feedback.

For public 0.7.2 play and controls, read [PLAYER-GUIDE.md](PLAYER-GUIDE.md). For precise balance, art, audio and legacy tests consult [GAME-DESIGN.md](GAME-DESIGN.md), [AUDIO.md](AUDIO.md), [VERIFICATION.md](VERIFICATION.md), and [android/README.md](android/README.md); these describe the public 0.7.2 source baseline; use the current 0.8.6 handoff and retained integrated source for the released build.

At each atomic checkpoint update memory and push safely. A task is incomplete until its documentation is synchronized and verified.


**Historical early resume on 2026-12-15 — superseded by the completed publication checkpoint above:** exact source and original signing key/certificate recovered and verified. Actual pinned Gradle build fails before startup due to DNS/toolchain absence; browser policy still blocks audio tests. No signed APK or release. Private local build runner retained in Library. Resume in a network-capable Android SDK/Gradle workspace; see current HANDOFF. 0.8.5 remains live.
