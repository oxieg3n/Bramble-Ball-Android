# Bramble Ball • Game design and balance notes

**Revision 0.7.2** • Solo, offline, landscape Android. Quick Battle offers a four-way fight. Missions offer eight individual challenges. Gauntlet gives you a nine-round campaign, a shorter Sprint and an Endless mode for the crew that took the crown.

## Scrapjaw Pit

The visual reference is a high-contrast action comic. The stadium is built from scrap girders, sunlit cranes, chimney smoke and a grandstand full of orcs. The captain wears a battered turquoise helmet. The ball has a rotating spiked rim and a tusked face that stays legible as it rolls. The oversized teeth, checkered paint and caution stripes recur on the collector and crew.

The independently drawn arena, projected collector and moving crew use the same coordinates as the simulation. The full-color captain illustration appears on the cover and in cropped comic panels at the countdown, during dangerous rallies and at level-up. A returning rival gets extra time on the countdown to announce the grudge. Knockouts, blocks and rebounds produce brief impact words. Crew reactions on the score sheet depend on your starting specialist and the result.

The brushed lettering, panels, halftone tiles, clan insignia and hazard stripes live in game/press.js. The original AI-generated captain illustration is bundled at game/art/scrapjaw.webp. The cover text, gameplay and controls are rendered at runtime. The arena skyline and portraits are cached. The posters and duels use the boss illustrations in game/grindmaw.js and game/conquerors.js. Sprocket’s truck is drawn in game/market.js. All art loads locally.

## Decisions the player makes

There are three urgent targets at once. An approaching spike threatens the collector. Enemy couriers can deny your next upgrade. A lane that is about to break through can silence a rival just long enough for a goal. Holding Track handles the basic return. Manual aim, lane focus and active timing let the player choose which threat to address.

Consider a fallen mechanical hunter carrying four crystals. A normal wave orc drops one, its mechanical form adds one and the cargo adds four. A single pile of six appears where it died. Either crew can recover that pile. If a friendly scout grabs it, the player can keep shooting the ball or clear the scout’s return path. No card is earned until the load reaches home.

## Reload timing

The player has one magazine across all manual launchers. Each Pulse adds 16 charges, each Repeater adds 24 and each Hammer adds 8. Venom adds 5 and Frost adds 10. One firing mount spends a single charge, even for a three-projectile Scatter fan. When more than one launcher fires on the last tick, the entire volley completes. Haste and Relays accelerate consumption as well as fire rate. Sentries run independently.

An empty magazine triggers a 1.5-second reload. Tap Reload or press R to refill a partial magazine early. An ongoing refill ignores further requests. A jam and reload can overlap. Both must end before a manual launcher can fire. Shields, powers and army actions continue to work. Pauses, drafts and arena contraction freeze the timer. Each new round or restarted round begins full. Bots retain their existing burst timings.

With the starter rig the first uninterrupted magazine lasts 408 ticks at 120 Hz. A controlled minute of continuous fire without outside interference produced 496 shots. The previous unlimited schedule produced 673.

## Arena rules

- The camera stays above and behind the center of your starting arc. Collector travel never changes the projection. At a knockout the view adjusts to the new ring size. A projected 3D board and dimensional launcher forms use the same perspective mapping as aiming. The orcs are illustrated sprites, with small, armored and mechanical variants. The ball travels on a plane.
- Four-way starts with three rivals around a radius of 12. The first knockout brings the radius to 10, then 8.5. Contraction takes 1.15 seconds. Surviving bots take new rail centers, the player keeps their angle, the ball moves to center and unbanked crystals move with the floor.
- Standard collectors start with four HP. Starter Plating adds one and each Hull plate adds one. Each goal costs one HP. Loose shots clear orcs and propel the ball. A common rail bounces the ball. A fresh shield on the correct mount intercepts once and takes 12 seconds to recharge.
- A long rally overloads the spike, bypassing guards, shields and Iron Jaw. If the rally continues, the spike turns toward an opponent near its heading. Burst can still redirect it. Overload and the forced turn start at 6 and 14 seconds in Quick Battle, Missions and Act 1. They start at 5 and 12 seconds in rounds 4–5, then 4.25 and 10.5 seconds in rounds 6–9. The corresponding timings repeat in Endless.
- Every pair of collectors shares a route. Four crews create six total lanes, three belonging to you. With three crews, yours has two. A duel has three lanes, including two curved flanks. The first wave starts at 1.5 seconds and repeats every six seconds. A standard route supports up to two wave orcs per team. Focus adds one slot and a living War Marshal can add another.
- A breach sacrifices the runner and jams the affected collector for one second, or two with Gate crash. The Armored Battle Mammoth can extend the jam to 2.8 seconds. An ordinary jam starts a 3.5-second protection window. A breach grants no immediate goal or crew XP.
- If you fall with multiple enemies left, they keep playing to the last collector. Your counters stop at knockout. **Skip** fast-forwards through the remaining fight.

