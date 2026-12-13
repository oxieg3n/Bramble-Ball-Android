# Bramble Ball engineering guide

This is the standalone 0.5.0 source snapshot. Start with `START-HERE.md`, `GAME-DESIGN.md`, `VERIFICATION.md` and `android/README.md`. Let the owner choose their workspace and repository. Inspect local changes before editing.

## Boundaries

- Keep play offline, with bots, local saves and bundled art and fonts. The Android manifest declares no permissions. Keep the game free of logins, analytics, ads and remote requests.
- Preserve the over-collector perspective, one central spike and the shrinking arena. Only the spike can cost a collector HP. A breach can jam it. Crew XP comes from delivered crystals. Keep that XP, run currency and permanent rewards separate.
- Keep artwork and names original. Retain the bundled font and Gradle wrapper licenses. Keep credentials and private signing files outside the source archive.
- Test migrations with disposable profiles. Preserve the `thornshift.profile.1` local storage key, the `.preGrid` backup for legacy layouts, all three rigs, purchases, mission progress and the active run. Never erase the owner's saved data.
- Bramble Ball is the public name. Preserve the preview ID `com.oxieg3n.thornshift.preview`, existing signing identity, origin `https://appassets.androidplatform.net/` and window event `thornshiftpause`. Android Studio uses `com.oxieg3n.thornshift` with its own data. The 0.5.0 preview uses version code 5.

## Code map

All JavaScript paths below are relative to `game/`. The order in `assemble.py` determines which globals are available.

| Path | Responsibility | Regression check |
| --- | --- | --- |
| `sim.js` | Seeded `ThornSim` physics, crews, cards, zones, bosses and rival effects | Run the simulation, expansion, Gauntlet and campaign checks |
| `forge.js` | `PitSim` extends `ThornSim` for run fights. It handles legendary recipes, relic effects, Quick Hands and rerolls | Exercise all six recipes and nine relics in `checks/forge.js` |
| `career.js`, `workshop.js` | Permanent profile, rewards, missions, grid validation, rig copies and Field Roster | Compare all rigs and unlocks after a reload |
| `run.js` | Run creation, checkpoint validation, migration, pit choices, rivals, banking and Endless | Exercise every phase and check rewards before and after reload |
| `posters.js` | Act previews, pit stops, relic choices and the Legends book | Inspect all three acts, both recipe pages and the crown choice |
| `market.js` | Sprocket's Scrap Truck, prices, stock, purchase limits and the seeded crate | Reload after a purchase and check the balance, gear and sold items |
| `arena.js`, `paint.js`, `press.js`, `model.js` | Camera, aim projection, cached scenery, collector models and effects | Check every zone, contraction, resize and return home |
| `units.js`, `grindmaw.js`, `conquerors.js` | Crew variants, rivals and boss portraits | Inspect both phases of all three bosses and the legendary forms |
| `menus.js`, `play.js` | Navigation, HUD, input, audio, pause and the frame loop | Test simultaneous touches, lifecycle and unclipped warnings |

Keep simulation independent of rendering, storage and audio. The game calls `sim.step(1/120, {aim, fire, active})`, drains the events queue and routes draft picks through `sim.choose(index)`. Reproduce balance issues with a seed, rig, inputs and card choices. Keep art randomness separate. The sky and floor cache follow `sim.zone` and viewport changes. Keep the floor aligned with the camera while the ring shrinks.

## Run and save contract

- Stage 0 covers Quick Battle and missions. Sprint covers stages 1–3. The main campaign has three acts of three rounds. Grindmaw, Scrap Butcher and Gorruk occupy seat `sim.byId[2]` in zones 3, 6 and 9. Use `bossKey`, `warning`, `power` and `enraged` to draw their cues.
- Preserve the absolute round in `sim.stage`. Endless starts at 10 and cycles through zones 4–9. Keep `zoneOf(stage)` in sync with `sim.zone`. Save the current Endless seed in `endSeed` so retries keep the same setup.
- `profile.gauntlet` holds one active run. `openRun()` copies a 0.4.0 version 1 checkpoint into a version 2 Sprint, retaining the original three seeds, equipment and progress. Starting a quick match, completing a mission or editing a Workshop rig must leave that checkpoint intact.
- `ready` restores the opening of the current round. `pit` resumes shopping and perk selection after repairs. `relic` resumes the pending boss choice. An ordinary pause keeps the live fight in memory. Keep projectiles, field units, loose crystals and input out of saves.
- `sim.crewState()` is a detached snapshot of permanent crew, level, progress, health, deck and perks. Preserve the saved roster through JSON round trips. Apply automatic repairs and each Pit Armor gain once. The next simulation rebuilds bonuses from the copied rig, perks, deck and relics. Temporary waves must stay out of the permanent roster.
- Store bolts, cores, rerolls, shop purchases and relics in the run. Apply a loan mount to a copy of the run kit for one round. A shop transaction saves its cost, effect and sold status together. The recipe table and relic list come from `PitSim.recipes` and `PitSim.relics`. Only a valid legendary pick spends its core.
- `resolveMatch()` and `complete()` bank each finished round once. Preserve Sprint, campaign and Endless records, discoveries and rival history. Knockout and confirmed End Run clear the active checkpoint. Previously banked rewards survive. Claiming the ninth-round crown preserves a detached `profile.throne` for Endless. Starting Endless resets run totals and leaves the crowned crew available.

## Rebuild and verify

Edit source files only. When working in parallel, reserve both generated pages and APK packaging for the integrator. From the project root use Python 3.9 or newer, then compare the two generated pages byte for byte. The five simulation suites use Node without external packages.

```sh
python assemble.py
python -c "from pathlib import Path as P; assert P('Bramble-Ball.html').read_bytes() == P('android/app/src/main/assets/index.html').read_bytes()"
node checks/simtest.js
node checks/expansion.js
node checks/gauntlet.js
node checks/campaign.js
node checks/forge.js
```

The browser checks need Playwright and Chromium. Run these against the newly assembled page. If Playwright uses a separate browser, set `CHROME` to the executable path. For example, run `CHROME=/path/to/chromium node checks/throne.cjs` in a POSIX shell. In PowerShell set `$env:CHROME = 'C:\path\to\chrome.exe'` before the commands.

```sh
node checks/browser.cjs
node checks/ink.cjs
node checks/run.cjs
node checks/throne.cjs
```

With the earlier HTML page available, run `node checks/upgrade.cjs old.html Bramble-Ball.html`. To verify both saved checkpoint types from 0.4.0, also run `node checks/sprint-upgrade.cjs old-0.4.0.html Bramble-Ball.html`. Follow `android/README.md` for the Java WebView build and device checklist. Verify the packaged `assets/index.html` matches the standalone page. Check the APK's version, ID, certificate and permissions. Confirm actual update behavior on a disposable Android profile with the two compatible signed previews. Report which checks ran and any untested device behavior.
