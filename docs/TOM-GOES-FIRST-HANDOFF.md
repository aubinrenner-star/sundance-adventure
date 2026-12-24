# Tom Goes First: handoff for Milo

Everything is in `dist/tom-goes-first/`. No existing file was changed. No main game, save, quest, repo or Site work was done.

## Run
Open `index.html` (or the single-file build). No server, network or storage needed.

## Integrate
1. Copy `dist/tom-goes-first/` into the game (it carries its own copies of art and font).
2. Listen for the result, in the same window as the game:
   `addEventListener('tomgoesfirst:result', e => ...)` or set `window.TomGoesFirstOnResult = fn`.
   If you embed it in an iframe, attach to `iframe.contentWindow` (same origin) after load.
3. Grant the Rossignol Jib Saw only when `result.success === true`.

`{ game:'tom-goes-first', version:1, status:'win'|'quit', success, levelsCleared, stars:[5], totalStars }`

- `win` fires only after all five story levels are cleared in one session.
- Quit (title, pause or wipeout menu, or `TomGoesFirst.quit()`) gives `quit`, never success.
- A loss emits nothing: the player retries that level.
- One result per session. "Play again" after a result starts a new session, so **make the reward idempotent**.
- Practice mode never emits.
- Closing the page emits nothing. Progress is not saved; a reload starts at level 1.

## Still yours
- Current outfit composition. Pass the composed rider in (a URL, image or canvas with a transparent background):
  `window.TomGoesFirstRider = src` before the game loads, or `TomGoesFirst.setRider(src)` afterwards (resolves false and keeps the supplied pose if it will not load).
  Supply one front-facing snowboard pose including the board. It is trimmed and scaled to 27 px tall, so art drawn near that size stays crispest.
  The same image is used for riding, the cartwheel, ducking and the finale. Test each outfit by eye.
- Reward, quest state, persistence.

## Art and design choices to approve
- Blake and Tom use the supplied front-facing art; no side-view poses were drawn.
- Park rails and boxes are the approved PNGs turned sideways and stretched. Kicker, roofs, ice, lifts and tree tunnel backdrop are drawn in code.
- The finale crops Blake above his board and sends the supplied snowboard sprite flying.
- `assets/slide-pad.js` was not in the source ZIP, so the D-pad handling is new (`js/app.js`).
- Added: a practice menu. No sound.
- Round two, from Blake's playtest: faster courses, double jump, duck, left/right moves Blake toward or away from Tom,
  a lodge and coffee shop to ride through, rooftop/street split routes, chairlift jumps, log rides, yurts, chairs,
  critters and a runaway snowball. The yurt, chairs, tables, beams, buildings and snowball are drawn in code.

## Files
`js/levels.js` courses · `js/routes.js` Tom's line (generated) · `tools/make-routes.js` regenerates it · `js/engine.js` physics and route solver · `js/session.js` result contract ·
`js/render.js` drawing · `js/app.js` screens and input · `shell.css` shell ·
`tools/build-single.py` single-file build

## Tests
- `node tests/tom-goes-first.test.cjs` 
- `python3 -I tests/tom-goes-first.browser.py` (Python Playwright + Chrome; set `CHROME=` if needed)

Tom's demonstration line is stored in `js/routes.js`. **After editing a course, run `node tools/make-routes.js`.**
Tested in desktop Chrome with emulated touch and phone sizes. **Not tested on a physical iPhone or in Safari.**

## Round three, from Blake's playtest (note the scope change)
- **Five levels now** (Blake asked for night skiing as a fifth). It is level five and now holds the K2 bindings finale; level four ends normally. Win requires all five.
- Tom no longer speaks and only hops where there is something to clear.
- Orange warning edges show only in the first half of level one; hanging obstacles must be ducked. Chairs and tables are indoors only.
- Icicle ledges crack and fall; the park has separate arched and zigzag rails.