## Moving collectors and contact

The player travels at up to 0.61 radians per second. Each seat has a quarter-circle rail. Rival crews estimate the spike position, aim for a line through it to an opposing gate and occasionally dodge incoming shots. Veterans react more often. Enraged bosses move faster and all bosses brace during a warning. Cleave faces the moving player. Hook targets a flank relative to the player’s current orientation.

Each moving deck reserves a half-angle of `atan2(3.72, R - 2.12)`. This covers the front corners of a 7.14 by 3.28 deck plus a bumper. The arcs occupied by the narrower scoring strips are disjoint. Bots yield toward their own rail centers when the player needs clearance. The lane endpoints, shield columns, returns and scoring zones follow the moving rigs. Footprint separation also runs after simultaneous deployments, growth, fusions and contraction.

## Gauntlet

Choose a rig and starting specialist in Workshop and Army. **Gauntlet → Start Gauntlet** begins a nine-round campaign. The three Act tabs preview the route. Each run takes a copy of the selected rig, including its starting branch, gear and grid. Later Workshop edits leave the saved run alone.

**3-Round Sprint** plays Act 1 without returning rivals. You can visit the Scrap Truck and forge Legends. Defeating Grindmaw pays the boss bonus and ends the Sprint. A saved Gauntlet from 0.4.0 continues as a Sprint with 40 starting bolts per round already cleared.

### The nine rounds

The rival names below are the regular lineups. A returning rival can take one of those seats. Every four-way fight shrinks to a duel. Each boss starts alone across three lanes.

| Act and round | Opponents | What to do |
| --- | --- | --- |
| Scrapjaw 1 • Scrapjaw Pit | Rustjaw, Zoggin and Moglash have four HP each. | Bank crystals early. A specialist path opens a matching Fusion card. |
| 2 • Iron League | Ironhide pairs a Brute with a Smith. Rivet has a Mech and Runner. Blitz brings a Rider and Captain. Each rig has five HP, improved aim and a 10% faster launcher reload rate. | Clear a path for a wave, then send the spike at the jammed collector. |
| 3 • The Foundry | Grindmaw has eight HP, a Cleave Brute and a Cutpurse Runner. | Save Burst for Redline. Clear the thieves between returns. |
| Badlands 4 • Toxic Wasteland | Sludge, Vex and Grime have five HP each. Wisp shots and Cutpurse thefts can poison orcs. | Escort your carriers. Poison can deal half a point of damage every half second for two seconds. A fresh dose refreshes the timer. |
| 5 • Rustbone Fortress | Anvil, Grunt and Riveter have five HP each. Their Brutes and Wards take 35% less damage. | Jam a flank. Overload can slip past the armored guards. |
| 6 • The Meat Grinder | The Scrap Butcher has ten HP, a War Chief and a Carapace Mech. | Watch the spike turn during Hook. A borrowed Hammer can clear a gap through the front line. |
| The Throne 7 • Thunder Dome | Volt, Tesla and Surge have six HP each. Mech bolts and evolved Dart strikes can jump to a second nearby foe. | Snipe the Mechs before they clear your wave. |
| 8 • Black Forge | Cinder, Magma and Onyx have six HP each. Every crew starts with two evolved specialists and an evolved Ward, Wisp or Dart. | Bring a Legend. Reinforce one lane and time your return for the breach. |
| 9 • Warboss Throne | Gorruk the Unbroken has twelve HP. A Bulwark Tank, Siege Walker and Stampede defend him. | Break Gravity with Burst. Clear the charging Riders before they reach the gate. |

