# Sundance one-hour audit — Dec 22, 2026
Requested at 7:06 PM Mountain, checkpoint/report due approximately 8:06 PM Mountain.
Baseline: private Build 138, commit ce57d9ba346c68aa0eefe5b4bad4dbf24e2248a1.
Scope: actual gameplay and navigation, asset/rendering, saves, quests, items/economy, controls, trick/score, latest Rob/Patrol, all existing tests. Repair only verified bugs; preserve approved behavior and leave undecided art, snowcat, trail shapes, multiplayer and unspecified trick rewards unimplemented pending review.
Status: audit initiated; regression suite running. Targeted independent audits on quests/chase/Rob, visuals, economy, downhill/tricks.

## First pass (Build 139, in progress)
Baseline regression run: 51 existing CJS suites plus PNG asset audit. Existing yurt-split test failed only because it expected the superseded free-cocoa label “Take the tin”; updated the assertion to the live workbook choice (“Do you have cocoa for the yurt?”) and verified the real paid purchase flow separately.
Verified repairs:
- Ski School can lend replacements for **already-owned, sold** essential gear (board/bindings/staff reds/skis/loaner boots). Loaners are persisted, equip normally, are not saleable (no infinite sell/reclaim coin loop), and no new money or paid gear is granted. Original sales still allowed.
- Parking coin, book and pickup transactions, Kelly check-in, locker initial gear, reusable Baileys, Nadia learning, Cam gear quest/pack/accept/cancel and Mandan hike record now require successfully committed progress before issuing success notices; tested rollback scenarios. Cam tour will not start with the wrong board if an equipment write fails.
- Rob race MENU exits even before iframe ready; after loading it can exit the intro. Existing pause/retry/leave and one-time win remain.
- Pipeline free glide with zero learned tricks: B can land a neutral wall launch in the green zone without points/mastery. Miss the timing and normal crash penalty still applies.
- Pipeline tricks learned but not selected in downhill slots use the same frozen start-of-run mastery values and repeat discount as selected moves (125/100/63 instead of unfair 125/112/70). Downhill learned list scrolls selection into view. Park/Pipeline prep displays all six known moves without overflow; quick picker remains four.
- East Village lower bridge: removed a one-pixel water collision gap; independent BFS verified both exits, all storefronts, and bridge ends still reachable. Tailgate props now depth-sort by actual footprint, preventing Blake's boots appearing over the foreground when standing behind them. Assets/placements unchanged.
- 26 native render views and 268/268 art loaded in current Build138; no other verified visual defects in the scoped scenes. Local Chromium binary unavailable, so headless Playwright mobile smoke could not run; do not claim it did.
- 1,334 unique SW precache assets resolve, no duplicates. Main variant script keys verified against Master Dialogue (462 live entries). Added four editable Ski School loaner dialogue entries. Existing routes and all nine once-missing runs remain; 336 routes tested. Rob race 250 seeded skilled tests: 236 wins, zero blind-boost wins; timing unchanged.
- Unapproved drink poses, snowcat prototypes and optional historical trail-shape comparisons remain separate. Rob race reward remains unspecified until Aubin chooses the trick.
- Full post-patch regression run pending completion before publishing. Check /tmp/sundance-hourly-audit/final-tests.txt, then rerun against exact final commit as needed. 
First-pass post-patch suite: **54/54** (53 CJS suites + sprite asset audit) passed. The final individual Cam/loaner workbook changes were also re-tested by hourly-audit and cam-trip; local browser unavailable as noted. First batch ready for private Build 139.
Next pass: repair verified atomic save failures in lesson completion, RJ and Ollie quest decisions, Brett challenge and first aid; fix swipe-across standalone continuous controls; rerun targeted and overall tests, then verify private live playback.
