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