In rounds 6–9 and their Endless rematches, enemies use Piercer, turn faster and track an approaching spike earlier. The later crews have stronger orcs and shorter respawn delays. This gives veteran enemies a chance to return the spike through a large player army.

### Returning rivals

In a campaign or Endless, the last rival you outlast in a four-way fight remembers the loss. Their grudge can reach tier 3. A rival from a previous campaign gets priority in round 2. Later challengers can return in Toxic Wasteland and Thunder Dome, including repeats in Endless. The Pit Stop poster shows the name, tier and counter before the fight.

| What the rival saw | Counter | Effect on the rival |
| --- | --- | --- |
| You picked a Ward card or your crew blocked at least five spikes | Rapid Fire | +12% launcher fire rate per tier |
| Otherwise, your delivered crystals exceeded 1.35 times your kills | Loot Squad | One more Wisp and +18% movement speed per tier while collecting or carrying |
| Any other finish | Heavy Armor | Every orc gains one HP per tier |

### Reading the bosses

Each boss alternates two powers. The first warning starts about 2.3 seconds into the duel. Each warning lasts 1.5 seconds. The second attack lands about seven seconds into the fight. At half HP the boss enrages. The next attack can come sooner, but you still get the full warning. The spike remains the only threat to collector HP.

| Boss | First power | Second power | Enraged |
| --- | --- | --- | --- |
| Grindmaw | **Redline** launches the spike toward your gate at 16 arena units per second. Wait for the slam before using Burst. | **Raid** summons a Cutpurse and an armored Brute. A robbed courier spills the entire load for either team to collect. | At 4 HP the spike launches at 20 and the party doubles to four. |
| Scrap Butcher | **Hook** sends a curving return toward alternating flanks at an initial speed of 15. Track the bend before you commit. | **Cleave** fans seven piercing bolts across the arena, each dealing three damage to orcs. They pass over the spike. | At 5 HP the curve tightens, launch speed rises to 18 and Cleave sends eleven bolts dealing four damage each. |
| Gorruk | **Gravity** pulls the spike toward you for 1.25 seconds. Ordinary shots have less effect during the pull. Burst, a guard return or a rebound breaks it. | **Stampede** sends one evolved Rider down each lane. A breach can wound defenders near the gate and jam your launchers. | At 6 HP Gravity grows stronger and lasts 1.6 seconds. Two ranks of Riders charge, six in total. |

After the opening pair, Grindmaw and the Butcher normally wait six seconds before starting the next warning, falling to four when enraged. Gorruk waits 4.8 seconds, falling to 2.8.

### Boss loot and Endless

Each campaign or Endless boss drops one Legend Core and offers three relics. Pick one and press **Take Relic**. Relics work for the rest of that run. A repeat pick can raise a relic to rank 3. Selecting a maxed relic trades it for 60 bolts.

| Boss | Relic | Effect |
| --- | --- | --- |
| Grindmaw | Iron Jaw | Deflect a goal once every 28 seconds. Overload breaks through. |
| Grindmaw | Furnace Heart | Every tenth credited kill blasts nearby enemies for four damage. |
| Grindmaw | Raider’s Horn | Each wave adds two temporary Cutpurses. |
| Scrap Butcher | Sawhide | Carriers take 40% less damage per rank, applied successively. |
| Scrap Butcher | Scrap Cleaver | Launcher shots deal one extra damage to orcs per rank. |
| Scrap Butcher | Loot Magnet | Each rank adds 50% crew energy per delivered crystal. |
| Gorruk | Storm Crown | Each wave adds a temporary Mech. Extra ranks extend its lifetime by three seconds each. |
| Gorruk | War Drum | Active powers recharge 30% faster per rank. |
| Gorruk | Iron Oath | Every orc gains three maximum HP per rank. |

