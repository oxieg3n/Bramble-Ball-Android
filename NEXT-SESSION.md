# Local Codex CLI starting prompt

Open the extracted Bramble Ball project at its root. Paste the following prompt into Codex.

> Read AUDIO.md, AGENTS.md, START-HERE.md, GAME-DESIGN.md, VERIFICATION.md and android/README.md. This is Bramble Ball 0.7.2, an offline Android game with a nine-round Gauntlet, a three-round Sprint and Endless. Inspect the source and working tree. Preserve current work, playable previews and local profiles.
>
> Read the 0.7.2 verification section for the volume, movement, clearance, controller, arsenal, sound and migration checks. From the root, run `python assemble.py` and compare Bramble-Ball.html with android/app/src/main/assets/index.html byte for byte. Run `node checks/simtest.js`, `node checks/expansion.js`, `node checks/gauntlet.js`, `node checks/campaign.js` and `node checks/forge.js`. Use Playwright and Chromium for `node checks/browser.cjs`, `node checks/ink.cjs`, `node checks/run.cjs`, `node checks/throne.cjs`, `node checks/opening.cjs`, `node checks/soundperf.cjs` and `node checks/volume.cjs`. Set CHROME to your browser executable if needed. With the previous HTML available, run `node checks/upgrade.cjs old.html Bramble-Ball.html`.
>
> Build the separate Android Studio debug edition following android/README.md. Check its version, signature, permissions and embedded game. For an in-place upgrade test, use the signed 0.7.1 and 0.7.2 previews on an authorized disposable profile. Leave a 0.7.1 run at a pit stop before updating. Compare rank, scrap, mission clears, purchases, all three layouts and specialists. Verify that the old run resumes in its original mode with the saved rig, health, cards and crew.
>
> Use a gamepad to drive the entire arc and aim at a moving rival. Confirm the camera stays fixed, the decks stay apart and disconnect pauses the battle. Check the Ammo Orc and Quick Reload. In airplane mode, exercise Quick Battle, Sentinel and The Hive. Check Workshop dragging, Relay placement, lane selection, Field Roster, multitouch, crystal deliveries, draft cards, contractions and app pause. Compare a phone and a tablet for warning visibility, control spacing and frame pacing. Check that returning home restores the original arena.
>
> Play a fresh Gauntlet. Verify all three acts, each zone's opponents and returning rivals. Check Grindmaw's Redline and Raid, Scrap Butcher's Hook and Cleave, and Gorruk's Gravity and Stampede before and after enrage. Confirm that collector HP changes from spike impacts and crew XP comes from deliveries.
>
> At a pit stop compare health, carried upgrades and the automatic repair. Buy from Sprocket, restart and check that stock, cost and effects persisted once. Try the crate, loan mount, reroll and a legendary fusion. Check the Legends book and ensure temporary waves stay out of the permanent crew. Reload while a relic selection is pending and confirm that choosing it once advances the run without repeating a boss reward.
>
> Test Pause → Resume, then Save & Exit. Switch Workshop rigs and play a quick match before returning. Confirm that the checkpoint restarts the round with the original equipment. Check defeat and confirmed End Run in separate runs. Prior rewards should survive. Claim the crown and enter Endless. Verify that round 10 starts in Toxic Wasteland with the crowned crew, that run totals reset and that the cycle repeats after round 15.
>
> Fix confirmed defects, add focused regressions and rerun affected checks. Keep the APK and a short report of observed results together. Record what remains untested, including device-specific behavior. Keep work local. Do not publish, push to a remote, change signing ownership, add network access or wipe app data.

## Handoff if interrupted

Record the last verified baseline, changed paths, revision if tracked, exact build and test commands, outcomes and artifact hashes. Include device model, WebView version, frame times and steps to reproduce problems when available. Identify the next unfinished check. Exclude signing credentials and personal identifiers. Review local changes before continuing.
