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

## December 23, 2026 verification
Build 170, base a9dd0a8. All 75 Node suites passed on a clean checkout of a627c50. The subsequent Gin UI change fccf8c6 passed aubin-gin and the new gin-layout test, extended with a full simulated match (10–107). No physical iPhone or native Safari. All browser results below used controlled scene starts in a disposable Chrome test copy at 390×844 and 820×844. The two frames share a test origin. No staged launcher is shipped.
1. Bought the six-coin deck and saw the receipt, and picked up the ID. VM coverage includes all 17 shelf entries, cancellation, insufficient funds, resale, purchase failure and reload. Remaining manual work includes Deli, rentals, café purchases, save restart and cross-shop loops.
2. Returned early ID at Creekside, accepted the invitation, saw the Owl Bar sip, gifted cards and launched Gin. Repaired overflow, undefined empty pile and initial focus on Leave. Replayed draws and discards. VM confirmed the persistent unlock, scoring and retry paths. Play the book-first route and a complete match on hardware.
3. Equipped the pass and took Red’s to the summit, skipped the ride and opened Menu there. Automated traversal tested 342 paths and 43 named merge prompts. Remaining manual coverage includes off-route forks and reloads.
4. Started Easy Line, steered and tested jump/landing and crash feedback. Other park lines and equipment upgrades need manual coverage.
5. Opened and dismissed Brett’s deck greeting. Full NPC sequences still require manual testing.
6. Tested Menu, back, navigation and Gin controls. Physical touch, contrast across weather and smaller displays remain pending.
7. Replayed staged solo lesson to lineup and one coin in both sizes. Automated game-flow covered fresh start, group catch-up and payouts. A continuous unassisted Build 170 browser playthrough remains pending.
