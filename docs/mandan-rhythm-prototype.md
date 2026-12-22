# Mandan rhythm-climb alternate
Standalone /mandan-rhythm/ only; no changes to main save, economy, trail network, or hike maze.
- Alternating left/right cues scroll into a timing line. Perfect and good steps build combos, progress, and points.
- A miss or wrong foot breaks the combo and costs stamina. B rests; forced recovery at zero stamina avoids a deadlock. No health damage.
- Splitboard has a shorter beat, wider perfect/valid timing windows, lower stamina cost, and greater uphill stride distance.
- Completion shows time, score, best streak, rests and personal best separately for each gear mode; retry or switch gear. This remains an experimental scoring loop pending player feedback.
- Same console and sprites as the first maze prototype. Both gear modes pass complete ideal timing loops, miss/recovery and fatigue tests.
- Second revision: six-lane DDR-like chart with directional arrows plus A/B. All options use physical D-pad selection and A confirmation, with no touchscreen interactions on the Game Boy display. MENU pauses or rests so B remains available as a rhythm note.
- Standalone demo Test Bag toggles possession; Equip splitboard is locked when absent with explicit refusal, and equipping succeeds when present. Real integration must use actual owned/equipped gear and existing approved separate hiking overlays with the layered avatar renderer. User approved the rhythm core; final integration not yet performed.
- Build 56: both Ray's Summit and Roundup Mandan trailhead use this game. Start/Equip/Leave appears on the parent console; inventory is actual owned gear. Unequipping splitboard restores an owned board. The iframe receives current three north-facing composited clothing/body PNG poses, then draws the selected separate board/tour overlay underneath. It cannot alter gear, coins, Sun Dollars, or health. Finish saves ridge arrival; quit returns to exact origin. No other mini-game prototypes included in this release.
