# First playtest — original 1–60 reconciliation (Build 353 audit candidate)
December 28, 2026. This is a requirements audit, NOT a release certification.

**Source of truth:** Aubin's original 1–60 playtest message (December 23 Mountain time), reproduced verbatim in [DEC23-PLAYTEST-REPAIRS.md](DEC23-PLAYTEST-REPAIRS.md). The original has exactly 60 top-level requests and 35 indented bullets, many with multiple acceptance conditions. Numbers below are the original order, not a regrouped checklist. Also cross-check the December 26 first complete playthrough list and December 27–28 follow-ups (appendix). Latest user decisions supersede older requests; do not silently revert them.

**Baseline:** B352 published main 94c7ae9271c3cc299102bf24d973baee87a62d96, tree 6d404673f4dbae2aa4ad13bcc31356e03cf54b87. Rechecked the integrated B353 V5 tree 050939cf4f284ae4c3925e1dbbdb48ac18f48fc2 and added narrow Handle Tow and wax selection corrections. This candidate is separate from main/Pages. V7 reconciles the separately approved icons, objective Cam/Caleb functional corrections, Tom murmur, Wormie and compact Midway. Creative character rewrites remain excluded pending Aubin's individual review.

**Key:** ✅ = implementation and relevant automated evidence; 🟡 = partial or outstanding evidence/nuance; ⬜ = open repair/design; ⏸ = superseded, explicitly deferred, or optional creative work. Automated VM, real engine RAF, native canvas and simulated input are not a physical iPhone playtest. See test status ledger for details and gaps. A check does not mean published.