After round 9, select Gorruk’s relic and press **Claim the Crown**. This saves the winning crew and its final relic, adds one crown and ends the campaign. **Play Endless** on the result screen or **Gauntlet → Endless** starts at the round 10 Pit Stop. Your latest crowned crew brings its rig, current health after repairs, cards, members, perks, relics, bolts, cores and rerolls. Scores and round earnings start fresh. A defeat in Endless leaves the crowned crew available for another attempt. A new crown replaces the saved starting crew.

Endless repeats rounds 4–9. The Butcher returns at round 12 and Gorruk at 15. Each returns every six rounds after that. Grindmaw’s relics stay at their campaign rank. Each cycle raises enemy toughness and fire rate, and shortens boss recovery. Extra collector HP caps at four for arena rivals and six for bosses. Other cycle bonuses stop increasing after six repeats. The round count keeps going.

## Resources and upgrades

### Crystals and cards

A slain wave orc drops one crystal. Other fallen orcs drop two. Evolved forms add one. A carrier also drops its entire load. Loose piles can merge and belong to whoever reaches them first. Guards seek nearby drops, hunters can break off a push for loot and Runners range across the board. A carrier deposits within 1.35 units of its own collector. Only deposits give crew XP. Bots follow the same delivery rule.

A delivered crystal gives one energy. Each fitted Mill, Crystal Mill perk and Refinery passive adds 0.25. Each Loot Magnet rank adds 0.5. For example, a Mill, Refinery and one Crystal Mill yield 1.75 energy per crystal. Returning four earns seven energy and counts as four crystals on the score sheet.

At six energy the player picks one of three cards. Each choice raises the next cost by five up to 48. Starting with picks made in round 4, the player’s next cost also rises by three per crew level above 14, up to 54 extra. The maximum is 102. Entering a new round preserves the existing threshold and any energy already banked.

The three **Swarm** cards help the whole crew. Ironhide adds one HP per orc, Rally cuts respawn time by 22% and Slipstream adds 18% movement speed. Each card gives smaller gains after its fifth copy.

### Pit stops and free perks

Every win that continues the run repairs up to two collector HP and preserves your crew level, energy, roster, recruits, cards, paths and evolutions. Rostered orcs return at full health even if they were waiting to respawn. Loose crystals, undelivered cargo, temporary units, shots and cooldowns clear. Between rounds you can shop, inspect Legends and choose one free perk. Perks use no grid space or power. Picking a capped perk gives 25 bolts instead.

| Perk | Effect per pick | Limit |
| --- | --- | --- |
| Pit Armor | Add one current HP and one maximum HP. | 3 |
| Dart Escort | Add a permanent Dart for the run. It shares all Dart upgrades. | 4 |
| Crystal Mill | +25% crew energy per delivered crystal. | 4 |

A collector that finishes with 2 of 6 HP enters the pit at 4 of 6. A Patch Job brings it to 6 of 6. Selecting Pit Armor then starts the next fight at 7 of 7.

### Bolts and Sprocket’s Scrap Truck

A win that continues the run pays 30 bolts plus one per six delivered crystals, up to 45 extra, and one per eight credited kills, up to 25 extra. For example, 72 crystals and 40 kills earn 47 bolts. This can buy a Legend Core with seven bolts left over.

Choose **Pit Stop → Shop**, select an item and tap **Buy**. Each item can be bought once per stop. Stock refreshes at the next pit. Confirmed purchases save immediately. No shop purchase changes the Workshop inventory.

| Item | Bolts | What you get |
| --- | --- | --- |
| Patch Job | 17 | Repair up to two HP. Available below full health. |
| Legend Core | 40 | One core to spend on a legendary recipe at level-up. |
| Rare Card | 32 | Quick Hands adds 15% to orc attack timer speed per rank. Maximum rank 3. |
| New Recruit | 36 | Add one Wisp to the roster. Up to three purchases per run. |
| Loan Mount | 28 | Fit a Hammer in an empty slot for the next round only. The shop favors central slots. |
| Fresh Hand | 14 | Reroll a three-card draft. A reroll is spent only if a new choice is available. |
| Mystery Crate | 25 | One core, two rerolls or Quick Hands. A maxed Quick Hands result becomes a core. |

