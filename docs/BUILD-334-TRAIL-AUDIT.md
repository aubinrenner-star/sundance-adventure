# Trail length audit (Build 334) — report only

Nothing in the trail data changed. Game lengths come from the live route data in `dist/assets/trail-routes-v35.js`. "Map" is the length of the same run as already traced from the printed 2017–18 resort map (`MAP_SHAPES`), in tracing pixels. That map is a tilted painting, so read the ratios as relative, not as a survey. The typical run in the game is about 3.5 game units per map pixel (middle half: 2.7 to 5.0).

Seconds are game length divided by the starting speed of 32, with no boost, falls or jumps.

| Run | Game | Map | Ratio | Seconds | Reading |
|---|---:|---:|---:|---:|---|
| Beyond the Edge | 480 | 120 | 4.0 | 15 | In range |
| Montoya (3 parts) | 700 | 130 | 5.4 | 22 | Long |
| Navajo, green | 660 | 166 | 4.0 | 21 | In range |
| Navajo, blue (3 parts) | 660 | 159 | 4.2 | 21 | In range, matches green |
| Cotton Mouth | 370 | 57 | 6.5 | 12 | Long for its line |
| Upper Outlaw, from Jake's | 390 | 207 | 1.9 | 12 | **Short** |
| Outlaw | 780 | 93 | 8.4 | 24 | **Long** |
| Stampede, from the summit runs | 350 | 141 | 2.5 | 11 | Short |
| Stampede | 390 | 155 | 2.5 | 12 | Short |
| Lower Stampede | 392 | 119 | 3.3 | 12 | In range |
| Ray's Run | 240 | 122 | 2.0 | 8 | **Short** |

## Ray's Summit to Ray's base

| Way down | Game | Map | Ratio | Seconds |
|---|---:|---:|---:|---:|
| Beyond the Edge, last of Montoya, Stampede | 2,072 | 689 | 3.0 | 65 |
| Blue Navajo, Montoya, Stampede | 2,512 | 784 | 3.2 | 79 |
| Green Navajo, Jake's, Outlaw, Stampede | 3,087 | 926 | 3.3 | 96 |

The order is right: Beyond the Edge is the quick black way down and Navajo through Jake's is the long way round.

## Mismatches

1. **Outlaw is out of balance around Midway.** On the map the part from Jake's to Midway is more than twice as long as the part below it (207 to 93). In the game it is half as long (390 to 780). Swapping the two lengths would match the map and leave the full run the same. Outlaw's race gates sit on the lower part, so they would need checking.
2. **Montoya is longer than Beyond the Edge in the game by almost half (700 to 480).** On the map they are close (130 to 120). About 520 for Montoya, or 650 for Beyond the Edge, would fix it.
3. **Ray's Run and the two Stampede parts are short**, so every way down speeds through its last third.

## Connections

These match the map: Beyond the Edge joins the last part of Montoya; Montoya ends at Midway or carries on to Stampede; both Navajo lines meet at Jake's Upper and go on to Outlaw; blue Navajo passes Cotton Mouth first, then Montoya.
