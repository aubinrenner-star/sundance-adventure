# Release audit — Build 305 candidate (December 25, 2026)

**Recommendation: READY WITH KNOWN LIMITATIONS.** No open P0 or P1 defects are known. Nothing was deployed.

- Candidate: branch `claude/release-audit-298`, BUILD 305 (merges integration Build 304, `2d11a63`).
- Rollback: `origin/integration-current` at `2d11a63` (Build 304). Earlier: `279a5d3` (303), `df5e678` (298), `28900e0` (288).
- Isolated browser profiles only. Real saves, master, production and approved art untouched.

## How it was tested
- **P = played** in Chromium with real key/touch input, from the title through every friend quest, the finale, all 26 credit pages and post-game. A helper script read game state to steer and time some minigames. The playthrough ran across Builds 288, 298 and 304 on one continuing save; no single uninterrupted run was made on 305.
- **A = automated** (test suite, random-input testing, damaged saves, layout measurement).
- **N = not tested.**

- Automated suite on Build 305: 190 of 190 test files passed.
- Automated suite on Build 306: all 191 test files passed (three needed their expected image path updated, then passed on rerun).
- Build 307 changed only the offline setup (`dist/sw.js`): every test that touches it passes, and the live site was checked after publishing.
- Automated suite on Build 308: all 195 test files passed (one needed two sprite copies made byte-identical again, then passed on rerun). A random masher ran inside all 17 replay minigames and 12 trails with no errors.
- Repaired in 308: music did not return after leaving and reopening the game (P1).
- Repaired in 309: two open tabs could overwrite newer progress (P0, lost progress). `tests/two-tabs-browser.cjs` added.
- Repaired in 310: Ski Utah students shook and teleported while following Blake (P2). Measured before: 66 jumps in 268 walking frames and 629 facing changes in 502 riding frames. After: no jumps and no shaking in 2,403 riding frames. Suite: 195 of 196 in one run; the two-tab test had a timing flaw under load, was corrected, and then passed 16 of 16.
- Repaired in 311: riding friends teleported up to 71 px while walking (P2), now glide. With 3 or more friends the Ski Utah class lined up off screen (P2, introduced in 310), now beside Blake. Checked in a browser: Grizzly Bowl with the class exits at Flathead by default; Sunnyside leads to Jake’s or Ray’s; the class follows on lifts and other runs.
- Repaired in 312: quest companions stood still and then lurched while walking (P2), now steady. Blake snapped to mid-trail by up to 19 px, and Brett jumped by up to 77 px, where trail sections join (P2). Measured in a browser before and after. Suite: 196 of 196.
- Automated suite on Build 309: 196 of 196 test files passed in one run.
## Coverage
| System | Result |
|---|---|
| Title, New Game, Load, Continue path, named saves, overwrite, reload mid-run and mid-credits | P + A pass |
| 18 damaged/partial/old-style saves | A: all opened to a playable state, whole-file damage restored from autosave |
| Friend quests: Cam, Brett, Rob, Caleb, Kelsie, Tom, Kasey, Kenzie | P + A pass |
| Family: Aubin's ID, RJ rescue, Ollie run + Shadow Tag, kids to Caleb, Owl Bar, Gin match (135–7) | P + A pass |
| Finale ride, 26 credit pages, replay, post-game | P + A pass; layout checked at 320 and 390 px |
| Minigames | All played at least once; 17 replays opened and closed twice with no errors or lost coins |
| Lifts and trails | Main routes P; remaining trail/junction combinations A |
| Skis on every trail | A (browser), sample P |
| Shops, wardrobe, Bag, camera, photo save | P + A pass |
| iPod | P with generated tones on Build 298; the simplified 299+ player is A only |
| The 83 private recordings | N: not in this repository |
| Performance | 60 fps at 4x CPU slowdown, heap flat near 8 MB over repeated runs |
| Random input | 410 conversations from 3 save points: no errors, broken text or stuck screens (Build 298 code); 66 more on Build 305, clean apart from the expected missing song list |
| iPhone Safari, real touch feel, audible sound, phone-call interruption | **N** |
| Live site | **N**: requires sign-in |