A crate’s contents are fixed for that stop. Unspent bolts travel with the crew. The Workshop uses profile scrap.

### Cores and legendary recipes

Open **Legends** on the Gauntlet map, at the pit or while paused in a run. Each recipe needs an evolved orc, a specific Swarm card and one Legend Core. The orc and Swarm card can come in either order. When you have a core, the draft helps supply a missing card or offers the first eligible Legend. Select **Forge!** to spend the core and that level-up choice. A reroll can replace the offer.

| Evolved orc | Swarm card | Legend | Ability |
| --- | --- | --- | --- |
| War Chief | Ironhide | Ironjaw Colossus | Pummels nearby enemies for three damage. |
| Tempest Bot | Rally | Walking Artillery Fortress | Rostered Darts fire heavy volleys. |
| Bulwark Tank | Ironhide | Fortress Crusher | Faster guard fire and harder spike returns. |
| Nova Walker | Slipstream | Storm Titan | Extra shots can strike a second nearby target. |
| Vault Hauler | Slipstream | Goblin Loot Convoy | Hauls faster and collects extra piles within 4.3 units on the way home. |
| Stampede | Rally | Armored Battle Mammoth | Tramples nearby groups and jams a gate for 2.8 seconds. |

A Legend grants five more HP to rostered members of its type and survives their respawns. Temporary allies and lane waves keep their regular upgrades. The book records each discovery on your profile. To field a discovered Legend again in a fresh campaign or Sprint, complete the recipe again.

### Profile scrap and rank XP

Each completed fight pays once, even when you lose. The Pit Stop and results show cumulative earnings. Every 100 rank XP raises your career rank. The Workshop unlocks equipment through rank 4 and raises the power budget through rank 6.

| Event | Scrap | Rank XP |
| --- | --- | --- |
| Finish a fight | — | 35 |
| Credited orc kill | 1 | 1, up to 45 per fight |
| Delivered crystal | — | 1, up to 25 per fight |
| Credited goal | 3 | — |
| Win | 15 | 40 |
| First clear of a selected mission | Its listed bonus | 20 |
| Defeat a Gauntlet boss, including the Sprint finale and Endless rematches | 100 extra | 25 extra |

The Gauntlet board tracks the best number of campaign rounds cleared out of nine and the number of crowns claimed. Sprint and Endless have separate records. Each completed round counts as a profile game and each round win counts as a victory.

## Saving and restarting

One local checkpoint serves the campaign, Sprint and Endless. Quick Battle and Missions leave it intact. During an active fight **Pause → Resume** continues the live battle. **Pause → Save & Exit** takes you home. **Gauntlet → Resume Round** restores the opening of that round with the same equipment, crew, perk, inventory and starting conditions. In-round picks, damage and counters reset. The Pit Stop and Boss Loot screens save the pending choice and let you change it until you confirm.

**Pause → End Run → Leave** discards the active crew and checkpoint. Earlier round rewards, discovered recipes and the last crowned crew stay on your profile. A knockout clears the checkpoint even if several rivals remain. Watch, tap **Skip** or choose **Pause → Finish Match** to collect the round’s rewards. Quick Battle and Missions exist only in memory until completion. If local storage is unavailable, closing the game can lose session progress.

## Collector construction

Each profile holds three independent rigs. All 15 cells accept any unlocked part. Row one faces the board. Launcher columns change the launch point in steps of 1.3 arena units. For normal returns the three rows start shots 1.70, 1.15 and 0.60 units in front of the collector, respectively. At point-blank range the origin moves back toward the deck center to avoid firing behind the spike. Turn on the battle preview in the Workshop to see the same layout used in play.

The power allowance at ranks 1–6 is 15, 17, 19, 21, 23 and 24. It stays at 24 thereafter. Keep at least one and at most four manually aimed launchers across Pulse, Repeater, Hammer, Venom Lobber and Frost Bolt. Automatic turrets count separately. Purchase a part once to place multiple copies within the limits on any of the three rigs.

