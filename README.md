# Sundance Adventure — Phase 0
A mobile-first private game prototype. Static assets in dist/ can be hosted on any HTTPS static host or tested locally. No build tooling or dependencies required.
Controls: D-pad (or arrows), A (Z/Enter), B (X/Escape), Menu (M).
The prototype supports immediate exploration, collisions, scrolling overhead map, NPC dialogue choices, inspectable starting inventory, local base map, and quest preview. The lodge, map, and sprite geometry are provisional. The actual mountain, lifts, snowboarding, quest execution, and full game saves remain future work. The web app manifest and icon prepare the game for standalone home-screen use.
No client tracking or analytics. Instructor encounter flag is stored locally.
Development decisions: use original low-resolution art, black D-pad, burgundy A/B, optional interaction, and keep K2 Step Ins joke.

Phase 0 version 4 decisions:
- All first conversation replies enthusiastically defend the K2 Step Ins. Conversation remains optional.
- Keep the approved movement pace and touch behavior. In-game text is now a crisp monochrome raster of the existing bold monospace face.
- Quest log includes named quest, issuer, objective and status.
- Next artwork milestone: design Blake and instructor sprite sheets with front/back/side views and walk frames, after navigation and character proportions are approved.
- Trail Map currently contains the base preview. Expand to accurate full-resort overview and zoom controls once official winter map geography is verified.

## Phase 0 v5
- Original nav pointer handlers, 100 px/s movement, tap nudge and release/cancel behavior retained. Node test `node tests/game-flow.cjs` exercises all directions including simulated touch taps, holds, release/cancel; actual iPhone Safari still requires a physical device.
- World still rendered in 160×144 pixels. Dialogue, menu labels and world sign lettering are sharp native-resolution monospace; tested at 390 CSS px in desktop Chrome with normal zoom.
- Instructor's optional three-way opening leads to lesson information, one bindings joke branch, or exit. The quest appears only after lesson info and its requirement are learned.
- Physical map board unlocks persistent single brochure only via Take a brochure. Portable overview toggles between the schematic mountain and the local base. The overview is original prototype art, representing the whole resort's major zones and representative routes; it is not an exact ski-navigation map. Source: official 2026–27 winter trail map https://www.sundanceresort.com/site/assets/files/7710/26_27_winter_trail_map_final.pdf and mountain report https://www.sundanceresort.com/mountain-report. Exact trail geometry and difficulty mapping remain separate mountain design work.
- Original pixel icons, saved equipped flags, and Bag item detail screens; character visuals remain unchanged.
- The lift loading area, lodge interaction and existing world scope are unchanged.

