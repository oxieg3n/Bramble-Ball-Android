# Blockers

| ID | State | Impact / next action |
|---|---|---|
| B-01 | Open, P0 | Exact 0.8.2 source, 339-entry mapping, signed APK, artwork and logs are recorded in prior handoff but absent from current accessible workspace/Library results. Recover original authorized workspace or exported files; unattached Git objects cannot be reconstructed from a count. Do not publish partial tree. |
| B-02 | Open, P0 | Original preview signer unavailable. 0.8.1 Control Test uses different ID/key; it cannot update the original 0.8.0 preview or automatically share its saves. Preserve original app; owner retains Control Test signing backup privately. No uninstall or clear-data workaround. |
| B-03 | Open, P0 | Connector supports Git object writes, not direct Release asset upload; local sandbox cannot resolve GitHub DNS. Need authorized GitHub UI/CLI/API workflow or other supported publishing route with actual bytes. Do not publish feed prematurely. |
| B-04 | Open, P1 | No physical Android or emulator in current audit; actual install permission, user confirmation, package replacement, restart/reopen, save retention, controller and performance remain unverified. |
| B-05 | Open, P1 | Current audit has Node/Chromium but no Node Playwright module or apksigner. Earlier browser/native signing records are historical only. Install approved pinned tooling on a capable environment before full regression. |
| B-06 | Open, P1 | Website URL https://games.oxieg3n.com/BrambleBall could not be retrieved by web check. Verify deployment and download target; prior website/media kits are not evidence of live hosting. |
| B-07 | Open, P2 | Play account/organization verification and channel policy. New personal accounts subject to 12 testers/14 days requirement; organization verification involves D-U-N-S when applicable. Paid registration alone is not a waiver. Play build must exclude self-updating APK installer; use Play-managed updates. |
| B-08 | Open, P1 | Review rights/redistribution clearance of bundled recordings and artwork before public audio asset publication. Preserve masters privately; never upload signing-recovery documents or secrets. |

Do not close blockers without evidence. User action is required only where owner-controlled files, signing, account verification, release permission or physical device access are needed. See TASKS.

2026-12-14 follow-up: B-01 still open after Library, previous conversation, GitHub release/artifact and current workspace checks. New read-only scanner can identify exact candidate bytes and source/inventory leads in the original authorized workspace or owner backups; no match in current runtime. No blocker closed. B-03 and B-04 remain; no publishing or device access in this checkpoint.

## Reconstruction update
B-01 superseded by owner decision to reconstruct 0.8.3, not recovered. B-02 remains for original preview; Control Test key must be verified securely. B-03 through B-08 remain. B-09 (P0): current runtime lacks Android SDK platform 36, Build Tools 35.0.0/apksigner and device; local GitHub DNS unavailable. Build in capable environment for BB-013. Public overlay and private integrated backup exist; no signed APK or feed.

## BB-013 resumed (2026-12-14)
Control Test key/certificate and original 0.8.1 APK v2/v3 signatures independently verified against the recorded certificate; no Control Test signing-material blocker remains. Original preview B-02 still applies. B-09 is being resolved: recovered Platform 36 rev 2 and Build Tools 35.0.0, official dependency downloads and Git clone now work; full build/lint still pending. B-03 no longer has the observed local Git/DNS limitation, but public release asset upload/verification is not attempted or inferred. B-04 device access and B-08 redistribution review remain open. Historical environment statements above are scoped to their earlier checkpoints.
