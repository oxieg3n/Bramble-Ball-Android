# Bramble Ball audio

## BB-018 | Google Play candidate 0.8.7 (17) | 2027-01-01

**Current on this branch.** Use the [Play build guide](PLAY.md) and [BB-018 verification](.project/evidence/BB-018.md). The signed bundle was built and tested locally. Owner upload to internal testing is pending. The Play app installs separately. Keep the former installation and saves. A real legacy export requires an original-signer helper. Private audio restoration is required before assembly.

The earlier distribution and build instructions below describe historical versions. Preserve the live code 16 feed and releases. Do not publish or activate a GitHub updater for this branch.


The first audio pack consists of 22 recordings supplied as 48 kHz, 16-bit PCM WAV sources. The release uses Ogg Opus copies, preserving stereo on music and results and mono on positional effects. The assembler embeds the compressed bytes directly in the HTML document. Playback requires a first tap or keypress. It makes no external requests.

The 0.7.0 arsenal reuses the 22 original recordings with pitch changes and short synthesized accents. Arc Coil, Flame Jet, poison impacts, crate pickup and delivery have their own mixes. Stereo placement follows world X in the fixed view. The supply delivery cue is separate from crystal banking.

In 0.7.1 the first tap starts the audio context and prioritizes menu, shot and warning sounds. The loader yields between batches of four effects and every 128 KiB of encoded music. It drops obsolete music requests before native decoding if the player changes screens. Run `node checks/soundperf.cjs` to verify the decoded bytes for all recordings and the cancellation path.

## Pause controls in 0.7.2

The mixer has two gain nodes before the existing master and limiter. Music controls the three loops. Sound Effects controls positional cues, UI taps, win and loss recordings, boss warnings and synthesized accents. `profile.musicVolume` and `profile.effectsVolume` are optional integer percentages. Missing or malformed values use 100. A normal read of an older profile adds neither field. `profile.sound` remains the master switch.

The menu gain stays at 0.31. Regular and boss battles use 0.38, up from 0.24, a 3.99 dB increase. The music falls to 0.105 during boss warnings, card picks and result cues. The Music slider multiplies all these values, including the reduced level.

Pausing stops the loop and retains its playback position. Releasing a slider or changing it on a controller plays a short independent sample when the audio is ready. A music sample uses the current decoded track. The preview never starts a download or an extra music decode. Muting, leaving pause and backgrounding stop previews.

## Recording assignments

| Use | Recording names without the extension |
| --- | --- |
| Menus, map, Workshop, pit and results | `music_title` |
| Quick Battle and ordinary arena fights | `music_scrapjaw` |
| Campaign bosses, Sprint boss, Endless bosses, Sentinel and The Hive | `music_grindmaw` |
| End of a fight | `win`, `loss` |
| Collector | `shot_pulse`, `active_burst` |
| Projectile contact, rail and guard or shield saves | `spike_hit`, `spike_rail`, `shield_block` |
| Rival hit, home hit and elimination | `goal_enemy`, `goal_home`, `rig_ko` |
| Minion damage and defeat | `orc_hit`, `orc_down` |
| Pile drop, allied pickup, delivery to your collector, level up | `crystal_drop`, `crystal_pickup`, `crystal_bank`, `crew_level` |
| All eight boss powers | `boss_warning` |
| Menu actions, equipment and reload accents | `ui_tap`, `ui_confirm` |

Only the three music recordings loop. The mixer holds a single decoded music track and the short clips. During card selection, boss warnings and result sounds the music drops in volume. Pausing stops the track and saves its position in memory. The warning follows the boss timer so a draft or pause can interrupt it. A returning player resumes with a touch or keypress. The speaker toggle still uses the profile’s existing sound setting.

Short synthesized accents support reloads, non-Burst powers, boss releases, rage and Furnace Heart. A 14-voice limit, cue priorities and minimum retrigger intervals keep volleys and waves from covering up scoring and warning sounds. Positional sounds pan across the arena. Playback never reads from or advances the random sequence used by the simulation.

## Replacing recordings

Use a folder containing exactly one WAV for each name above. Subfolders are fine. The root `audio/` directory is ignored by Git. Keep personal exports and the original WAVs there. Keep the boss warning at 1.5 seconds and export each music track with a clean loop boundary. For the optional conversion step, install FFmpeg with libopus support.

```sh
python audio_import.py audio
python assemble.py
node checks/audio-events.js
node checks/audio.cjs
node checks/volume.cjs
node checks/reload.js
node checks/reload.cjs
```

The browser tests need Playwright and a local Chromium browser. Set `CHROME` if needed. If replacing a loop with a track of a different length, update the expected durations in the playback test after checking the new recording. Check the actual loop seam on the target phone.