| Part | Power | Per rig | Rank and scrap | Effect |
| --- | ---: | ---: | --- | --- |
| Pulse | 3 | 4 | Starter | Balanced launcher |
| Repeater | 3 | 4 | Starter | Rapid shots for clearing orcs |
| Hammer | 4 | 4 | Rank 2, 45 | Slower hits with more shove |
| Venom Lobber | 3 | 2 | Starter | One grenade per shot, including with Scatter. A 2.5-second pool poisons enemies inside a 2.35-unit radius |
| Frost Bolt | 3 | 2 | Rank 1, 35 | Hits the spike and slows enemy orcs by 55% for 1.4 seconds |
| Arc Coil | 4 | 2 | Rank 3, 80 | Automatic lightning chains through up to three enemy orcs |
| Flame Jet | 3 | 2 | Rank 2, 55 | Automatic close defense covering a cone up to 4.8 units long |
| Drum Mag | 2 | 2 | Starter | Adds 12 shared rounds |
| Speed Loader | 2 | 2 | Rank 2, 45 | Subtracts 0.25 seconds from each reload, down to 1 second |
| Reserve | 2 | 1 | Rank 3, 65 | Restores 40% of capacity, rounded up, the first time the magazine runs dry each round |
| Ammo Orc | 2 | 1 | Starter | Fetches 25% of capacity, rounded up, or removes 0.55 seconds from a reload |
| Sentry | 3 | 2 | Rank 4, 110 | Automatically targets nearby orcs once per second |
| Shield | 2 | 5 | Starter | Blocks an incoming spike in the same fifth of the gate. Each shield recharges separately in 12 seconds |
| Hull plate | 2 | 2 | Starter | Adds one collector HP |
| Relay | 1 | 3 | Starter | Adds 20% fire rate to each orthogonally adjacent launcher. Bonuses stack |
| Cooler | 1 | 2 | Rank 2, 55 | Each multiplies the active cooldown by 0.8 |
| Orc bay | 2 | 3 | Rank 3, 80 | Adds a Dart in columns 1–2 or a Wisp in 3–5 |
| Beacon | 3 | 2 | Rank 3, 95 | Adds a copy of the starting specialist. They share each upgrade |
| Mill | 2 | 2 | Rank 2, 50 | Adds 25% crew energy per delivery |
| Coil | 1 | 2 | Starter | Adds 35% carrier speed within six units of home |

For gear, choose one item per row. Parentheses give the required rank and scrap price.

| Category | Starter | Second option | Third option |
| --- | --- | --- | --- |
| Ammo | Solid for full impulse | Scatter (2, 60) fires a fan of three shots | Piercer (4, 90) passes through the first orc |
| Active | Burst redirects a nearby spike | Haste (2, 55) doubles firing speed for three seconds | Repair (3, 70) restores one HP and heals the crew |
| Passive | Plating adds one collector HP | Refinery (1, 30) adds 25% energy to each delivery | Battery (4, 85) reduces active cooldown by 30% |

Quick Reload is a fourth **Active** choice at rank 1 for 30 scrap. It has a 13-second base cooldown, refills immediately and ignores attempts on a full magazine. Reserve, the Ammo Orc and Quick Reload leave the rules for crystal progression unchanged. The Ammo Orc uses a 3.6-second interval between shipments and a 4.5-second replacement delay after a loss. A live runner, crates, ammo and rail offsets stay out of saved crew snapshots.

## Army branches

Your crew begins with a Ward, Dart, Wisp and one specialist. Pick that specialist in Army before deploying. On the first draft, both paths appear alongside another card. Choosing a path adds 2 HP and increases the specialist’s size. Each branch can take only one path for the life of the crew. A matching Fusion adds another 2 HP and a new ability while keeping the chosen path. Current units and replacements inherit it. A Recruit card starts another branch in the same crew. Its two paths appear at the next draft. Field Roster shows the choices already made.

