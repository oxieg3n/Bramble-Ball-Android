# Bramble Ball — current handoff

Last updated: 2026-12-14. This file is the current continuation record. Read it before changing code, and update it after every meaningful milestone and before the conversation ends. Do not rely on the previous chat transcript as proof of publication.

## Owner's approved goal
Finish the Android startup updater using this public GitHub repository. On launch, check the fixed update feed, automatically download a newer compatible signed APK, and hand installation to Android. Preserve saves and offline play. The update screen uses original Bramble Ball ork artwork with an ork carrying a crystal across the bottom in step with the real download percentage. Keep this handoff on GitHub with completed changes, pending work, blockers, evidence and the next action.

## Verified state at this checkpoint
- Public repository: `oxieg3n/Bramble-Ball-Android`, default branch `main`.
- At recovery, main was `8daaa28f4a1581b5a0038e73d78134b63e34dc0f` (0.7.2). No GitHub Releases or Actions runs existed. The prior conversation's “publishing” messages did not prove a release.
- Recovered local source includes 0.8.0 audio, 0.8.1 controls and the complete 0.8.2 updater. Its local branch is `github-startup-updates-0.8.2`; HEAD is the 0.8.1 commit `3d7ebad`, with the 0.8.2 work not yet committed.
- Most source blobs already exist in GitHub object storage, but are not attached to main. The final inventory contains 339 files; 336 blobs are accounted for. The remaining entries are the signed APK, update channel README and latest.json.
- Signed candidate: `Bramble-Ball-0.8.2-Control-Test.apk`, 40,145,471 bytes, SHA-256 `06369ea3615ade10231e901bc7e854d09e1eabe0937c4fbebba105876a530a21`.
- Package `com.oxieg3n.brambleball.controltest`; label `Bramble Ball Test`; versionName `0.8.2`; versionCode `12`; minSdk 26; targetSdk 36.
- APK v2/v3 signatures verified against the actual 0.8.1 Control Test signing certificate. Its HTML and artwork match the tested source.
- NOT YET PUBLISHED at this checkpoint. Do not activate the feed until the public APK is reachable and verified.

## Completed implementation recovered
- Native startup update coordinator, bounded HTTPS client, strict feed/version/package/URL policy, byte/size/SHA-256/signing certificate validation, cancellation, offline fallback and Play now.
- PackageInstaller session flow, install-source permission handling, installer callback receiver, package replacement receiver and reopen notification fallback.
- Original update background and animated crystal-carrying ork progress view; progress uses downloaded bytes.
- Android 16 Back handling and existing pause/lifecycle behavior preserved.
- Build, signing-identity and feed-preparation helper scripts, native unit tests and documentation.

## Validation evidence
- Prior recovered verification: 13 simulation/event suites and 16 Chromium/browser suites passed, including two disposable-profile upgrades from actual 0.8.0 APK HTML.
- Native policy: 8 groups; HTTP: 5 groups; installer helper: 38 checks. Native sources/tests match the recorded tested hashes.
- Current publisher/signing helper rerun: 12 feed-preparation tests and 3 signing-guard tests passed.
- Both assembled pages: 49,145,069 bytes, SHA-256 `b9c2f62d0b2b610545dac3e176f48f35c87f702d31178480eecce7f1fec0027a`.
- No physical Android device or emulator was used. Real Android installer UI, permission settings, installation callbacks, restart behavior and physical controller operation remain unverified.

## Next bounded actions
1. Commit recovered source and this handoff to GitHub, preserving current remote changes. Use the final source inventory, never the whole old blob map.
2. Publish the signed candidate without including signing secrets or WAV masters; verify public bytes, package/version and certificate.
3. Publish `updates/control-test/latest.json` only after the APK is available. Record immutable source/release references and resulting feed URL here.
4. Deliver the one-time updater-enabled APK and the clean advertisement background.
5. Device-test 0.8.1 to 0.8.2 and then a future higher-version in-app update using a disposable profile or the owner's explicit device approval. Record observations separately from automated tests.

## Blockers and practical constraints
- Publishing was interrupted before a tree/commit/ref update and APK publication. This is the current work item, not an APK build failure.
- The GitHub connector exposes Git blob/tree/commit writes but no direct Release asset upload. Complete the supported publishing route and document any actual capability failure.
- A normal Android installation can require install permission, confirmation and a tap to reopen. Do not promise a silent install or guaranteed automatic relaunch.
- The original `com.oxieg3n.thornshift.preview` signing key is unavailable. This release updates the 0.8.1 Control Test identity only.
- Do not uninstall or clear data to update. Preserve `thornshift.profile.1` and the `https://appassets.androidplatform.net/` origin.
- Version code 12 belongs to this exact candidate. Future shipped updates must use a greater code and the same signing identity.

## Recovery references (temporary workspace; GitHub is the durable source)
- Recovered project: `/workspace/scratch/fedf6b7128ee/bramble-ball`.
- Candidate APK and clean background: `/workspace/scratch/fedf6b7128ee/delivery/`.
- Upload maps and final inventory: `/workspace/scratch/fedf6b7128ee/publication/`.
- Test logs and source hash ledger: `/workspace/scratch/fedf6b7128ee/verification/`.
- Earlier known-compatible APK: `/workspace/scratch/97a9cf817534/build/signed/Bramble-Ball-0.8.1-Control-Test.apk`.
- Private signing files remain outside the public repository. Never upload `SIGNING-RECOVERY.md`, keystores, keys, passwords, user records or WAV masters.

## Session change log
- 2026-12-14 continuation: recovered source and release records; compared live GitHub state; independently reverified signed APK and test/source hashes; created this handoff before resuming publication.
