# Blockers

## Current BB-017 blockers

- B-09 reopened for current runtime only: verified 0.8.6 source is ready; Android SDK Platform 36/Build Tools 35.0.0, Gradle executable/cache absent, local GitHub DNS and Gradle checksum download unavailable. No APK produced, no signer opened, no native build/lint. Restore capable secure build environment and existing key; prior BB-016 build/signing success remains valid.
- B-05: browser tests could not navigate due to administrator policy, both file URL and intercepted appassets test origin. Run affected browser and full combat audio peak/listening tests in a capable environment. Music-only headroom and Node tests passed; no claim of mixed/device clipping results.
- B-03 remains resolved for current live 0.8.5. 0.8.6 has not been signed or published. No feed change. B-04 owner reports 0.8.5 worked great; detailed device/save/failure cases still open.

| ID | State | Impact / next action |
|---|---|---|
| B-01 | Superseded by D-013 | Owner selected 0.8.3 reconstruction; exact historical 0.8.2 recovery is not a current build prerequisite. Code 12 remains reserved. |
| B-02 | Open, P0 | Original preview signer unavailable. 0.8.1 Control Test uses different ID/key; it cannot update the original 0.8.0 preview or automatically share its saves. Preserve original app; owner retains Control Test signing backup privately. No uninstall or clear-data workaround. |
| B-03 | Resolved for Control Test 0.8.4 and 0.8.5 | Both approved assets publicly verified; latest code 15 has 28/28 public APK and 17/17 actual feed/policy checks. Exact release/feed IDs in HANDOFF. Website/Play remain separate. |
| B-04 | Partially resolved by owner report; detailed checks open, P1 | Owner reports successful 0.8.3→0.8.4 in-app upgrade. No independent device observation, device/Android/WebView details, exact permission/confirmation/reopen flow, save-retention comparison or broader failure/controller/performance results were supplied. Retain these remaining checks. |
| B-05 | Partially resolved | Actual apksigner/package verification completed in BB-013. New browser and device regressions remain unrun; historical browser timing/audio observations are not new device evidence. |
| B-06 | Open, P1 | Website URL https://games.oxieg3n.com/BrambleBall could not be retrieved by web check. Verify deployment and download target; prior website/media kits are not evidence of live hosting. |
| B-07 | Open, P2 | Play account/organization verification and channel policy. New personal accounts subject to 12 testers/14 days requirement; organization verification involves D-U-N-S when applicable. Paid registration alone is not a waiver. Play build must exclude self-updating APK installer; use Play-managed updates. |
| B-08 | Closed for bundled APK assets, 2026-12-14 | The owner confirmed that the artwork and audio are 100% original creations of theirs and cleared for distribution, authorizing the prepared 0.8.4 Control Test APK publication (D-017). Full source archives, audio masters, signing material and private recovery records remain private. |

## Historical initial BB-016 scope and evidence limits

The owner reports successful 0.8.3→0.8.4 updating and requests an in-game ork appearance for the progress runner. BB-016 is in progress on `update-runner-0.8.5`, planned 0.8.5/code 15. Existing original Runner atlas/index is available; this initial documentation checkpoint does not establish renderer completion, build success or a new APK/release. Those are the next implementation/verification steps. No new signing identity, save reset or repeat asset-ownership question is required. B-03/B-08 remain resolved for their documented 0.8.4 scope; B-04 retains the specific unverified device/save/failure results above. Earlier checkpoints below are historical.

Do not close blockers without evidence. User action is required only where owner-controlled files, signing, account verification, release permission or physical device access are needed. See TASKS.

2026-12-14 follow-up: B-01 still open after Library, previous conversation, GitHub release/artifact and current workspace checks. New read-only scanner can identify exact candidate bytes and source/inventory leads in the original authorized workspace or owner backups; no match in current runtime. No blocker closed. B-03 and B-04 remain; no publishing or device access in this checkpoint.

