# Tom: "Lost iPod" and Tom Goes First (patch on Build 213)

Baseline: `641fabb` "Build 213 — tested integration checkpoint" (`origin/integration-current`). Branch `tom-quest-213`. Not deployed, build number and cache name unchanged.

## How it plays
Tom (Ray's Summit) asks for his iPod. It is visible halfway down the Pipeline (ride near the middle of the pipe) and halfway down every Terrain Park line. Return it, keep it, ride with Tom through the five existing levels. Afterwards Blake and Tom are at the bottom of Ray's Lift and Blake has the Rossignol Jib Saw.

## Changed files
| File | Change |
|---|---|
| `dist/assets/tom-quest.js` (new) | Quest state, dialogue, iPod collection, reward, minigame hosting, Quest Log rows, Tom's position |
| `dist/index.html`, `new-game.html`, `sprite-repair-v14.html` | Load/save `tomQuest`; hooks for talk, entities, Quest Log, pickups; Jib Saw gear; `gearLook`; random iPod lift drop removed; finish routing |
| `dist/downhill/game.js` | Passes the pickup flag to the Pipeline and relays the find |
| `dist/pipeline/game.js` | Draws and collects the iPod |
| `dist/terrain-park/park.js` | Draws and collects the iPod in both views |
| `dist/tom-goes-first/js/app.js`, `shell.css`, `index.html` | Embedded mode only (parent buttons, Leave/Continue). Levels, physics and art untouched |
| `dist/sw.js` | Adds new files and Tom Goes First to the offline cache |
| `dist/assets/items/jib_saw.png` (new) | Stand-in icon, recoloured all-mountain board |
| `tests/tom-quest.cjs` (new) | Automated quest checks |

## Saves
- New field `tomQuest {stage 0-3, rode}` in `sundance-v10-progress`. Missing means not started.
- The iPod stays `foundItems['found-ipod-classic']`; a save that found it under a lift keeps it and can hand it straight to Tom.
- Finishing sets `purchased.jib_saw`, `sold.bindings`, unequips the K2s and equips the Jib Saw (not if Blake is on skis; it waits in the Bag).

## For approval
- The K2 Step Ins are gone after the finale (that is the finale). The Jib Saw includes bindings. An earlier brief asked to keep the K2s usable; delete the two `bindings` lines in `tomWin` to keep them.
- The Jib Saw rides and looks like the all-mountain board until it has its own art. No extra stat bonus was added.

## Merge notes (likely changed since 213)
- `finishRJRescue` / `handleRJMessage`: the Kasey patch also branches here (snake). Keep both branches.
- `planLostFind`, save/load list, redraw key, `knownQuests`, `allGear`, `hasBoard`/`hasBindings`, child-game init messages, `friendHomeSpots`/`homeFriendTalk`, `sw.js` list.
- Apply every `index.html` change to both mirrors.
- On merge, bump the build label, cache name and `?v=` tags together so phones pick up the new scripts.
- Apply: `git apply --3way sundance-tom-quest.patch`

## Testing
- **Played in headless Chromium (phone-sized):** meet Tom, decline, accept, reload, Pipeline find, Park find before accepting, return and keep, "Give me a minute", leave from the title and pause screens, parent button jumps the rider, all five levels to the finale, Continue, Jib Saw, both at Ray's Lift, Quest Log complete, reload, old save, a downhill run on the Jib Saw.
- **How the levels were driven:** a script fed the game's own route data frame by frame. No human played them, and difficulty was not judged.
- **Automated:** `tests/tom-quest.cjs` passes. The full suite gives the same pass/fail list as a clean 213 checkout (53 pass; the rest already fail there, some for a missing canvas module), so those areas are only partly covered.
- **Not tested:** real iPhone/Safari, audio by ear, haptics, the headphone shop flow by hand, the lose-a-level retry screen.
