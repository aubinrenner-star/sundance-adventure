# World-interaction audit — Build 350
Base: GitHub main `f99b61c84b57c105126a091e59fcef77a00cac7e`.
Review-only branch; no runtime, art, dialogue, economy, quest, map or cache changes.

## Evidence
- `node tests/world-interaction-audit.cjs`: 330 actual movement replays from 25 fresh scene starts and seven reloaded legacy-shaped state starts; no missing eligible stationary targets. Checks the real collision, movement and nearest-interaction functions. Indoor routes avoid automatic doors/counters en route to other targets; existing tests cover those triggers.
- Legacy fixture verifies old yurt-location migration, Kelsie moving from Jake's to lockers, Rob moving from Flathead to parking, RJ returning to the cafe and Aubin's ID pickup becoming visible only at the correct quest stage.
- `exploration-world.cjs`: 30 actual Select interactions / 2,083 movement steps, one-time loot and flags, rollback/reload, economy unchanged.
- `mountain-return-reachability.cjs`: 17 arrival positions / 113 actual movement replays.
- 39 passing Node suites in total (including the new test); see focused suites listed below. Two browser checks blocked by missing Chromium: sun-spots and exploration-world-browser. Sun-spots-host passed. No physical mobile device or historical personal save supplied; fresh setup and legacy-shaped fixtures used. Actual engine movement in a VM, not a full browser run.
- No reproducible world-interaction defect found in these checks; no speculative code fixes or build bump.

Focused suites: exploration-world, mountain-return-reachability, mountain-routes, trail-junctions, game-flow, approved-props, bearclaw-rooms, east-village, deli-main, owl-main, locker-tries, locker-polaroid, locker-photo-sun-tutorial, shop-navigation, shop-expansion, sun-spots-host, mountain-save-recovery, save-recovery, save-sessions, jakes-crosswalk-art, midway-sign-art, shuttle, inline-trail-map, boot-hill-exits, low-health-trails, ticket-directions, quest-audit-291, multi-quest-softlocks, loose-boot-host, kelsie-companion, public-paths, rob-quest, kelsie-quest, rj-quest, kenzie-quest-host, caleb-quest-host, tom-quest, kasey-quest and world-interaction-audit.

## Optional ideas for separate approval (not implemented)
- Parking lot: one nonrewarding historical memento/visual detail, away from the existing Rob tailgate route.
- Mandan hike base: a small scenic observation or historical detail to reward walking the quieter area without changing progression, currency or map.
- Midway: an optional observation at an existing sign/landmark (no new dialogue unless Aubin and Milo approve).

## Milo independent review — December 27, 2026
- Current GitHub main and integration-current are Build 351, `8af1b4a91c40588127ee67bb5a74a4b2701d06a4`. The original patch applies cleanly. It changes only three documentation files, the audit report, and one new regression test; no runtime assets or source.
- Independently reproduced all 330 actual movement replays in 25 fresh locations and seven legacy quest-state starts on both Build 351 and the separate Build 352 V3 candidate. The two patches apply together with no overlap.
- Independently reproduced the 30 exploration interactions (2,083 steps) and 113 mountain-arrival movement replays. All 39 listed Node suites completed successfully, including the new audit. The long existing trail-junctions suite passed on a longer rerun: 342 actual downhill paths and 43 named automatic merge prompts, plus requested trail, chair and Mandan arrival cases. Neither candidate alters runtime in this audit patch.
- Phone-sized browser launch remains blocked at this executor: Chromium executable missing. No physical iPhone or personal save tested.
- Recommendation: retain these tests/docs in the next approved development batch; no standalone gameplay release needed. Optional enhancements remain proposals only. Do not treat this as a full real-device playthrough.
