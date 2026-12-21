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
