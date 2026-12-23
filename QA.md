# Build 170 QA
Run bash scripts/check.sh from the root. Use isolated saves. Inspect QA-INVENTORY.md (regenerate with node scripts/inventory.cjs) for scene coordinates, items, routes and tests. Each section requires browser play and save/reload checks in addition to the named VM tests. Verify touch on hardware separately.

1. Village — general-store-stock, cocoa-retail, yurt-split, deli-main, east-village. Check prices, insufficient balance, sold goods, return doors and repeat rewards.
2. Aubin — aubin-gin, owl-main, rj-quest. Verify early and normal pickup, gift, return, knock, gin, undercut and recovery.
3. Navigation — mountain-routes, trail-junctions, lift-decorated. Exercise fork waits, exits and reloads.
4. Riding — terrain-park, park-outfit, downhill-difficulty and tricks. Test removal of gear and landing timing.
5. Friends — Brett, Cam, Kelsie, RJ, Ollie and Rob suites. Inspect prerequisites, companion conflicts and one-time rewards.
6. Global — save-sessions, font-gate, slide-pad, room-render, hourly-audit. Exercise restart, denied storage, menus, orientations and release.
7. End to end — game-flow plus continuous play from a new browser profile through school, shops, mountain, return and reload.

Initial integration exposed stale fixtures for stock counts, duplicate cocoa, the optional Talk menu and Brett’s expanded dialogue. Updated the checks and removed a global renderer dependency. Reproduced ID start and Owl Bar save failures, added retry feedback and tested rollback and recovery. VM tests do not certify animation, physical touch or actual Safari.
