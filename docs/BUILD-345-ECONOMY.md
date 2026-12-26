# Build 345 economy review

Branch `economy-fixes`, from Build 344 (`87f6ec8`). Not deployed and not merged. For Milo to review.

## Why money piled up

| Source | Build 344 | Problem |
|---|---|---|
| Group lessons | 8 to 11 coins every 2.5 minutes, no limit | By far the best income, about 264 coins an hour |
| Repeat runs | Full 3 to 5 coins every time | Lapping one trail paid as well as exploring |
| Terrain Park, Boot Hill | 10 coins per game per ten minutes | A second steady income |
| Ski Utah | 1 Sun Dollar for every new best | Beating a score by one each time could earn up to 99 |
| Sun Dollar rewards | Snacks, four souvenirs and passes he does not need | 33 or more to earn, little worth saving for |

Quest rewards are small, paid once, and were not the cause. Selling gear back never makes a profit.

## What changed

| Item | Was | Now | Reason |
|---|---|---|---|
| Trail ridden before | 3 to 5 | up to 2 | New trails pay best. A first ride that earns 2 or fewer does not use up the full payout |
| Group of 4, later lessons, perfect | 8 to 11 | 4 to 6 | Still the best steady work, no longer a flood. First lessons are unchanged |
| Terrain Park and Boot Hill limit | 10 | 6 per ten minutes | |
| Ski Utah | Every new best | A new best in the next group of five (1-5, 6-10...) | At most 20, was 99 |
| Caught on Boot Hill | Up to 5 coins | All Sun Dollars, no coins | Requested |
| Ski Shop redemption | None | Wax 1, first aid 2, gloves 3, helmet 4, splitboard 8 | About 3 to 4.5 coins of value per Sun Dollar. First aid support was already in the code, unused |
| Day Pass reward | Always listed | Hidden once Blake has his Season Pass | It would waste 7 Sun Dollars |

Every shop price, quest reward and first-lesson payment is the same as before.

## Boot Hill rules

- Warned with the exact amount at the encounter and on Leave Chase. With Cam the chase cannot be declined, so the warning comes before the run, including on Mandan, which can fork into Boot Hill.
- Leaving through the menu counts as caught, as it did before.
- Map stars stay. Trail goals pay again, once per trail per capture, up to the number taken, so being caught on purpose never gains anything.
- Closing or reloading the page during a chase takes nothing. This protects an interrupted phone.

## Balances (model, not measured play)

`node tools/economy-sim.cjs` reads prices and pay from the game. Trail counts, skill and lesson counts are assumptions at the top of that file. It leaves out lost-and-found sales (about 1.4 coins each), starter gear sales, and food.

The model counts 60 coins of story purchases: splitboard 36, whiskey 12, cards 6, cocoa 3, Wormie 3. Optional shop gear is another 155.

| Stage | Earned, 344 | Earned, 345 | Left after the 60 |
|---|---:|---:|---:|
| Early | 29 | 26 | not all needed yet |
| Middle | 79 | 66 | 6 |
| Finale, story only | 117 | 99 | 39 |
| Finale, almost no lessons | 71 | 71 | 11 |
| Completionist | 384 | 256 | 196 |

Worst case, with no coins and every trail already ridden: 18 runs or 9 group lessons for the splitboard, or 8 Sun Dollars.

## Older saves

Coins and Sun Dollars already held are kept exactly. Every trail pays in full once more on an older save, because Build 344 did not record it.

## For Milo to decide

1. **Splitboard for 8 Sun Dollars.** It gives saving a real goal and a second route to a required item. Remove its row in `sunRewards` if it should be coins only.
2. **Lessons have no time limit.** Pay is about halved. If money is still loose in playtesting, a limit per ten minutes is the next step.
3. **Buddy Pass removed from Sun Dollar redemption.** Existing inventory and ordinary ticket purchase behavior are retained until a gameplay use is designed.
4. **Reloading during a chase avoids the penalty.** Closing that gap would also punish a player whose phone interrupts the game.

All amounts are in `SUNDANCE_ECONOMY`, `lessonPayout` and `sunRewards` in `dist/index.html`.
