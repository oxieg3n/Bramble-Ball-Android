# Current state | 2026-12-14

Evidence levels: S = committed source inspected/documented; A = recovered 0.8.1 artifact and fresh assembler/Node checks; P = prior recorded tests only; U = unverified/not published. A feature can be implemented/tested without a public GitHub Release.

| Feature | Status and evidence |
|---|---|
| Central spike, shrinking arena, bots, HP rules, deterministic fixed ticks | Implemented/tested S+A; sim.js and seeded suites |
| Move, stationary camera, moving rivals/bosses, non-overlap | Implemented/tested S+A; clearance and rail suites fresh |
| Roguelike cards, crystals/crew XP, Sprint/Gauntlet/Endless, relics/Legends | Implemented/tested S+A; campaign/forge/gauntlet suites fresh |
| Three rigs, specialist trees, permanent rank/scrap, missions, shop, checkpoints | Implemented S+A; prior browser tests P; on-device persistence U |
| Shared magazine, 1.5s reload, ammo orc, elemental arsenal | Implemented/tested S+A |
| Startup cache and staggered audio | Implemented S+A; 0.7.1 browser timing P, device U |
| Music/SFX sliders and louder battle music | Implemented S+A; prior mixer browser tests P |
| Full 212 recordings | Implemented in recovered 0.8.0/0.8.1 A; 212 Ogg and exact asset bytes fresh; offline decode/routes P |
| Mandatory ball tracking, MOVE + FIRE, right-stick aim removed | Implemented/tested A; 0.8.1 ball-tracking and reload fresh; real hardware U |
| Android host min API 26, target 36 | Implemented S+A; packaging history P; physical compatibility U |
| 0.8.1 separately signed Control Test | Recovered A; hash/HTML fresh; prior signature P; distinct package/save |
| Native updater, progress ork, download/security/install/reopen | 0.8.2 prior implementation/test report P; exact source and APK absent here U |
| GitHub feed and asset | Pending; no feed file or GitHub Release at audit start |
| Website and media | Owner-designated URL; prior kit exists; live deployment/download unverified |
| Google Play | Proposed; organization verification, policy-compliant separate update channel and listing pending |

Public source 0.7.2; 0.8.1 recovered archive; 0.8.2 candidate only. Game balance is documented in GAME-DESIGN.md; prior and fresh seeded victories are regression evidence, not proof of universal difficulty or real-device performance. No production release inferred.

## Current 0.8.3 candidate
Owner-approved overlay on exact 0.8.1; main game remains 0.7.2. Native startup, fixed feed, bounded download/hash/package/signer checks, installer, cancel/offline, byte-driven crystal-runner and direct-only permissions implemented as source; original art reused. All gameplay unchanged; 12 game suites, 25 JVM policy checks and five publisher groups passed. Native Android build/signing/install/reopen and live HTTP unverified. No signed APK or live feed. Full source backed up privately; see current HANDOFF.