| Branch and orc | Path A | Path B | Fusion and effect |
| --- | --- | --- | --- |
| Infantry • Brute | Frenzy doubles strike speed below half HP | Cleave wounds a second target | Bloodstone → War Chief heals one HP per melee strike |
| Mechanized • Mech | Carapace reduces damage taken by 40% | Double tap fires two bolts | Blast Core → Siege Walker bolts burst on impact |
| Engineering • Smith | Rampart guards the collector and deflects the spike | Sentry fires while repairing allies | Forge Bell → Forge Rig repairs nearby wounded allies together |
| Scavenging • Runner | Fleetfoot adds 50% movement speed while carrying cargo | Cutpurse makes a nearby rival spill its load | Lodestone → Vault Hauler collects extra piles on its return trip |
| Beasts • Rider | Gate crash doubles the jam to two seconds | Trample wounds enemies along the charge | Storm Horn → Stampede sprints down a lane and hits defenders at the gate |
| Leadership • Captain | War drums speeds nearby allies' attacks by 50% | Honor guard reduces nearby allies' damage taken by 30% | Crown Sigil → War Marshal sends another reinforcement each wave while alive |

Three original recipes also work in either order. Ward and Prism create a Bulwark Tank that returns the spike harder. Dart and Spark form a Tempest Bot whose hits chain to a second enemy. Wisp and Halo form a Nova Walker with bursting shots. A crew can combine these with multiple specialist branches.

## Build examples

**Scavenging run.** At rank 2 the stock Rig 2 costs 14 power. Put a Mill in an empty cell for 16 of 17 power. With Refinery equipped you receive 1.5 energy per delivered crystal, enough to earn your first choice from four crystals. If an enemy defeats the carrier just short of home, that delivery earns nothing and the entire load drops back onto the board.

**Defensive run.** Rig 3 uses 15 power at rank 1. Its two Hull plates and Plating raise the starting collector to seven HP. Two shields protect the flanks. Choose Rampart to add a second guard, or Sentry to clear the lane while your Smith repairs allies. The overloaded spike still bypasses shields and guards.

## Missions

All eight are selectable immediately for playtesting. The four stat objectives require finishing the selected match and meeting the counter. Losses can still qualify. Only the selected mission gets its one-time clear bonus.

| Mission | Arena | Objective | First clear |
| --- | --- | --- | --- |
| First strike | Duel | Defeat Zoggin | 35 scrap |
| Crystal rush | Four-way | Return 12 crystals | 45 |
| Hold the line | Four-way | Defeat 15 lane orcs | 45 |
| Full metal | Four-way | Evolve a crew type | 55 |
| Breakthrough | Duel | Reach an opposing gate with a runner | 65 |
| Last rig | Four-way | Survive all three knockouts | 75 |
| Sentinel | Boss duel | Defeat a six-HP armored collector with a charged return | 90 |
| The Hive | Boss duel | Defeat a seven-HP orc factory that calls reinforcements | 110 |

Both mission bosses give 1.5 seconds of warning. Sentinel forces the spike toward the player. Save Burst for the return. The Hive summons two temporary hunters. Clear a side lane to jam its launcher and hunt the carriers. Specials accelerate at half health. Grindmaw, the Scrap Butcher and Gorruk are separate Gauntlet bosses.

## What to learn in a phone playtest

1. Can a new player tell the difference between a crystal on the ground, carried cargo and a banked crystal? Observe the first delivery without explaining it.
2. Can the player pick off a courier and resume tracking without looking at the buttons? Check for thumb obstruction when the spike is near home.
3. Compare repeated Track-only matches with manual shots plus lane timing. Measure goals, deliveries, upgrades, time to first card, breaches and final results. If pure tracking dominates, tune assisted lead before changing the physics.
4. Check whether the last two collectors are easy to follow after a contraction and whether the impending boss attack reads without sound.
5. On a real device, measure frame pacing through a dense wave, an evolution and a contraction. Check for heating over ten minutes. No device performance target has yet been measured.

Compare all three starter rigs against the two mission bosses and through the campaign. Test a saved 0.4.0 Sprint, a pending Boss Loot choice and an Endless restart from the same crown. Record first delivery times, frequency of each specialization, perk choices, HP entering each round and the win rate at each power budget. Check whether players can identify a useful Relay position and find the current path in Field Roster. Ask what they expect **Save & Exit** to restore before they try it in a fight and at a Pit Stop.
