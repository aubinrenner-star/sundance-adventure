# Carve Runner: Kelsie split screen (patch on the Build 221 excerpt)

Not approved until Aubin has played it. No main-game or hosting changes. Only `dist/carve-runner/index.html` changes, plus the new `tests/carve-kelsie.cjs`.

## Changes (latest)
- Turns need a quick flick on the screen or D-pad swipe, and happen at the corner. Holding or tapping a direction only carves (this replaces the earlier hold/tap-to-turn). Small painted arrow; corners drawn so nothing crosses the path; rocky, grassy cliff rim.
- Obstacles: banner gate, tunnel and chairlift to duck; moguls and a mounded drift to hop. Deck with ramp, grind rails, kickers. Coin magnet and shield pickups. Goals. Day, sunset, night.
- Chasers (snowball, then ski patrol) close in on crashes and long braking; two quick crashes end the run.
- Kelsie makes mistakes but can never end the run.
- End screen converts pickups to coins 10:1. Integration: route coinsEarned() into the main wallet with the agreed mini-game coin limit; not wired yet.
- Swipes fire during the movement (no lift needed). An early turn swipe is remembered, one up to 0.22 s late still saves the corner, and a wrong-way swipe no longer costs a heart.
- Down is a drawn crouch (torso drops, legs fold); swiping down mid-jump drops straight into it.
- Cliff edge with far ranges past each corner, forest, sky and sun, falling snow, board tracks, spinning coins. A flat painted arrow replaces the HEEL/TOE sign.
- Endless run: no finish line. Starts slow with few obstacles; speed rises, legs get shorter (more turns) and new hazards unlock turn by turn. Ends on the third wipeout or a missed turn.
- A missed turn carries the rider off the cliff. Plays Aubin's recording (dist/carve-runner/scream.mp3; add it to the offline cache). It is a real voice: get Aubin's OK before pushing it to the public repo.
- Jumps are short (0.62 s) and follow arcs of coins placed over low obstacles. Coins replace stars.
- Kelsie runs the same endless route mirrored and can be knocked out.
- `buildCourse` remains only as a fixed fixture for the older tests (ENDLESS=false). New test: tests/carve-endless.cjs.
- Down is now a short skid with a snow puff and almost no speed loss (B is still the brake, and the only way to yield to the skier).
- Split screen: Blake left, Kelsie right (CPU). Canvas is now 640x576 for sharper scaled lanes.
- Kelsie uses the same physics and collisions as Blake, on a mirrored turn layout with her own obstacle and star placement. Her wipeouts never cost Blake hearts.
- Flick vs carve: a turn flick must finish within 0.3 s and still be moving when the thumb lifts.
- A good flick near a clear corner slides you into it at once. Obstacles are never skipped. Turn window is 230 units, turns snap about 0.1 s after input, and pressing or dragging toward the open corner also turns. A late repeat flick is ignored.
- Jump forgiveness: a press just before landing is remembered; deer and skier hops count slightly earlier and later.
- One snow stump added as a hazard (it was scenery only). Jump or carve around it.
- End screen compares Blake's and Kelsie's stars.

## Integration
Kelsie's art is read from `../assets/characters/standing/kelsie-glide.png`; keep that path (and add it to the offline cache).

## Temple Run reference
Swipe left/right turns, up jumps, down slides. Temple Run tilts the phone to move sideways; here a held drag carves instead. No art copied.

## Tested
- Headless Chromium, phone viewport, real touch events: carve both ways, five corners by flick, early flick wall, quick drag then hold, hop, down-swipe skid, branch, net, log, deer and skier (hit and hop), pause/resume, retry re-randomizes.
- `tests/carve-runner.cjs` passes. `tests/carve-kelsie.cjs` passes. A scripted Blake cleared 399 of 400 random courses without losing a heart.
- `tests/carve-avatar.cjs` could not run here (missing `@napi-rs/canvas`); the outfit code was not changed.

## Needs a physical iPhone
Thumb feel of flick vs carve, Safari back-swipe near the edges, readability of the half-width lanes, speed on a real device.

## Known limits
- Kelsie has one riding sprite; she leans, mirrors and crouches it. Heel, toe, duck and jump frames would help.
- The skid reuses the riding sprite, tipped and lowered; dedicated skid frames would help.
- Obstacle hitboxes were not re-measured pixel by pixel.

## Swipe and art pass (Dec 24)
- Swipes: a short sliding window reads each flick; swipes work on the screen, below it, on the D-pad and on the console body. A turn swipe is kept from 430 units before the corner.
- New, more detailed sprites (assets/): snowball, patrol-chase, cliff-0..2, chair, kicker, tunnel, gate, magnet, shield. Deck planks are drawn with more detail.
- Milo: these are placeholders in the game's style; replace any you want to redraw.

## Audit: gear, sound, goal text (Dec 24)
- Goal list replaced by "Carve as long as you can" and "Steer with your front foot" (Aubin's request).
- Gear: every snowboard outfit item renders in all four rear poses. Ski gear has no rear art here, so Blake rides the starter board and keeps his other clothes (before, skis reset the whole outfit).
- Shop stats applied to Blake only: riding gloves (pickup reach), snowboard boots (longer plain hop), ski helmet (chaser drops back faster), ski goggles (slightly more late-turn grace). Not applied: insulated jacket, snow pants, all-mountain board, bindings.
- Sound: uses dist/assets/audio effects. Music tries tracks/game-carve-runner.mp3, then RACE-MUSIC-01. Follows sundance-audio-preferences-v1; stays off music if the parent game is playing a song.
- Open: coins earned here are not added to the main wallet yet. iPhone sound needs a real-device check.