## Repaired in this audit
| Pri | Issue | Repair |
|---|---|---|
| P1 | Any run with Ollie did not count unless it began at the summit | Any run now counts, then Shadow Tag |
| P1 | Replaying Grizzly Bowl after returning the kids could ask for them again | Game plays, run continues, no second return |
| P1 | Skis were refused on some trails | Allowed on every trail |
| P2 | Aubin could leave before the kids were safe | Kids are found, returned, then sent to Caleb first |
| P2 | Blake drawn wrongly in the Grizzly game | Upright on own board or skis |
| P2 | Brett's challenge started without Tame Dog selected | Tame Dog is ready in the first slot |
| P2 | "Have a beer with Brett" at a counter asked twice | One step |
| P2 | Shop descriptions cut off | Smaller text, D-pad scrolling, "More" hint |
| P2 | Liftie said to check the Bag where gear cannot be changed | Points to the Locker Yurt or ski shop |
| P2 | Unclear speakers, clipped prompts, vague Dani choice, abrupt "Bye" | Name tabs, paging, reworded |
| P2 | Tom gave away an iPod he said was a loan | Lent for the day, can be returned |
| P3 | iPod last row, terrain park results, "Back to games" button clipped | Fit on small phones |
| P3 | Gin ignored Z/X/M after a mouse click; Wonderboy spelling varied | Fixed |
| P1 | On a site hosted in a subfolder (GitHub Pages), the finale crew, riding companions, Kasey's students and ride gear failed to load | Paths corrected; `tests/public-paths.cjs` added |
| Tests | Six stale browser tests repaired; obsolete `caleb-quest-browser` retired | Caleb is covered by `caleb-quest-host`, `connected-caleb-victory` and `rental-sort-browser` |

Builds 299–304 (merged) also repaired the empty summit gathering, student placement, Cam boarding and save rollback, rented gear versus the Jib Saw, and race gear checks.

## Open items
No known release blockers. Build 306 repaired the remaining P3 items: Gin exit warning, snowcat hint, dot separator, both Navajo finale signs, review pages and missing song list in the public site. The public iPod plays the original soundtrack; the 83 recordings stay private.

## Decisions for Aubin
1. **Sign-in.** The site asks for a ChatGPT login. Confirm Blake can get in.
2. **Music.** 83 commercial recordings are fine to weigh for a private gift, but publishing them openly needs permission from the rights holders. Recommendation: keep the site private.
3. **Caleb's shop wording** is still marked as placeholder awaiting approval.
4. **Lift Operator** speeds up within a shift, and replays restart at easy. Leave as is, or ramp?

## Saved games on iPhone
WebKit deletes a site's stored data after seven days of Safari use without a visit. Home Screen web apps are exempt (https://webkit.org/tracking-prevention/). Blake should add the game to the Home Screen **before** starting and play from that icon, since a Safari game may not carry over. Options > Back up saves is the safety net.

## iPhone checklist
1. Open the link signed in as Blake would be. Add to Home Screen. Open from the icon.
2. New Game, get dressed, walk with the D-pad. No page scroll, zoom or back-swipe.
3. Check nothing is hidden by the notch or home bar; turn sideways for the "upright" message.
4. Sound: title music, silent switch, lock/unlock, take a call, return. Music resumes once, not doubled.
5. Ride one run: steer, brake, hop, land a trick.
6. Play one minigame and leave with MENU.
7. iPod with headphones item: play, pause, skip, volume, leave and return.
8. Take a selfie and Save Photo.
9. Save, close the app fully, reopen, Load Saved Game.
10. Play 30 minutes; watch for heat, slowdown or a reload.

## Play time
- Measured: finale ride about 110 s; full Mandan hike about 66 s; a full summit-to-base run 94–212 s; Gin match about 45 s at script speed. The test save's clock read 2 h 10 min at the finale, including idle time but with scripted play.
- Estimated (not measured with people): normal playthrough 4–6 hours; completionist 8–12 hours.
