# Big Air Park prototype

Branch `big-air-prototype`, from Build 347 (`4478ade`). Page: `dist/terrain-park/big-air.html`. Nothing in the game links to it.

- `big-air-course.js` holds the five jumps, the scoring multipliers and the C-bend. The page loads it before the existing park engine.
- `park-engine.js` and `park.js` read that course when it is present. Maverick never loads it and is unchanged.
- Best scores use their own key, `sundance-big-air-prototype-records-v1`. The story save is only read, for Blake's outfit.

The jumps are shaped from the snow and drawn in code: roll-in, ramp, painted lip, tabletop, landing slope. Lips go mild, mild, moderate, stepdown, radical. Dense pines line both fences.

| Jump | Seconds in the air | Points |
|---|---|---|
| 1 | 1.1 | x1 |
| 2 | 1.7 | x1.4 |
| 3 | 2.2 | x1.9 |
| 4 | 2.7 | x2.5 |
| 5 | 3.2 | x3.2 |

The multiplier covers the trick, combo, variety, speed and clean-landing (gold center) points. Repeating a trick pays less.

Eligible: Ollie, Penguin Slide, Tame Dog, Backside 360, Indy, Frontside 180, Helicopter, Cat Track Flap, 2160 (jumps 3 to 5), and the three ski tricks. Left out: Nose Press and Tail Press (rail tricks) and Tripod (hands stay on the snow).

Test: `node tests/big-air.cjs`.
