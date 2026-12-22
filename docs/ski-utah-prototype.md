# Ski Utah — standalone prototype

Entry: `dist/ski-utah/index.html` (copy the directory, test and this note to the corresponding Sites checkout folders; no master game changes). Run `node tests/ski-utah.cjs` from checkout.

Fictional classroom Snake: 10×10 playable snow grid with the tree boundary as the only field hazard. Blake and two actual student sprites start in a line, each coin caught creates exactly one new student, and every 280 ms the line advances one cell. All four physical directions, immediate reverse inputs ignored, one queued turn per step. Vacating tail is legal unless the line grows. No camera movement or indoor game-screen controls. Fill the board to win. OOF results show class size, collected-coin count (the score), time and best. The strict new record earns exactly one isolated demo coin, not the contacts' score value or live currency.

Approved assets: cropped, alpha-composited Blake snowboard frames from V27 approved base and staff/gear layers, and unmodified-styling crops of four existing snowboard student directional motion sets; no invented student characters/data. Existing pine, coin and Monogram Extended font. Game Boy console matches the main design. All storage is standalone `ski-utah-demo-record-v1` only. No paid lesson or main economy changes.

Deferred IDEA ONLY: Rob's Ski Utah quest (friend overwhelmed by large class; Blake helps). Potential +1 quest coin and some value for caught coins only if approved and rebalanced later. User raised concern about inflation, including large Pipeline coin totals; preserve catches as score and separate demo record reward now, rebalance all run/quest economy before any master integration.

Tests cover initial two students, exact growth per coin, safe spawn, legal grid turns, tail vacating, self/tree collision, full board finish, strict record ties/reload, real source UI in mocked console DOM/canvas physical control and replay. No actual iPhone visual browser verification performed.

- v70: 245 ms steps and two queued legal turns; 105 ms sprite glide between true grid positions, slightly larger smoother-rendered existing person sprites. Actual coin and body/wall collisions remain grid-based.

- v72: first three catches retain 245ms cadence; subsequent catches speed up by 5ms to a safe 115ms minimum with smooth movement and two legal buffered turns. A strictly better class score now earns one demo Sun Dollar, not a regular coin. Existing best and prior demo coins retained; no conversion to Sun Dollars or master integration.

- v73: device focus/blur no longer opens Menu; only an explicit MENU press does. A truly hidden document freezes the simulation silently and clears held button visuals. Returning to it resumes without a restart screen.

- **Approved by Aubin, December 22, 2026:** v73 standalone is approved for future integration. Preserve the smooth D-pad turns, accelerating class size, tree border, and genuine record Sun Dollar. Location, quest and master-game payout remain deferred until Aubin chooses where it goes. No master integration yet.
