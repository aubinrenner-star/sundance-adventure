# Three more hidden Sun Dollars (Build 204)

Apply sun-dollar-spots-204.patch. It applies on a clean 204 and on top of the bag, outfit and menu patches.
Then bump the cache name in dist/sw.js (left out so the patch does not collide with the menu patch).

| Spot | Area | x, y | Save id |
|---|---|---|---|
| Among the trees, upper left | Jake's Upper | 96, 36 | jakesDollar |
| Far left corner by the railing | Bearclaw deck | 20, 98 | deckDollar |
| Near the trees, top left | Midway | 36, 40 | midwayDollar |

Move one by editing `hiddenSunSpots` in the three HTML files. Keep the save ids.
Existing saves can collect all three.

Economy: one-time coupons. With parking lot, fire pit, staff locker and Cocoa Emergency, the findable
total goes from 4 to 7 (run and Kelsie awards are extra and unchanged). 7 equals one Day Pass.

Checked in simulated iPhone Chromium (tests/sun-spots.cjs): reachable, picked up once, kept after reload.
Full tests on clean 204 + this patch: the same 23 files fail as without it. Not tested on a real iPhone.

For Aubin: the existing pickup line says "in the snow", which reads oddly on the wooden deck.

Milo: integrated on Build 212. Actual host route collision check, failed save retry, one-time collection and reload pass. Deck has context-specific wording.
