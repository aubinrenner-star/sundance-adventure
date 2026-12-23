# Snow Day at Sundance — Build 126 audit & review

This is the second audit following Aubin's live playtest. It updates the actual main game, not just the design previews. The game stays private. Existing progress remains intact; I did not reset saves.

## What I found and repaired

| Area | Issue | Repair |
|---|---|---|
| East Village | Mixed wood surfaces, blocked bridge, blurry building signs, mismatched transitions; redundant fire pit sign | Rebuilt the exterior render and collision map. Both bridges use consistent timber details and join their paths; the blocking rock is removed, the General Store deck is one rectangle, and signs use crisp pixel text sized to their buildings. Retained snow, trees and small ground details. Tested all three entrances. |
| Fire pit | Rounded/dipped path, trees clipped by path and arrows, signs difficult to follow, chairs unclear | Straight path past Cam toward Handle Tow; separate stepped branch to East Village. Repositioned physical directional signs, cleared overlapping trees, and redrew the small Adirondack chairs. |
| Handle Tow | Wrong arrival/return side, unnecessary signs; Ollie should look upset | Arrival and return from left; lower exit connects to East Village; removed top and Village signs. Sad Ollie in her established outfit before receiving Wormie, happy sprite afterward. Existing practice tow, lessons and Ollie quest are preserved. |
| General Store | Empty shop; generic browse labels and undersized merchandise | Stocked wall shelves and counters with 16 catalog entries, including apparel color options, socks, beanies, sunglasses, gloves, camera, flask, thermos, cocoa and ramen. Interact with the actual displays to shop. Clear purchase prices, owned inventory and half-price resale for durable items. Quest cocoa remains distinct. |
| Owl Bar | Beer was the only drink | Beer (5 coins), house red (6), whiskey ginger (7), ginger ale (3). Buying alone does not intoxicate Blake. Two alcoholic drinks consumed within three minutes trigger a temporary 60-second handling penalty; ginger ale does not. No carrying a drink to complete Brett's beer quest on the mountain. Existing bartender remains approved scale. |
| Trick picker | Five possible slots after earlier correction; selected tricks vs learned tricks confused | Four equipped slots during runs. Every unlocked trick remains available in the Trick Log for swapping into those four slots, including a fifth learned move. Old save slot lists are safely normalized; a new character still has to learn moves. |
| Optional jumps | At high speed, lateral movement at a feature crossing could trigger a trick picker despite avoiding the visible zone | Collision checks use the rider position at the actual crossing. All 239 ordinary feature bands leave a bypass. Special jumps and Terrain Park preserved. |
| Trick record | Park counted individual landings without keeping total landings consistent | Corrected total and per-move counters together, with rollback on save failure. |
| Quest economy | A failed save could leave a reward or quest state applied without saving | Book delivery, kids' check-in and Cocoa Emergency rewards now roll back if saving fails. Run results reject malformed score/coin values. No new repeatable quest or double-payment loopholes. |
| Bearclaw | Blank cabin post found in actual render | Restored the correctly labeled sign. |
| Dialogue/menus | Shop and new drinks need consistent source text | Synchronized 413 active dialogue keys and updated the item catalog. |

Preserved: approved Deli interior and food sprites; approved bartender scale, existing Creekside art, both yurts and nine lockers (one outdoor Kelly; no duplicate indoor Kelly), red pants, photo, microwave ramen, first-Sun-Dollar tutorial; existing boardless sprites and snowboarders on descending lift chairs. No changes to lives, basic controls or the main run layout. Exterior yurt repositioning awaits your sketch.

## What I tested

- All 48 automated test files plus the independent route audit passed; reran affected regression suites after fixes. 
- Native actual game-renderer checks of the Fire Pit, East Village, store, Handle Tow, Bearclaw, and interiors; 257/257 image references successfully loaded in the render harness. This is not physical iPhone Safari testing. 
- All nine previously missing named runs are playable: Hill's Headwall, No Excuse, Freddie's, Holman's Hollow, Snow Stake, Cassidy's Traverse, QuickDraw, Hawkeye and Last Chance. Each completed through simulated rider input, with real junctions and finish destinations. Expanded route coverage checks 336 route paths; route inventory includes legacy aliases.
- Actual speed-run input on Stampede and DiamondBack/Grizzly avoided ordinary trick pickers and retained all five hearts.
- Brett: sentence-by-sentence dialogue, Tame Dog unlock, green/blue/black perfect jumps, choice of Creekside/Bearclaw/Owl Bar, beer celebration, retry or concede, actual group lesson at Ray's Lift, back to Brett, buy his beer at Bearclaw. Duplicate rewards blocked; named saves work.
- RJ rescue kit check and rescue quest gating, Cam's paired lift and Mandan trip including Midway separation, Ollie Wormie and Simon Says/fire-pit quest, Kelly's solo/group lessons, Pipeline, Boot Hill, Terrain Park entry/exit, book/kids/cocoa tasks, save/new-game, stock purchases/sales, Sun Dollars and inventory checked.
- Four equipped trick slots, five learned tricks retained, swap and save/reload tested. I cannot inspect the save on your iPhone directly; your earlier two learned tricks may be the result of a fresh start or unfinished lessons. I have not granted tricks you did not earn.
- Malformed downhill results and simulated storage failures were tested, including book/kids reward rollback; the game does not silently bank an invalid payout.
- Sun Dollars: retained first-time explanation, one award per qualifying run, and existing redemption prices. Accessible purchases, trades, sale of equipped equipment and insufficient funds checked. Long-term economy pacing still benefits from your actual live playthrough.

## Review queue — start with the current game

1. [Play Build 126](https://snowday-at-sundance.aubinrenner.chatgpt.site/?build=126). First review the repaired fire-pit fork, East Village bridges/signs, stocked General Store, sad Ollie and new four-slot trick selection.
2. [Trail Shape Lab](https://snowday-at-sundance.aubinrenner.chatgpt.site/trail-lab/) — realistic trail-shape comparison; still awaiting approval. Live trail layouts unchanged.
3. [Bishop Cat Track review](https://snowday-at-sundance.aubinrenner.chatgpt.site/bishop-cat-review/) — optional historical-style branch toward Redfinger/Grizzly. Review only, not merged. 
4. [Ski Utah](https://snowday-at-sundance.aubinrenner.chatgpt.site/ski-utah/) — gameplay previously approved; Rob quest placement still needs a design decision.
5. [Snow Cannon](https://snowday-at-sundance.aubinrenner.chatgpt.site/snow-cannon/) — gameplay previously approved; quest/location still unassigned.

The RJ rescue, Ollie Simon Says, Terrain Park, Pipeline, Ski Patrol Boot Hill chase and Mandan rhythm gameplay already exist in the main game; the audit checked their connections. The old Mandan maze, Tame Dog animation lab, and earlier room previews have been superseded, not presented again as new approval requests. Friend quests not yet built (e.g., Tom's binding-break/Jib Saw and penguin slide; Kelsie, Rob, Caleb and other friends) are future development, not mysteriously missing runs. Historical Maverick Terrain Park stays where connected; a second historic park location has not been established for this era.

## What remains

The revised map and shop visuals need your eyes on the phone. No automated test can substitute for your visual taste. Trail Shape Lab and Bishop Cat Track remain separate until approved. Future work: exterior yurt sketch/Kelly position, remaining friends' quests, sound/music files (audio hooks are in place), and eventually multiplayer. Do not turn the single-player experience into multiplayer yet.

Recommended next: review one item at a time, starting with the live East Village/fire-pit connection.
