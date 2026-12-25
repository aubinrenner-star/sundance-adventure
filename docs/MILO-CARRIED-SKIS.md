# Art request for Milo: skis carried on the Mandan hike

The game now lets Blake carry his skis up the hike. The current images are simple stand-ins. Replace these files in `dist/mandan-hike/assets/` using the same names; no code change is needed.

| File | Shows |
|---|---|
| `carry-skis-idle.png`, `carry-skis-step-a.png`, `carry-skis-step-b.png` | Blue rental skis |
| `carry-shop-skis-idle.png`, `carry-shop-skis-step-a.png`, `carry-shop-skis-step-b.png` | Orange and green shop skis |

- 64 x 64 PNG, transparent background, hard pixels (no smoothing).
- Draw only the skis. Blake is drawn on top, seen from behind.
- Upright pair on Blake's left. Match the position of `carry-splitboard-idle.png` (x 13 to 22, y 10 to 56).
- `step-a` and `step-b` follow the matching `carry-splitboard-step-a/b.png` positions.
- Bump the cache name in `dist/sw.js` and the BUILD number when the files change.
