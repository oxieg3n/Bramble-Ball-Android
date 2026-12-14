# Decisions

- D-001 (owner, concept): Crossfire-inspired central spike, rival collectors, roguelike runs, character progression/customization. Only spike can cost collector HP; delivered crystals alone earn crew XP. Separate permanent and run currency. Preserve original world/characters.
- D-002 (owner, 0.7.0): Move collectors and rivals; fixed camera behind center of player's 90° arc; no overlap of collectors or crew. Keep boss warnings readable and fair.
- D-003 (owner, 0.7.1): Optimize match startup without changing game simulation; cached art/staggered audio. Owner reported major improvement. Browser benchmark is not on-device FPS.
- D-004 (owner, 0.7.2): Pause sliders for music and effects separately, persist choices; battle music louder, menu unchanged. Master mute retains individual values.
- D-005 (owner, 0.8.0): Integrate all 212 supplied WAV recordings; compress to Ogg Opus and bundle offline; do not publish masters or assume redistribution rights.
- D-006 (owner, 0.8.1): All firing tracks ball; movement changes angle, no manual right-stick/arena aim. Maintain controller/touch/keyboard paths and lifecycle input reset.
- D-007 (technical, compatibility): Stable origin https://appassets.androidplatform.net/ and thornshift.profile.1; preserve all rigs, checkpoint, purchases, rank, scrap, volumes, legacy .preGrid backup and event thornshiftpause. Original preview and Control Test cannot share app data by default. Never wipe saves.
- D-008 (owner, 0.8.2): Startup automatically checks fixed public GitHub source, downloads newer compatible package, verifies it, invokes installation and reopens when platform allows. Native network only; game remains offline. Android may ask for permission/confirmation/reopen; fallback is explicit.
- D-009 (owner, 0.8.2): Original ork-themed Bramble Ball background; bottom progress runner holds crystal and travels left 0% to right 100% based on real downloaded bytes. Clean image for ads. Preserve prior artwork rather than reinvent.
- D-010 (technical, safety): Verify strict HTTPS endpoint, version code monotonicity, exact package, size, SHA-256, signing identity; abort on mismatch. Publish asset first, feed last. No cleartext, arbitrary URL or native bridge to web game.
- D-011 (owner, 2026-12-14): OPPS v1.0 in existing public repository; memory synchronized each meaningful checkpoint. No separate documentation repository, no credentials or private operational records. No release just for documentation.
- D-012 (technical recommendation, pending owner/store approval): Separate direct APK update channel and Play-managed channel to satisfy Play permissions policies; choose permanent store ID/signing before submission. No claim of store publication.

- D-013 (owner, 2026-12-14): Reconstruct updater from verified 0.8.1 as 0.8.3/code 13 rather than recover lost 0.8.2. Code 12 reserved.
- D-014 (technical): Preserve game bytes; opt-in direct channel via `-PcontrolTest=true` and separate default offline build; Android-confirmed installation, optional reopen notification/manual reopen; existing Scrapjaw art and native byte-positioned runner as replacement, not original lost art. Full game archive private until clearance; public reproducible overlay references exact owner archive.