## Phase 0 v6 — Old Ray’s Base
Village layout follows the supplied historic property map: ticket office north of Creekside, ski school yurt across the path, Ray’s loading area on the west, Owl Bar and bridge toward Deli and General Store. The pond and Rehearsal Hall are boundary landmarks. Compressed game geography is not a surveyed reconstruction. The 2017–18 mountain map situates beginner practice near the base; the short playable practice and Ray’s laps are schematic, not actual historic runs. Map art remains a placeholder. Enter Creekside, approach the stairs and press A for Sundance Mountain Outfitters. A at the ticket office awards the pass; ski-school teaching requires equipped red pants from the locker. Both snowboard and bindings must be equipped for all laps. Teaching uses a short prototype lap, no full lesson simulation.
Original transparent placeholder art lives in dist/assets/items/*.png. Monogram Extended is the creator's font from https://datagoblin.itch.io/monogram/devlog/30375/monogram-extended-is-out (official https://gitlab.com/datagoblin/monogram source, license in assets/fonts/LICENSE.txt). Font trial applies to ticket dialogue and ski-school route sign popup. Other text retains the approved font. 
Run node tests/game-flow.cjs for simulated pointer and collision-aware gameplay regression tests. Actual iPhone Safari testing requires a physical device.

## Phase 0 v7 — Get Ready and connected Lower Village
On first launch of v7 the player starts shirtless in white shorts, with all nine gear items owned but none equipped. Up/down selects; A toggles; B finishes. The wardrobe is available at Blake's locker and a changing spot downstairs at Sundance Mountain Outfitters. Both pants share a slot; the rest are independent. Gear renders on the original layered player art in both the preview and the walking world. The four approved original Drive PNGs (jacket, board, boots and bindings) are embedded unchanged. Other icons and player layers are placeholders. 
The ticket approach, Creekside/yurt lane, Ray's base and pond/landmarks branch are separate scrolling maps, linked by reversible path-edge portals. Relative building relationships draw on the pre-remodel property map; the rightward progression is a compressed navigational layout, not literal compass directions. General Store, Deli, Owl Bar, pond and Rehearsal Hall are landmarks only. Whole mountain art remains schematic. Free-riding only checks pass, board and bindings; teaching additionally checks Staff-Issued Reds. The bike helmet remark is triggered once if equipped when boarding; a later helmet item may trigger an upgrade-specific remark. No new upgrade shop system in this pass. Version-specific local storage starts the new opening without altering older v6 progress keys. 
Run node tests/game-flow.cjs for the gameplay regression including all reversible links and conditional gear reactions. Physical iPhone testing remains pending.

## Version 8
- Monogram Extended on world signs and all game menus; bottom dialogue with separate response stack.
- Approved booth, standalone ticket sign, starter item, brochure, pass and coin art. Day pass temporarily shares the staff pass illustration.
- Categorized wardrobe and Bag; returning on the opening path reopens dressing without resetting quests.
- Free staff pass grants Report to Ski School, check-in awards one coin and unlocks Teach One Lesson. Active/Completed quest views and one-time parking finds persist.
- Day pass costs 100 coins and is tied to the current in-game day; there is not yet a day-advance loop. Opening area only yields three coins currently.
- Walk-through cafe and yurt doors and clean unoutlined paths; previous D-pad maintained.
- Run `node tests/game-flow.cjs` for the regression suite. Phone-width visuals checked in desktop Chrome, not physical iPhone Safari.

## Version 9
- Approved edited 46×24 Lower Village tilemap, 186 path cells, and final compact pull-off/open fire-pit finish. Connected north-east Ray's Base and east landmark exits. Building and sign sprites use the approved transparent PNGs.
- Creekside café uses supplied entrance-window artwork and collision layout, with an east Ski Shop staircase and the existing changing room downstairs. The walk-up door is at the south-facing red deck; there are no exterior stairs or bridge.
- Instructor readiness check unlocks talking to the student lineup; the lesson begins only with the group's explicit Start lesson choice.
- Historical 256×256 square map uses approved region rectangles and traced routes. Board menu supports View, Take Brochure, Leave; the Bag map uses position anchors in the world, with an interim chair stop that allows viewing the map while riding. Run markers map current prototype progress to approximate traced mountain positions rather than a full playable mountain simulation.
- Always open Get Ready with saved equipment/progress intact, and wrap item names in category lists.
- Regression: node tests/game-flow.cjs. Reviewed phone-width screenshots in desktop Chrome; physical iPhone not tested.

### Sync dialogue for each release

The game’s wording comes from the [Live Dialogue tab](https://docs.google.com/spreadsheets/d/1ktlIrsGbGZN6siBqnz3mLbxtiUj_wPFVVXdxxN87Glc/edit#gid=41919). The Draft Dialogue tab is planning material only. Read `Live Dialogue!A4:E400` through the authenticated Google Sheets connector, save the returned `values` or its JSON object to a temporary file, then run `node scripts/sync-dialogue.cjs /path/to/export.json`. Change wording in column D; do not change keys or remove numbered placeholders. The import fails on unknown, duplicate or missing keys and invalid placeholders. Commit the generated `dist/assets/dialogue-sheet.js` and rerun the tests before publishing. Game screens look up the bundled rows by stable key; the game does not connect to private Google Drive, and wording changes go live with a new deployment. Quest conditions, coin math, and branching remain code, not spreadsheet formulas.

Gear sales include equipped gear, which is removed from the outfit only when a sale or trade is confirmed. The Buy Gear list appends sold starter/staff pieces at their sale price for buyback. Quest objects and passes are not gear. This does not create coins from repeated buyback and resale.