## Remaining first-batch work, in priority order (combined V7)
1. **Physical iPhone acceptance:** verify actual touch control, rendering, audio balance/tempo, navigation, notices and saved progress in the integrated build. Automated, simulated input, and native canvas tests do not establish on-device Safari behavior.
2. **Dialogue:** Aubin is reviewing individual character dialogue and personalities herself. Continue concurrently with technical repairs. Small functional dialogue changes and changes specified in the second playtest list can proceed without waiting for final personality review. Cam/Caleb functional topic accessibility is reconciled.
3. **New exploration design (#15):** DEFERRED by Aubin Dec 28. Prioritize functional playtest bugs before new snowball/snowdrift or other hidden finds. Existing item/search repairs are tested.
4. **Deferred decisions:** Buddy Pass usage; private iPod recording import on Blake's phone. Caleb clinic decision CLOSED: Dani teaches snowboard clinics and Jerry teaches ski clinics; Caleb does not teach a clinic. Get Ready redesign canceled; original wardrobe retained. Finale huddle art proposal is not included without separate approval.
5. **Auditable candidate:** the completed patch remains off main and GitHub Pages. The user may review screenshots, verify the remaining physical checks, and approve publication separately.

## Original 60 requests, with every subcondition retained
| # | Original request and subconditions | Rechecked status and evidence |
|---|---|---|
| 1a | All global quest/update banners, including Kenzie and Ski School: shorter, readable; slides away. | ✅ `quest-notices`, `notice-passive`: compact automatic timing, ordered queue, real movement, history, no accidental NPC reopening. Phone timing still needs Aubin's eyes. |
| 1b | Pressing A should not reopen NPC; dismiss early with B. | ✅ A remains gameplay input, no accidental reopening. ⏸ Early B dismissal was replaced by the approved passive model so B still boosts/backs normally; no forced click. |
| 1c | Smaller banner, remove “New Quest:” prefix. | ✅ Compact notice no redundant New Quest prefix; history retains full event title. |
| 2 | Targhee first and repeat prompt ("again"). | ✅ `KENZIE_ASK_AGAIN`, “Ask about Targhee again”; `kenzie-quest-host` plus simultaneous topics, including before other quests. |
| 3a | Exact short response such as Hi or Bye should not echo as an extra Blake box. | 🟡 shared dialogue mechanism and sample paths tested (`dialogue-host`, `quest-audit-291`); exhaustive NPC-by-NPC choice review remains. |
| 3b | Summary choice e.g. Mention the kids must show full Blake line with name tag. | ✅ named longer line working in Targhee and Aubin; 🟡 verify remaining summary choices in remaining NPC trees. |
| 4 | Bag shows all category buttons/tabs at once, quickly toggled, not sideways arrows only. | ✅ `bag-pockets`, `bag-shop-readability`, `batch-ab-host`; approved six-pocket review and native navigation. Physical phone readability pending. |
| 5 | First ticket visit: no Sun Dollar redemption, pass price first, staff second. | ✅ `batch-ab-host`, `ticket-directions`, `qa4-fresh-journey`; pass/staff options with directions also, no early redeem. |
| 6 | Ticket price $100/100 coins, real Blake choice fair vs kidding, clerk response and working click-through. | ✅ `dayPitch` contains both choices; ticket-first and direct Kelly tests. Further user dialogue/personality review remains. |
| 7 | Global item discovery and "added to bag" banner with actual item icon, including pass, map, Sun Dollar and headphones. | ✅ `item-pickup-icons`, `locker-photo-sun-tutorial`, `ticket-directions`, `game-flow`; matching image and real transaction across hosts. Exhaustive physical visual verification pending. |
| 8 | Completion banner "Quest Completed!" plus short quest title, no colon or objective text; details in log. | ✅ Compact completion uses Quest Completed! and short name; all 29 metadata mappings tested. |
| 9a | 100-coin ticket pitch and staff referral. | ✅ `batch-ab-host`, `kelly-dialogue`, `ticket-directions`. |
| 9b | Kelly welcomes, staff referral completion then separate Teach a Lesson quest. | ✅ ticket-first exactly-once reward; direct-to-Kelly no fictional report quest or retroactive payout per latest direction. |
| 9c | Before season pass, free building/Handle Tow/Dani clinic/quest access, no ordinary paid-lift riding without pass and complete gear. | ✅ `handle-tow`, `game-flow`, `batch-ab-host`, `qa4-fresh-journey`; Jake's visits allowed without pass, ordinary lift checks preserved; paid day pass is legitimate alternate. |
| 9d | Teach lesson, return to Kelly, receive Season Pass once; interactive choices, concurrent quests don't cancel. | ✅ actual lesson finish, return, equipped pass, rollback and old-save tests; `kelly-dialogue`, `batch-ab-host`, `connected-quest-victory`. |
| 10 | Yurts equal-sized. | ✅ both native rendered yurts match dimensions and style; entrances/exits tested. Physical phone pending. |
| 11 | Walk into second yurt without A. | ✅ `yurt-split`, both entries/exits, collision and old saves. |
| 12 | All building doors have fraction-of-second buffer (not jarring). | ✅ `doorBuffer` 220 ms held guard / 300 ms transition, `batch-c-host`, `world-interaction-audit`. 🟡 visual pacing on phone. |
| 13 | Disregard yurt music/search issue, user confirmed working. | ⏸ no redesign needed; existing audio retained and later audit covers triggers. |
| 14a | Each first search of a loot locker/spot yields item, repeat empty. | ✅ `hidden-search-rewards`, `yurt-split`, `baileys-locker-route`: six staff lockers, personal locker and microwave, other pickups/rollback. 🟡 check all remaining location-specific searches against intended loot vs flavour. |
| 14b | Explore tables/chairs/microwaves and world consistent reward; example loaner skis and Mardi Gras beads. | ✅ existing beads, found items, paid/unpaid food and location-specific car stacks; `parking-independent-loot`, `world-interaction-audit`. Some props intentionally flavour per #19; no claim every decorative chair gives loot. |
| 15 | Brainstorm expanded hidden items/sprites; snowman or snowdrift/snowball example. | ⏸ Explicitly deferred Dec 28: prioritize functional repairs; preserve concept for later design. No new pickup added. |
| 16a | Locker “Loaner Skis” pickup rather than borrow prompt; Bag item. | ✅ `locker-polaroid`, `batch-ab-host`, `rentals`: manually take skis from own locker, persist Bag item; existing last-year-rental return design. |
| 16b | Kelly acknowledges skis and reminds Blake to return. | ✅ revised Kelly path; latest line “Make sure you return those.” No end-of-day deadline. |
| 17a | Own locker contains red pants, Loaner Skis, Aubin Polaroid, no generic family photo. | ✅ actual `lockerThingIds` photo,pants,wallet,skis (wallet later approved). Manual take, don't auto-give. |
| 17b | Polaroid darling line and click-through, then add Bag. | ✅ `locker-polaroid` tests zoom, dialogue, leave/rollback, take once, no sale. |
| 18a | Remove “Change outfit” from locker; step into curtain/changing room. | ✅ `batch-ab-host`, `batch-c-host`, yurt test; personal locker item interactions retained. Old unused dialogue-sheet wording is not active. |
| 18b | Shirts/jackets/gloves anywhere; boots and equipment at gear storage/shop. | ✅ `batch-ab-host`, `general-store-apparel`, location guard `GEAR_SPOTS`; outfits outside/indoors reviewed in cases. |
| 18c | Naked allowed, pants swap outside barred with funny snowballs line. | ✅ `gearBlockLines`, `outfit-reactions`, `batch-ab-host`: outdoor pants guard and naked reactions. 🟡 exact flavour lines ongoing. |
| 19 | Flavour interactions on non-loot objects including yurt fire; funny response, not silent. | ✅ fire response, microwave, SMO inspections `smo-inspections`, world exploration. 🟡 exhaustive flavour/inspection pacing and dialogue. |
| 20 | Every quest uses thematic actual sprite, not payout icon; create missing icons (pass, cocoa, gear sorting). | ✅ all 29 mappings verified. All six missing thematic icons approved and applied: iPod, lift, Ollie, Shadow B, Loose Boot A, heart. |
| 21 | Get Ready displays all owned gear icons, details on selection. | ⏸ `batch-c-host` existing grid/details verified; Aubin explicitly chose to leave current wardrobe unchanged after rejecting redesigns. Don't revive redesign. |
| 22 | Red pants brighter true red, not maroon. | ✅ actual native canvas verified approved bright reds across walk, ski, snowboard, lift, nine trick examples, photo and finale. Phone pending. |
| 23a | Fix Kelly loop on quest start. | ✅ `kelly-dialogue`, `batch-ab-host`, real direct/ticket-first flow. |
| 23b | “Go grab a student”, no matching gear line. | ✅ current dialogue and Kelly tests; user later requested no lesson “looking good” while shirtless, current shirt/hoodie test. |
| 24 | Splitboard cannot equip on hike; clue visible, must ready elsewhere; owned-but-unequipped refusal. | ✅ Cam gear gate, `cam-trip`, `hike-company`, `ski-rules`. 🟡 earlier Cam “missing bindings” wording in earned QA7 recoverable; current Claude character review to refine. |
| 25 | Subtle dialogue voice/murmur during speech/text. | ✅ Longer interruptible per-page murmurs approved; Tom board-swap missing murmur repaired. 15 audio regression suites and 344 asset decoder checks; physical auditory review pending. |
| 26 | Remove Cancel from Bag inventory. | ✅ `itemMenuRows` only Use/context actions/Toss; B back; `bag-shop-readability`. |
| 27a | Snowboard requires boots/bindings/board equipped. | ✅ `batch-ab-host`, `ski-rules`, gear gate. |
| 27b | Ski requires boots/bindings/skis. | ✅ ski rental attached bindings and real skiing gates; `rentals`, `ski-rules`, `ski-clinic-integration`. |
| 28 | Kids teaching lesson no hearts or health damage. | ✅ `batch-c-host` lesson hearts hidden; real lesson/score `game-flow`. |
| 29 | Creekside entry from multiple sides, not only single door. | ✅ `batch-c-host` side entry plus held-input exit guard; `world-interaction-audit`. |
| 30a | Short conversational option summaries, no huge full-sentence prompts. | 🟡 many updated and topic hub working; remaining NPC dialogue read-through includes option fit. |
| 30b | Long dialogue broken into small readable boxes. | ✅ measured at most two lines by shared pager; `dialogue-host` / murmur tests. 🟡 actual phone page layout all speakers. |
| 31 | Speaker name tag format consistent across all NPCs, including shuttle. | ✅ shared parser, shuttles and source-specific tests; 🟡 exhaustive all NPC and conditional lines during character reviews. |
| 32a | Vertically scrollable, non-crammed shop with labeled prices. | ✅ `bag-shop-readability`, `shop-navigation`, `batch-c-host`. |
| 32b | New items auto-layout cohesively. | ✅ generated shop list and categories; `shop-expansion`, all 28 native gear icons. 🟡 future-item visual stress on phone. |
| 32c | No premature Sold; item purchased only removed/marked, consumables refill. | ✅ `shop-expansion`, `batch-c-host`, replenish counters prior tested; latest consumable purchases remain repeatable. |
| 33 | Kelly angry debt if staff loaners sold. | ⏸ explicitly superseded Dec 27: delete orphaned scolding branch, preserve old save compatibility. Current last-year rental return/fine system is separate; no Kelly debt. |
| 34 | Four-way ski-shop buying navigation. | ✅ `shop-navigation`, exact rows and touch scroll. |
| 35 | Faster “Sold gloves +1 coin” notification. | ✅ small sale notice automatically 2400 ms floor, readable log; 🟡 actual notification timing on phone. |
| 36 | Wormie marker on shelf, not half-on/half-off. | ✅ Wormie centered on lower shelf; native before/after verified, facing UP no longer sends Blake upstairs. Three-coin purchase, old saves, cancelled purchase and subsequent Ollie flow tested; physical iPhone pending. |
| 37a | Try waxing without owned wax: clear missing-wax message. | ✅ actual guard; `economy` / `batch-ab-host`. |
| 37b | Use Item flow at bench, own wax, choose item, consume only on successful work. | ✅ NEW REPAIR: old direct Wax Base skipped dormant Use Item helper. Now prompts to choose Pocket Wax; Back retains it, four areas consume once, rollback verified. |
| 38 | Dani clinic loading copy “Land two” across tricks (not two more). | ✅ actual `clinicNeeded` text Land one/two, no “more”; `clinic-no-health`, `frontside180-animation`. |
| 39 | Clear clinic controls, no confusing A/B practice text, B lands in green. | ✅ actual set panel D-pad picks/B lands in green, A/B starts; ski and board test. 🟡 phone hint clarity. |
| 40a | Dani all tricks no hearts or health depletion. | ✅ `clinic-no-health` actual repeated wipeouts all three, also Jerry ski clinic. |
| 40b | Caleb clinics same. | ⏸ Resolved/superseded Dec 28: Caleb does not teach a clinic. Dani teaches snowboard clinics and Jerry ski clinics, both no-health practice. Caleb ordinary mogul outing retains normal health rules; `caleb-mogul-rider` passes. |
| 41a | Remove wax/bindings “ready” text from Ray's pass-check Bag. | ✅ normal Bag flow usable; source shows no separate tune-up display in pass-check Bag; `game-flow`, `batch-ab-host`. |
| 41b | Normal accessible Bag tabs and explicit equip pass in lift check. | ✅ `bag-pockets`, `qa4-fresh-journey`, ticket and lift gear tests; physical phone verification. |
| 42 | First NPC wearing K2 step-ins reacts once; bold phrase and Blake future/step-in reply. | ✅ `polish-339`, `quest-audit-291`, actual once-after-greeting and failed-save handling. |
| 43 | Ray’s lift more upbeat track. | 🟡 `lift-ray` is Chair Bounce; asset/route decode tests pass, music taste/actual phone playback not certified. |
| 44 | Midway music/SFX verify loading vs missing. | 🟡 `map-midway` and arrival effect wired, asset available; `area-music` and audio engine tests. Listen on returning/background/resume. |
| 45 | All tilemaps: clipping trees/props, specifically Midway. | ✅ 30/30 native static scenes rendered at all tile camera positions; Midway lower grove removed overlapping trunks. 332 movement replays and 29 exit approaches verified. Browser/iPhone, DOM overlays and all dynamic NPC states remain pending. |
| 46 | Clear Stampede right/Outlaw left shared post. | ✅ native Stampede right / Outlaw left sign and green difficulty icons retained; real route choice and map interaction tested. |
| 47 | Narrow Midway width/spacing, shorter walk left and right. | ✅ 320→256 logical pixels (20% narrower); west/east arrival paths tested, central exits both 114px horizontally; correct migration of legacy saved coordinates and village return. |
| 48 | Nadia and student visibly wear skis at Midway. | ✅ Nadia and student native standing and dialogue render on skis; departure removes both as intended. |
| 49a | Selection highlight not cover trick name. | ✅ directional picker revision supersedes old scrolling selection; `trick-fill`, `trick-loadout`, `frontside180-animation`. |
| 49b | Snaps to single slot, no overlap. | ✅ each direction keeps own assignment even unavailable, no shuffle or blank; phone fit remains. |
| 50 | Remove fart-like lift startup sound. | 🟡 manifest now points lift-start at Chair chime, actual source valid; listen for extra overlapping effect or original track onset on phone. |
| 51 | Tom visibly equipped snowboard at summit. | ✅ native Tom summit snowboard under boots, no defect found. |
| 52 | Summit music upbeat, keep wind. | 🟡 Ray's Top of Ray's track and summit wind context rule wired; Red's own track preserved. Audio subjective/physical check remains. |
| 53a | Mandan path right works; don't mismatch blue Mandan/black Diamondback. | ✅ `mountain-routes`, `mandan-hike`, `mountain-return-reachability` actual routes and safe forks. |
| 53b | All run names match decisions; uniform start prompt. | ✅ route names and difficulty definitions checked, native Midway/summit signs legible, 336 complete downhill paths; device readability pending. |
| 53c | Run Name · Color · Difficulty · Icon. | ✅ native Midway/summit icons and route difficulty definitions match historic route art; device readability pending. |
| 54a | Normal greeting before quests/conditional concerns. | ✅ Aubin/ticket/Caleb/Kenzie and sampled paths implemented; 🟡 all NPCs individually still in review, no broad forced claim. |
| 54b | Targhee does not override unrelated quests, topic available together with other eligible topics. | ✅ `kenzie-quest-host` several in-progress quests and early book shortcut, child exclusion, repeated label. 🟡 exhaustive remaining NPC scripts. |
| 55a | Tom asks about missing iPod, accept or decline. | ✅ `tom-quest` accept/decline/return/reload. |
| 55b | Remove random lift drop; Pipeline middle and Terrain Park pickup. | ✅ `tom-quest`, `pipeline-integration`, `terrain-park`; two venue spawn enabled while not owned, no random lift drop. |
| 55c | Only first pickup counts, other disappears; persists and cannot duplicate. | ✅ one iPod, transaction/reload and old saves; both hosts share ownership gate. |
| 55d | Tom returns iPod to player as a loan, actual usable device. | ✅ loan/return/reborrow and use gate tests. 🟡 exact private recordings physical playback separately pending. |
| 55e | Tom Goes First, finish returns both to Ray’s base. | ✅ real five-level host and full child tests, return, one-time Jib Saw, board-swap gag and replay. |
| 56a | Invite/dismiss after quest or unlock. | ✅ `crew-host`, `aubin-crew-stress`, `connected-quest-victory`. |
| 56b | Multiple friends visible, follow and dismiss/reinvite independently. | ✅ mixed roster, children and wait/rejoin, save, route tests; real final earned QA7 done in B352; B353 final fresh-to-finale still pending. |
| 57 | Green/blue Navajo comparable in length. | ✅ actual source green 660 units, blue 220×3=660 units before Jake’s arrival; `trail-ratios`. |
| 58 | Caleb at Jake’s on skis, both poles, visible. | ✅ native Caleb red skis and both poles correctly aligned; no defect found. |
| 59a | Caleb teaching Ski Utah, shift conflict and why can't ride. | ✅ `caleb-quest-host` actual quest acceptance and gear sorting, subsequent mogul and unlock. 🟡 exact dialogue branch review pending latest Claude patch. |
| 59b | Blake can offer help or decline. | ✅ explicit Offer to cover/decline; no forced shift. |
| 59c | Grateful handoff, finish lesson/shift, ride and teach trick. | ✅ `connected-caleb-victory`, reward only once; 🟡 exact lines to verify when character-specific patch arrives. |
| 60 | Ski Utah kids around Caleb at Jake’s (match lesson dialogue). | ✅ native render shows four Ski Utah students while teaching, absent after shift; no defect found. |

## December 26 complete-playthrough list (separate original source)
All bullets below are additional original requirements from Aubin's December 26 1:56 a.m. MST message (the earlier regrouped B352 list is not the source of truth). Do not lose subconditions when comparing to 60 above.

| Request | Status and evidence |
|---|---|
| Global B speed everywhere (walk, scooch, push, downhill, Terrain Park, Pipeline, Tom Goes First, Avalanche, Ski Patrol) | ✅ `controls-346`, `unified-walk-run`, embedded tests; **NEW** Handle Tow practice also boosts with B, brake wins, Menu pauses; uphill cable fixed speed. Phone two-finger timing pending. |
| Skip to Bottom/next choice; warn all current run points, items, coins forfeited | ✅ confirmed two-coin fee, cancel, atomic undo, old awards unchanged, 402 valid exits; `controls-346`. |
| Custom save names | ✅ named saved game and rename same contents, cancel/duplicates handled. |
| Blank/disappearing trick options while airborne | ✅ actual slots in run/Pipeline/park, usable stable, locked don't fire; regular Baby Park timer too. |
| Nollie replaced by Frontside 180 | ✅ migration of learned slots/landings, native animation all modes; legacy Kasey previously earned Frontside preserved but new Kasey earns Cat Track Flap. |
| Photos actual location backgrounds not default Bearclaw | ✅ `photo-location-render` native raster 16 locations, group/portrait/deck, `photo-host`. |
| Rollers must not go to Jake's | ✅ real completion at Ray's base, skip and Baby Park fork regressions. |
| Mandan fork trapped square; group waits bottom; Cam asks accompany vs meet; no lost followers/quest resets | ✅ `hike-company`, `cam-trip`, `mountain-routes`, `mandan-hike` safe entry/fork/cancel/return, preserved mixed roster. |
| Baileys intended locker reachable without hidden trigger | ✅ same art; V5 moves to bottom-right, goggles top-right, nine locker fronts; old save claims don't duplicate, decline/reload; repeated fresh movement test. |
| Snow Stake stump exists and jumpable | ✅ native draw plus real route; snow gun appears after stump only during quest. |
| Jake’s road patchy slushy dirty snow | ✅ native pixel-exact revised crosswalk / original outer asphalt and collision. |
| Cat Track Flap Blake and Kasey original art/animation, actual boost | ✅ native compositor multiple gear, poses and directions; `cat-track-flap-art`, Kasey run gate. |
| Brett downhill scale | ✅ native 16×27 alpha bounds match Blake, unchanged anchor. |
| Aubin board size | ✅ newest approved corrected normal rider scale, shorter board relative to body, original seated sprite, kick-push; sequential actual renderer from host packet passed after fixture generation. Baby Park approved lesson sprites unchanged. |
| Kasey sweet, funny dialogue; secret Cat Track Flap instead of Frontside; First Aid joke and same General Store camera | ✅ `kasey-host` actual quest and one-time rewards, no repeat; 🟡 Aubin still reviewing each person's exact tone. |
| Hailey seated Owl Bar NPC red pants/beanie/blonde/eyes; bong rip animation and sound | ✅ supplied art/timing, both effects and secret cookie test; no reauthoring approved asset. Physical audio/visual check pending. |
| Remove Aubin Owl Bar scene; kid explanation fits; more interesting dialogue | ✅ newer family check-in/quest and invite approved, keep kids with Aubin; no Owl Bar detour, optional Gin Rummy. |
| Brett stays at selected celebration beer venue | ✅ `brett-hangout` all choices and reload. |
| Rob top of Ray's line, coffee math, tree encounter | ✅ `rob-quest` actual walking tree, parking, summit, tailgate, reward; exact coffee dialogue review still pending. |
| Switch boards with Tom | ✅ real approved five-level board-swap gag and native sprite test. |
| Ollie “doing great” only when appropriate | ✅ `ollie-quest`, `aubin-family-presence`; no false missing child when visible. |
| All four Ski Utah kids say Berkley at Grizzly Bowl, not duplicate at Kelly | ✅ `kelly-dialogue` exact four and no repeat at Kelly/Dani. |
| Kelly/Yurt Mom glove quest orphan cleanup | ✅ no quest attached; removed chatter, adjusted wet boots/self-care; `kelly-dialogue`, `yurt-care-mom`, `yurt-split`. |
| RJ red flashing avalanche beacon relocates if timeout | ✅ `rj-beacon` 180 runs across difficulty, reachable relocation and no move after found. |
| Snow blower shorter/faster, 5 levels max both runs, increasing difficulty and completion | ✅ `snow-cannon` actual five levels, 28 s clear, correct lose/retry/credit; `snow-cannon-trail-props`. |
| Grooming win brief confirmation and no perimeter cheat | ✅ `snowcat-grooming`, `snowcat-territory`, genuine interior coverage, retry, traffic, result UI; physical feel pending. |
| Cam actually visible in Boot Hill | ✅ real maze-follow path, solo unchanged, 1250 generated layouts, 200 escapes; no stacking. |
| Loose Boot integrated accessible and polished | ✅ endless cliff fall, challenging coin duel, Kelsie reward once, retry/decline, location correctly changes and replay. |
| January 9 puzzle harder, eight clues and wrong retry | ✅ `kenzie-quest-host` earned puzzle path, actual date navigation, unique answer, wrong/retry. 🟡 real player perceived difficulty subjective. |

## Other older requests and freshly reported sign — do not silently omit
Aubin's December 24 additional list also mentioned: Aubin disappearing/duplicate Owl Bar & kids sent to Caleb (superseded by removing Owl Bar and keeping kids with Aubin); Cam early lift and multi-lift following (tested; remaining Cam dialogue); follower first-aid offer when blocked by low-health black run (tested `low-health-trails`, `first-aid-stack`, `quest-audit-291`); ID manual Bag handoff (implemented, early ID find fixed; optional discussion action retained per newer approved tree); liftie trigger/replay (`lift-operator-randomized` and game flow); Targhee opener (see #54); Brett slang variety and Tame Dog dialogue (review with Brett, not assume done); Cam lift scale/Blake splitboard feet (chair companion test passes, physical visual remains); trail icons, Sunny Cat Track and Lone Pine (include in #53 visual audit; source marks Lone Pine downhill into back mountain, Sunnyside is return); device swipe sensitivity (synthetic multitouch, landscape test, actual iPhone pending); Owl Bar bouncer/wallet/bar inspection (existing `owl-main`, `wallet-sharing`, world interaction tests); Bag snack/flask sharing and optional Baileys coffee (existing `wallet-sharing`, `drink-animation`, `yurt-split`); original thought feature removed at user request, so do not restore coffee thought banners. Keep current fuzzy alcohol hindrance but verify separately if user reports it missing.

**Handle Tow sign**: NOT specifically requested in either original 60 or December 26 list. User now reported it still present; confirmed old map drew the redundant “Grab a Handle” sign with an independent boarding interaction and collider, despite the real attendant. Removed sign, obsolete interaction and collision footprint in all four pages; boarding through actual attendant retained, free tow, menu pause, Ollie outing, safe reload and exit. B now accelerates the player-driven beginner practice descent rather than pausing; the uphill cable remains fixed-speed and brake has priority. Actual `handle-tow` path from village, real A, D-pad+B, stop and save tested.

## Regression and remaining evidence notes
- The focused runs covered both original lists, actual previously approved player progression, plus newest Bag, notice, SMO, murmur, exploration, Baby Park and local iPod import changes. See accompanying test status ledger.
- `aubin-rider-render` depends on the actual `aubin-rider-host` emitted packet, so run in that order; standalone initially failed only due missing fixture, sequential retry passed.
- `room-render` old test expected a source list with just one Yurt Mom; repaired assertion to include both approved grandmas; native draw-call suite now passes.
- `parking-mobile-browser` cannot start Chromium in this environment (the launcher exists but executable is missing); real-device test remains outstanding. Do not count it as passing.
- The older `trail-junctions` suite reached a verified untimed Amy’s Ridge fork but exceeded the watchdog; the comprehensive mountain route suite finished. Older `targeted-repairs` suite fabricated an incomplete downhillSession without route.segments for Shadow Tag; actual `shadow-host`, `ollie-any-run` and earned `qa4-fresh-journey` passed. Keep stale harness separate (not proof player is blocked).
- No evidence that all visuals, audio-by-ear, real-device testing, or every optional branch are complete. Do not mark the original batch entirely done yet. No live deployment.