## Reconstruction update
B-01 superseded by owner decision to reconstruct 0.8.3, not recovered. B-02 remains for original preview; Control Test key must be verified securely. B-03 through B-08 remain. B-09 (P0): current runtime lacks Android SDK platform 36, Build Tools 35.0.0/apksigner and device; local GitHub DNS unavailable. Build in capable environment for BB-013. Public overlay and private integrated backup exist; no signed APK or feed.

## BB-013 resumed (2026-12-14)
Control Test key/certificate and original 0.8.1 APK v2/v3 signatures independently verified against the recorded certificate; no Control Test signing-material blocker remains. Original preview B-02 still applies. B-09 is being resolved: recovered Platform 36 rev 2 and Build Tools 35.0.0, official dependency downloads and Git clone now work; full build/lint still pending. B-03 no longer has the observed local Git/DNS limitation, but public release asset upload/verification is not attempted or inferred. B-04 device access and B-08 redistribution review remain open. Historical environment statements above are scoped to their earlier checkpoints.

## Historical BB-013 disposition
B-09 **resolved for build/signing/lint**: both fresh Linux release variants pass with verified JDK/Gradle/SDK pins and verified Control Test key; 47 independent artifact checks pass. B-02 remains only for original preview identity, B-04 remains for device validation, B-03 for public publication verification, B-06 website, B-07 Play and B-08 redistribution clearance. Control Test compilation/signing is no longer blocked. The earlier environment/recovery paragraphs are historical evidence, not current blockers. Next work is BB-014; no owner-data deletion or signer replacement is needed.

## Historical BB-014 preparation (2026-12-14)
- B-03: connector synchronizes code/memory but has no Release creation/upload operation; no existing workflow. Authenticated GitHub release form is available; upload remains pending. Prepared 0.8.4 APK is signed and private; no feed activated. Resume with authorized upload access, independently verify public bytes, activate feed last.
- B-04: owner reports successful 0.8.3 installation. This is partial reported evidence; hardware/Android/WebView details, saved-state retention and in-app 0.8.3→0.8.4 remain unverified.
- B-08: closed for the bundled artwork and audio in the prepared 0.8.4 APK by the owner's explicit distribution clearance on 2026-12-14 (D-017). Private source archives, masters and signing material remain private.
- B-09 remains resolved: fresh runtime toolchain restored and both 0.8.4 release/lint builds pass. A concurrent Gradle cache-lock failure was resolved by sequential build, not by changing source or disabling validation. Existing Control Test signer recovered and verified; original-preview B-02 remains separate.

## Historical owner publication authorization (2026-12-14)

The owner confirmed the originality and distribution clearance of the bundled artwork and audio in response to the 0.8.4 publication question. This closes B-08 for the APK and supersedes earlier open-rights entries above. The next action is authenticated GitHub release upload of the existing signed 0.8.4 APK, followed by independent public byte verification and feed activation last. This permission record does not establish an upload, live feed or successful device update. B-03 and the remaining device checks stay open until those results are observed.

## Historical live delivery before owner result (2026-12-14)
B-03 is resolved for the public 0.8.4 asset and active feed. B-08 is closed by the owner's originality/distribution confirmation in D-017. B-04 still needs actual device installation, reopening, saved-state retention and broader Android/controller results. B-06 website and B-07 Play remain open. Earlier upload/sign-in/feed-pending entries above are historical and superseded by this checkpoint.

## Current BB-016 disposition
0.8.5 original Runner implementation, builds/lint, same-signer APK, public delivery/feed, source backup and handoff are complete. B-03 remains resolved; B-08 original-asset clearance remains closed; B-09 toolchain remains resolved. B-04 now has owner-reported 0.8.3→0.8.4 success, while physical 0.8.5 appearance and detailed device/save/failure results remain pending. No publication or build blocker remains for this delivered update. Website/Play/original-preview identity limitations are unchanged.
