# Pipeline halfpipe prototype
Standalone /pipeline/ only, not yet integrated into main mountain route, never draws from or writes the main game's inventory or economy.
- Four previous approved trick poses selected via a D-pad/A orderable loadout. On reaching either lip, a generous timed picker opens, then chosen trick animates.
- Momentum governs height and airtime. Clean B landing provides full points/combos, sloppy landings preserve flow at reduced points, very early bad landings cause recoverable wipeouts. Missed trick selection does not automatically wipe out.
- Alternate walls, vary moves; repetition has lower points. Real positioned channel/air coins require x/distance/height contact. Finish stores standalone score/time/height/coins personal records.
- Research references: Xtreme Sports GBC momentum and NPC challenge structure (https://www.world-of-nintendo.com/manuals/game_boy/xtreme_sports.shtml); Shaun Palmer GBA frustrating narrow takeoff/landing and depth issues (https://www.nintendoworldreport.com/review/3897/shaun-palmers-pro-snowboarder-game-boy-advance); OlliOlli developer playtesting favored sloppy rather than automatic crash (https://mcvuk.com/development-news/olliollis-press-x-to-land-and-why-the-team-decided-to-make-it-more-forgiving/); Tony Hawk GBA combo variety and D-pad balance (https://www.world-of-nintendo.com/manuals/game_boy_advance/tony_hawks_pro_skater_2.shtml); ESPN X-Games GBA separate events and career progression (https://gamefaqs.gamespot.com/gba/567134-espn-winter-x-games-snowboarding-2002/reviews/61133).
- Automated complete physics loop and physical control/DOM mock passed; live preview verified four selected moves, actual side carve, visible coins and automatic lip picker. User to test on iPhone before master integration.

- Build 63 playtest revision: 3380-unit course versus 1460, 52 physical coin contacts, continuous curved snow cross-section, Crystal-style move and scorecard layouts, A picks and a distinct second A in the green window lands; B remains brake/skip. Standalone records use a separate v2 key to avoid misleading time comparisons with the old shorter course. No master-game Pipeline integration.

- Version 64 refinements: 4660 units, 74 actual coin contact locations, four newly shuffled trick positions at each lip. A picks, B in the green window lands. Missing the picker or landing gives OOF! and a short recovery, clean landing shows NICE! above Blake. Records separated for the longer course.

- Version 67: larger non-overlapping detail panel with concise name / points / type, actual trick pose preview on loadout selections, no redundant (A) after Prepare tricks, thicker landing bar and LAND NOW cue aligned exactly with existing green timing window.

- v70: faster lateral wall-to-wall response and recovery, unchanged B timing, 24 spaced collectible opportunities (16 ground, eight air), no main-wallet integration.

- v72: descent progress ramps lateral speed 1.15→1.75 and forward momentum target 44→69, cap 52→82, giving larger late jumps and quicker wall-to-wall motion without altering the strict B timing percentages or 24 collectible placements.

- v75 playtest: ~58s alternating, ~56s holding Down, ~69s coasting. Up brakes; B lands only (no brake after landing). Alternating clean landings preserve flow, accelerate and increase peak air; progressively shorter flight and green windows retain a fair picker. Five persistent run hearts, one lost per wipeout; fifth ends the attempt, plays the existing ski-patrol approach/load/descent sequence using approved sprites, returns to a standalone Ray’s Lift Base preview fully healed, no record or payout for failed attempt. Integration remains deferred.
