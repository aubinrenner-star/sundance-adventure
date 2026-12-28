## Build 351 — Baby Park, unified walking and Frontside 180 (review candidate)
- Add Baby Park off Rollers, an optional Aubin outing after the existing kids-safety and ID/book prerequisites; Gin Rummy is not required. The normal route remains available.
- Baby Park has automatic big-air kickers, B acceleration and timed landings. Aubin demonstrates Quad Cork 1800 Grab and Laid-out Wildcat; clean lesson landings unlock both once. No mandatory finale gate, coins or health farming.
- The owner-approved goofy rear riding pose uses right-foot-forward stance and angled downhill board. Grabs are airborne-only; approach and landing use normal glide. Eligible Terrain Park and Pipeline rear followers share the same art.
- Blake's equipment-aware four-direction idle/walk/B-run sprite set uses the approved chestnut hair, actual apparel, helmet/goggle and rental layers. Ski, snowboard push, scoop and existing mounted motion remain unchanged.
- Dani teaches Frontside 180 (not Nollie), using the approved native animation. Blake's Frontside 180 rotates through real profile and rear poses while airborne in downhill, Pipeline, Terrain Park and Baby Park. Existing controls, score, landing window and save migration remain unchanged.
- New assets are precached, the published standalone prototype remains separate, and the public recording restrictions remain unchanged.

## Build 350 — family art, camera, speed tuck and mountain interaction fixes
- Selfies now use crisp camera-facing close-ups with a gear-matched sleeve reaching toward the lens and no camera in the image. Selfie selection supports everyone nearby, checked subsets, individual or solo. Use approved new family fronts; original saved images stay unchanged.
- Dense groups of 13–15 get extra rear-row clearance. Existing saved photos remain untouched.
- Grounded B boost in the Terrain Park uses the approved snowboard crouch and the actual outfit compositor. Existing airborne tricks, landing, slide, hop and wipeout priority are preserved; centered skiers use the approved straight-rear glide and B tuck with actual equipment, preserving ¾ steering and tricks.
- Replaced dynamic family art for walking, riding, lifts and camera with cohesive approved designs; retained original Dottie sled, special quest poses and static finale Polaroids. Aubin’s snowboard is adult-sized.
- Mandan group companions wait and reunite without ending active quests, Cam can choose to hike, safe cancellations return appropriately, and legacy Boot Hill sign locations migrate. Cam rides beside Blake in the chase; Brett’s true opaque height is scaled; Jake’s original asphalt and lane markings remain byte-exact outside the legal 32px dirty-snow crossing, which still slows movement.
- Carve Runner requires deliberate visible turn cues, rejects late rescue, supports actual cliff falls, and uses B speed tuck. Kelsie invites Blake to an endless Loose Boot coin race, teaches Tripod only after he beats her score, and moves to the locker yurt; older earned tricks remain. Both ticket booths offer an optional free trail-map brochure. Aubin Gin Rummy remains optional.
- Approved family faces clean up Ollie’s blue glasses and Dottie’s eyes/smile without changing silhouettes; preserve existing quest and finale art.
- Precaches new pose assets and includes focused regression tests. Baby Park story/trick integration remains separate and is not part of this release.

## Build 349 — Blake hair color
- Matched Blake’s visible hair to the approved reference: neutral chestnut shades, consistent in 119 active character assets, minigames, tricks, lift and photo poses, and finale artwork. Original character designs, equipped gear, and saved Polaroids remain unchanged.
- Updated offline cache version.

## Build 348 — reviewed character, photo and animation integration
- Build 347 quest updates retained, including Kasey's four rumor questions/First Aid Kit/Polaroid and the kids staying with Aubin. Rob's coffee-math joke references making coffee; Kasey's first-aid line mentions the Far East scream.
- Approved Cat Track Flap character poses are rendered at native scale with actual equipment, three camera views, and a forced two-second post-landing boost (steering preserved, no brake, collision ends boost). Kasey demonstrates her own trick in the finale.
- The crew stands still during finale dialogue, then scooches together once before shutter and print; all four original keepsakes remain.
- Location-specific outdoor photo backdrops are corrected: Bearclaw panorama only on its deck, cabin only when nearby. Old captured photos and save/album formats unchanged.
- Tom Goes First opens with a scripted matching-board mistake and exchange using approved character PNGs. The actual race starts on full health and never changes inventory.
- Build348 combines Claude's Build347 character branch and photo patch with Milo's approved-art review; Big Air prototype remains separate. See docs/BUILD-347-CHARACTERS.md and docs/CAT-TRACK-FLAP-ART-347.md.

## Build 347 — characters (branch character-quest-fixes, for review)
- Kasey is sweet and funny. Her checklist shows the four rumor questions. She gives a First Aid Kit, a Polaroid camera and the secret Cat Track Flap, once, without doubling what Blake owns. Dani keeps Frontside 180; earned tricks stay in old saves.
- Aubin stays at Creekside: no Owl Bar scene. RJ and Ollie stay with her once they are safe, and are no longer sent to Caleb. Older saves are moved home on load. She has more to say, and still rides along after her quests.
- Rob names the top of Ray's for the race and does coffee math. The Ski Utah kids answer "Berkley." Ollie's goodbye matches where she goes. Yurt Mom asks about gloves only when Blake is wearing some.
- Details, test results and open choices: docs/BUILD-347-CHARACTERS.md.

## Build 346 — controls (branch controls-fixes, for review)
- One trick picker everywhere: each arrow holds one learned trick, can be swapped, and does exactly that in the air on regular runs, Terrain Park and Pipeline. Tricks a feature cannot take stay listed in gray. Terrain Park uses A for the basic Slide without replacing a direction. The fourth row no longer falls off the Pipeline or Terrain Park panel.
- Trail forks: ← takes the top trail and → the bottom one at once (↓ the middle of three). No countdown, default or confirmation. Steering held into a fork chooses nothing. A trail with only one way on rides straight through.
- Hold B to go faster: walking, scooching, downhill, Terrain Park, Pipeline, Tom Goes First, Avalanche and the Ski Patrol chase. B still lands tricks, cancels and goes back; A preserves the Ski Patrol brake.
- MENU on a run offers Skip to Bottom, after a warning. Costs 2 ordinary coins; that run's points, coins and finds are given up; earlier rewards stay and nothing is completed by skipping.
- Named saves can be renamed.
- Nollie is now Frontside 180. Anyone who had learned Nollie keeps the trick, its landings and its arrow.
- Details, test results and open choices: docs/BUILD-346-CONTROLS.md.

## Build 345 — economy (branch economy-fixes, for review)
- A trail pays its full coins (3 to 5) the first time; riding it again pays up to 2. Longer group lessons pay 4 to 6 instead of 8 to 11. Terrain Park and Boot Hill pay up to 6 coins per ten minutes, was 10. Shop prices and quest rewards are unchanged.
- Ski Patrol takes all of Blake's Sun Dollars when he is caught on Boot Hill, and none of his coins. He is warned first. Beating trail goals again earns back as many as were taken.
- The Ski Shop redeems Sun Dollars for wax, first aid, gloves, a helmet or a splitboard.
- Ski Utah pays a Sun Dollar when a new best reaches the next five coins, not for every extra coin.
- Reasoning, numbers and open choices: docs/BUILD-345-ECONOMY.md.

## Build 342 — direct directional trick selection
- Regular downhill, Pipeline and Terrain Park label their in-air tricks ↑, ←, →, ↓. A fresh directional press selects the corresponding eligible trick immediately; B still times the landing. Loadout menus, jump entry and normal steering are unchanged.

## Build 341 — the longer trails are full
- Stampede, Lower Stampede, Ray's Run and upper Outlaw have more jumps, rocks, trees and coins, so there are no long empty stretches. The end of Montoya, the middle of Amy's Ridge and lower Bear Claw have more obstacles too.
- Sun Dollar goals follow the extra jumps: Stampede 360, Outlaw 375, Navajo 475.

## Build 341 — polish pass and trail lengths
- The step-ins remark comes once, from the first person who talks to Blake wearing them, after their hello. The liftie mentions Blake's jacket once.
- Friends hand over tricks without explaining them. Locked tricks only say “Explore to unlock tricks.” Blake says he needs his wallet. Last year's rentals have the skis icon.
- Blake stays on his skis at Midway, always with poles. Riders glide down the end of Ray's Run into the base like at the other lifts.
- The locker, closet and combination lock no longer flash when the choice moves. SMO's changing rooms open the same closet as the locker.
- Yurt doors open from more angles, and walking past them does not pull Blake in.
- Ski tricks use Blake's own sharp sprite and outfit, facing forward, at the size he skis. Jerry matches him and has no floating name.
- Ray's Summit has a new Navajo / Blacks / East signpost. Clinic Complete is a compact card.
- Load Game: left slides a save over to a red Delete button. The question that follows starts on Cancel. The other “Delete save” choices ask the same question.
- Trail lengths follow the printed map better: Outlaw is long above Midway and short below it, Montoya is close to Beyond the Edge, and Stampede, Ray's Run, Sunnyside from Red's, DiamondBack and Vertigo last longer. Every run was compared: docs/BUILD-339-TRAIL-AUDIT.md.
- The General Store sells headphones, on the shelf under the cameras. They still fall from the lifts once Blake has the iPod.

## Build 340 — explore freely and pause safely
- Preserve the Build 338–339 quest and single-location repairs; remove the exact wallet location and overly specific gear directions, but retain clear requirements and fair clues.
- Exits say A Exit and Jerry says A Talk; switching away from a running downhill or terrain park pauses it, and returning leaves Resume available.

## Build 339 — everybody has one place, and no more hints
- RJ can’t vanish: if the run that rescued him is quit or ends with Ski Patrol, he says goodbye where they land and goes to Mom.
- No more second Rob, Brett, Cam, Caleb or Kelsie while Kenzie’s trip is being planned. Each friend answers wherever they really are.
- Aubin stays at the Owl Bar once she leaves Creekside. The kids and Caleb are together at Jake’s, and Ollie goes back to Caleb while Mom is out.
- Brett heads to Ray’s Lift for his lesson once Blake leaves the Terrain Park.
- Hints are gone: no places, next steps or trick teachers in the quest log, banners, Trick Log, item notes or bottom bar; no directions from staff; and Blake no longer blurts out his locker code.

## Build 338 — nothing gets stuck with several quests open
- “Hike alone” works while Ollie is on her way to burn the worm. Before, she said no over and over and the hike (and Cam’s quest) could not start. Now she goes back to Handle Tow and comes along again when Blake talks to her.
- Riding Caleb’s trail with him counts when Blake is on skis, like every other trail.
- If Blake leaves the Mandan hike without Cam, Cam goes back to the start of the hike instead of waiting unseen and holding up other outings.
- Brett says Blake needs his snowboard for the group lesson. On skis the button used to do nothing.

## Build 337 — sound polish and Build 336 onboarding fixes
- Minigames now play their own start, win, loss and button sounds where those were composed but never triggered; Race Rob wipeout and boost; Snowcat cut line and finished area; dialogue murmur on spoken finale pages.
- The Far East scream (and the Carve Runner one) now loads as the run starts, so a slow connection no longer drops it the first time.

## Build 336 — first-day directions
- Kelly’s check-in tells Blake his red pants are in his locker, and the bottom hints on menu screens are correct.

## Build 335 — approved crew-style Blake movement and proportioned Midway directions
- Use the approved five side poses with consistently small eyes; real gear palettes, bindings and board, native pixel rendering, mirrored stride, and front-facing up/down wiggle. Ski and partially dressed layers retain their original correct fallbacks.
- Reduce the Midway Stampede/Outlaw sign to normal trail-sign size without moving the interaction or changing either route.
- Preserve Claude’s Build 334 and earlier finale improvements.

## Build 334 — Ollie smiles
- Ollie has a clear smile on the last run and whenever she rides along with Blake. Her old smile broke up when shrunk and looked like a frown.

## Build 333 — the last run starts at Bearclaw
- Everybody meets at Bearclaw (Red’s Summit). One More Run is Bear Claw all the way down to Ray’s Base, about two minutes at a slightly quicker cruise. Navajo is always an ordinary trail.
- At the gathering everyone always has their board or skis, and Dottie is no longer hidden behind the name tag.
- Dottie is drawn at her proper size, on her sled, at the gathering and on the last run.
- Ollie offers “Invite to ride” the first time Blake talks to her, and that hello counts as checking in on her.

## Build 332 — scooch in while they talk
- On Kasey’s “Get in, everybody. Closer!” the whole crew starts shuffling toward Blake, a little nearer with every line, while the talking goes on. After the last line there is one squeeze, then the shutter and the Polaroid.
- B still steps back through every line; people stand where they were.

## Build 331 — everyone brings their gear
- Rob, Tom, Kasey and Kenzie ride their real snowboards, and Caleb his red skis and poles, on every run, in Pipeline and in the park. Caleb also wears them where he waits on snow. The drawn-on bars are gone.
- The summit gathering before One More Run uses the same sharp riding art, gear on, facing Blake. The third rider follows behind Blake instead of hiding another rider.
- Navajo is an ordinary trail with no extra choices until the whole crew is with Blake; then it is One More Run.
- Kelsie rides her own board art on runs, in Pipeline and in the park, not the old low-detail one.
- Ollie smiles clearly in Creekside, and finishing her outing is always enough to invite her along.
- Once every quest is done, friends go straight to the invite. Leftover Targhee reactions (such as Aubin’s babysitter line) no longer appear while Blake gathers the crew.
- After the race Rob goes home to his tailgate in the village lot. Caleb goes home to Jake’s Upper once the ride and Helicopter are done, so the kids really are with Uncle Caleb, and nobody stands on top of him.
- Kenzie’s ride-along line is kinder.
- The finale preview lets you collect everyone (Aubin and Ollie included), and no longer replays Tom’s Indy lesson, which belongs to the end of his quest.
- The finale preview reads the player's own learned tricks (never writes the save).

## Build 330 — Midway post and fresh kick-push preview
- Replace the Midway direction marker with the approved shared post: Stampede points right, Outlaw Trail left. Preserve both route interactions and every other sign.
- Fresh crisp Blake kick keyframes, neutral face and whole rear leg push; the body-only atlas preserves the actual equipped board and binding layers.
- Retain the concurrent Build 329 ending art and dialogue updates.

## Build 329 — sharp ending
- Everyone in the ending is drawn at whole-number pixel scale, so no sprite is stretched or smoothed. Everyone faces forward, with cleaned-up front sprites for Aubin and RJ (the originals are unchanged). Cam’s beacon lines are gone from the ride and credits.
- Ending and One More Run dialogue uses the game's own box with the name tag.
- Art that is still loading is never remembered as a blank, so nobody can go missing from the picture.

## Build 328 — Finale polish regression audit
- Preserve all Build 326 dialogue and credit wording, approved Polaroids, crew signature tricks and huddle SFX timing, plus the latest Build 327 crew-gathering flow.
- Backward/late redraws do not re-flash or restart a photo animation; remove the redundant speech marker from the arrival scene as well.
- Keep the longer family credits compact at small screen widths; do not truncate the dedication.
- Skip unreadable player-album photos gracefully and guard in-flight loading when returning to the ending.
- Added deterministic timing, navigation and album recovery regressions. Managed Chrome preview: all 27 ending pages rendered, family credit rows fit, B back and slideshow return worked; no in-game errors. Physical iPhone listening remains open.

## Build 327 — collecting the crew
- One More Run now needs all eleven friends and family riding with Blake. The banner and Quest Log say to get everybody together, without naming who or where.
- Whichever quest is last, everyone can be found and invited: Aubin no longer needs a Gin Rummy win first, and RJ cannot go missing if his goodbye was skipped.
- The kids can wait outside the Owl Bar while Blake gets Aubin. Followers no longer catch the A press meant for someone else.
- After the finale, the Navajo sign offers the credits and Ride again.

## Build 326 — finale polish
- New ride lines and credits; Tom's "We go together" is said once, at the summit. The maroon speaker arrow is gone.
- Everyone scooches in around Blake with snow-pant swishes, then the shutter and an original Polaroid print sound.
- B steps back through the ending pages, Polaroids and the player's own photo slideshow. Only the first page offers to leave.
- New last card: Merry Christmas Blake, 2026.

## Build 325 — Finale signature tricks, kick push and avalanche pack
- The eight Sundance crew friends each perform their own approved trick, with native frames and staggered timings, during One More Run. No additional riders.
- Blake’s real one-foot kick pushes and recovers with a forward lean; equipped gear remains visible.
- The equipped avalanche pack prevents one last-heart crash per run, including Pipeline and Terrain Park; shared consumption events prevent a second rescue when switching areas. 2160 Grab gets extra height and airtime.

## Build 324 — Scripted finale keepsakes
- Best friends forever, Together forever (family sled and snowball portrait), Red pants crew forever, and Sundance forever (Bearclaw overlook), with handwritten captions. Player camera album is unchanged.

## Build 323 — list fixes merged
- Title menu Resume and delete save, no Riding Crew menu, shorter Quest Log, fun facts, and Ollie refusing black runs, together with Build 322.

## Build 322 — who hikes, and the whole crew on one run
- Only Cam hikes Mandan with Blake. Everyone else turns it down in their own words; Blake can go on alone and they return to their usual places.
- A crew bigger than three spreads down the slope and steers around rocks and jumps instead of stacking up.

## Build 321 — Aubin quest order and safe gear resale
- Return Aubin’s book before her ID, Owl Bar invitation, card gift and Gin Rummy. Existing quest rewards and owned items remain saved.
- Selling or trading the only complete owned riding setup is blocked; old rental returns clearly show the fine.

## Build 320 — Jerry ski clinic and ski riding
- Blake has a one-foot snowboard kick-push and coast cycle in mountain hubs, retaining equipped gear.
- Three approved ski tricks: Spread Eagle, Mute Grab, and Ski 360. Meet Jerry in the Ski Shop, equip skis and ski boots, and successfully land twice to learn each. Native approved art and fast 360. Separate ski/board trick progression; Pipeline and terrain park skier support and native rear artwork. Preserves existing quests and finale.

## Build 319 — friends ride beside Blake
- Friends on a run slide beside Blake instead of being hidden behind him.
- No missing-person hints before the finale.

## Build 318 — contrarian crawl fixes, merged with Builds 314 to 317
- The hike menu says skis must be carried or swapped for a splitboard. The hike base offers Roundup as a way down.
- The final run works on skis and checks gear before the crew gathers.
- With three or fewer people missing, the finale says where to find them.
- Leave closes a replayed minigame instead of stopping on a dead end (thirteen games). Kelly has a line for no pass.
- Ollie only talks about hot chocolate in the café.
- Ski Utah replay: B Leave on the results records the score and leaves.
## Build 317 — optional child companions
- Post-quest Ollie and RJ invitations and dismissal use the persistent crew system. Reuse original motion and mounted artwork, preserve family quests, protect child safety, and retain finale requirements.
- Build 316 broad regression audit and additional stress tests documented.

## Build 316 — ski carry on Mandan
- Equipped skis and ski boots allow Carry skis, with a separate pair of skis drawn under each rear walking frame. Reuses established carry record timing and route exits; snowboard and splitboard unchanged.

## Build 315 — Aubin riding companion
- Unlocks after her completed book, ID, kid handoff, Owl arrival and Gin quest. Invite/dismiss via shared crew, persistent across lifts, runs and saves. Original finale gate unchanged. New bench-aligned rear chair sprite, existing walk/scooch and board-glide artwork.
- Ten focused regression suites passed.

# Change history
- Build 313: seat the Ski Utah class together on a following chair during their escort, align their hips to the bench, and inset Blake’s outer seat. Retains Claude’s Build 312 steady companions and smooth trail joins.
- Build 312: Ollie, Cam, Brett, Kelsie and Caleb walk at a steady pace behind Blake; Blake and riding companions no longer snap sideways where trail sections join.
- Build 311: riding friends glide behind Blake instead of hopping; the Ski Utah class stays on screen after a lift with a big crew; merged the crisp follower artwork (integration Build 306).
- Build 310: the Ski Utah students glide behind Blake in town and on the slopes instead of shaking and jumping.
- Build 309: a second open tab can no longer overwrite newer progress; it stops saving and offers to continue from the newer game.
- Build314 (merged to GitHub main; live site not republished): Ski Utah is endless and speeds up every five coins; any finished game completes the Grizzly Bowl round-up; each new best pays one Sun Dollar (also in replays); Blake stands upright. Includes per-minigame songs and sound effects (not yet judged by ear). Affected Node tests pass; full sweep has no new failures against Build 309; merged with main through Build 313. Checked in desktop Chromium only, not on a physical iPhone.
- Build 308: music returns after switching apps or a phone call, images recompressed without pixel changes (7 MB smaller), clear message when a browser blocks saving, gear directions name the nearest place, integration Build 305 merged.
- Build 307: offline setup downloads six files at a time, retries, and resumes instead of failing as a whole.
- Build 306, public release: both Navajo signs offer the finale, Gin asks before a scored match is dropped, clearer snowcat controls, centered dot in the game font, Home Screen advice, public build script.
- Build 305 candidate (not deployed): release audit merge. Ollie run credit, skis on every trail, Grizzly replay, readable shop text, Brett challenge setup, gear-swap directions, repaired browser tests. See docs/RELEASE-AUDIT-305.md.
- Build 274: scripted Far East ridge cliff tumble, powder and safe continuation; supplied audio and new Ollie halfway prompt compatibility.
- Build 273: simplified title and menu interactions with safe recovery; Ollie outing and halfway Shadow Tag as separate quests; route, shop, quest feedback and Creekside door repairs.
- Build 272: Tom Goes First and Shadow Tag scene music hooks, complete Ski Utah and Carve Runner offline precache; existing approved music retained.
- Build 271: Sundance: One More Run animated title and menu; Claude playtest, audio and visual fixes; old B dialogue behavior retained; no save reset or new music.
- Build 270: migrated Tom and Kelsie missing trick lessons take priority over optional companion menus.
- Build 183: Carve Runner review uses canonical Game Boy frame, snow textures and actual game sprites; draft hazard pixels for art approval.
- Build 182: Carve Runner v2 review (true corners, skids, jumps, hazards) and Claude Phase 4 frame/Gin failure recovery.
- Build 181: simplify avalanche review to continuous obstacle-dodging descent, three increasingly difficult slopes.
- Build 180: two-beat cards discovery, gift-triggered Gin challenge and durable match win; efficiency workflow in DEV-STATE.md.
- Build 179: landscape Menu fit and Brett companion interaction priority fix. Ten previously unavailable graphics suites passed.
- Build 178: recover Brett concession and Cam-lift prompt; revised avalanche standalone, approved playing-card sprite, and experimental loose-boot runner.
- Build 173, overnight preview only. Walk down the Creekside shop stairs with Down, retain A in both directions, and show a single counter control hint with a readable coin balance.
- Build 172, overnight preview only. Restore the highlighted counter item after insufficient funds, show food quantities in the list, and use Monogram and correct singular units for prices.
- Build 171, overnight preview only. Keep failed sale feedback visible, return to the same shop row, show even trades and coin credits, and fit buyback and bundle names and prices on phones.
- Build 170, integration ee1be8f and corrections a627c50. Aubin, cards, combined cache, save retry handling and regression maintenance. Published privately as Sites 172 from 142bf29f2d84bcb6fdcdcb5e4dc173d718691218. Includes the card display repair and full match test.
- Build 169, Sites 171, a9dd0a88717e45b4d0318c551c7f3286be12a8b7. Locker and notification repairs, loading guard and lesson HUD.
- Build 168, Sites 170, 9575e2cbda463b0237757f9422deb7fdcaae84e6. Owl Bar and terrain park.
## Prior Git releases
- 2026-12-22 cbeefaa Build 167: recover old park saves, unified prepare picker, strict B landing
- 2026-12-22 c6cd471 Build 166: flagged Maverick approach, stackable full-heal kits and RJ farewell
- 2026-12-22 46294f5 Build 165: balanced scoring, authentic challenge unlocks, dialogue and route fixes
- 2026-12-22 e7e5111 Build 164: relocate Rob, clear East Village path, first-aid shelf and readable jumps
- 2026-12-22 9ca9274 Build 163: contextual items, bag sorting, cocoa reward and revised duel
- 2026-12-22 76b81b6 Build 162: shop receipts, clear trick tabs and Brett acceptance
- 2026-12-22 60a1a34 Build 161: unlabeled yurt roofs and separate Carve Duel review
- 2026-12-22 050fb4a Build 160: ordered grooming quest and permanent snowcat replay
- 2026-12-22 5d918ae Build 159: inline map achievements, fixed park routes, station warning and auto arrivals
- 2026-12-22 f4e9b5a Review-only Snow Spray Showdown loose-boot prototype
- 2026-12-22 463626a Build 158: original Tripod in downhill, Pipeline and Terrain Park
- 2026-12-22 f0d0d90 Review-only Kelsie carving cues and regular stance corrections
- 2026-12-22 d042c12 Build 157: refined shuttle stops, sole Jake’s lift, Kelsie Tripod reward and inline map preview
- 2026-12-22 9c11307 Add isolated Game Boy trail map and Kelsie carving review prototypes
- 2026-12-22 21075dc Build 156: Kelsie encounter and report-back at Jake’s Upper Station
- 2026-12-22 645d3c7 Build 155: quest-only snow cannon props, reward icons and instant boost response
- 2026-12-22 9e2026c Build 154: optional low-health warning and first aid for deliberate advanced trail choices
- 2026-12-22 1e352f7 Build 153: Snow Stake cliff, endless snow cannon, Amy’s south exit, clear jump corridors and Red’s auto unload
- 2026-12-22 dffc6a8 Build 152: graded Dani clinic timing, star unlocks and crisp Bear Claw sign
- 2026-12-22 9ddb28f Build 151: optional Maverick park, Sundance shuttle, Jake’s lifts and clear village signs
- 2026-12-22 42246ee Build 150: lift arrival menus, concise trail cards, clean signs and map review
- 2026-12-22 d31f95b Build 149: timed B landings and balanced progressive difficulty
- 2026-12-22 21b74e1 Build 148: natural snow rollers instead of terrain park rails
- 2026-12-22 07f9055 Build 147: correct Dani spelling and verify earned trick save retention
- 2026-12-22 95b8771 Build 146: approved ski school, Kelsie visibility, birdseye groomer, earned trick recovery
- 2026-12-22 38a6cfc Build 145: independent Kelsie quest repairs and simplified snowcat
- 2026-12-22 526debb Build 144: Kelsie snowmaking and grooming quests, companion, vintage snowcat
- 2026-12-22 fa17656 Build 143: approved drink animation and red cooler
- 2026-12-22 6f1c577 Build 142: revised snowcat territory prototype and art
- 2026-12-22 9c86264 Build 141: normal-world transactions and initial save recovery
- 2026-12-22 d87e8c4 Build 140: atomic quest rewards and consistent standalone controls
- 2026-12-22 57a3fdd Build 139: first comprehensive QA repairs and regressions
- 2026-12-22 ce57d9b Build 138: two playable snowcat prototypes
- 2026-12-22 3809ae6 Build 137: separate tailgate props from parked cars
- 2026-12-22 dc90224 Build 136: approved Rob race quest and tailgate props
- 2026-12-22 a895091 Build 135: chase hiding pockets and full retry
- 2026-12-22 ae1e624 Build 134: Opposite Day randomized switchback race
- 2026-12-22 7be6411 Build 133: simplify and tune Rob race preview
- 2026-12-22 de82d23 Build 132: Rob tailgate, race lab, and Boot Hill control repairs
- 2026-12-22 dd90f2b Build 131: Rob’s secret errand, paid cocoa and matched fork signs
- 2026-12-22 726c59d Build 130: wearable General Store hoodies and clean East Village sign
- 2026-12-22 a4ef9a2 Build 129: choose General Store cocoa quest dialogue
- 2026-12-22 2150981 Build 128: five named chase stages, patrol dialogue, cohesive paths and centered signs
- 2026-12-22 4da5700 Build 127: Cam quest reward, Penguin Slide, progressive Boot Hill
- 2026-12-22 8d944c3 Build 126: rendered visual, shop, route and quest audit repairs
- 2026-12-22 a55acdf Build 125: approved Creekside lodge and physical fork signs
- 2026-12-22 12a608d Build 124: East Village walkable connection, General Store, single Kelly and staff scale
- 2026-12-22 3dcb2b5 Build 123: playtest improvements, five-trick recovery, expert tuning and optional jump bypass
- 2026-12-22 76f6206 Build 122: separate working ski school yurts and ramen discovery/purchase
- 2026-12-22 17b7085 Add separate walkable East Village layout review
- 2026-12-22 0efabba Build 121: Brett three-line park quest, Owl Bar, full gameplay audit repairs
- 2026-12-22 be93d1d Build 120: Deli interior, item sprites and paginated Brett dialogue
- 2026-12-22 9937d40 Build 119: Cam Midway retry failsafe and standalone Deli review
- 2026-12-22 a95d8ad Build 118: Cam splitboard gear quest and one-outing companion
- 2026-12-22 7eaf6a2 Build 117: silent audio foundation, configurable cues and iPod playlist
- 2026-12-22 e097560 Build 116: boardless crew, Worm shop display and burn celebration
- 2026-12-22 2733f7a Build 115: normalize Brett to in-world character scale
- 2026-12-22 f8264be Build 114: capitalize Diva in Brett dialogue
- 2026-12-22 03ea0e3 Build 113: Brett’s Tame Dog challenge, automatic takeoff and timed landing
- 2026-12-22 0595acf Build 112: Brett’s revised Bearclaw dialogue
- 2026-12-22 8c06660 Build 111: RJ rescue sprite size and continuous Tame Dog preview
- 2026-12-22 b4fd202 Build 110: Ollie's Wormie, Burn the Worm and Simon Says
- 2026-12-22 a7ef0ff Standalone 109: Tame Dog comparison and approved park animation
- 2026-12-22 ecd7301 Build 108: RJ carves up Pipeline banks without tricks
- 2026-12-22 5875fa6 Scale following RJ just below Blake across both downhill views
- 2026-12-22 2634256 Build 107: equipped digging avatar and balanced RJ reveal
- 2026-12-22 dccb943 Build 106: RJ's rescue quest branches and Bishop's Bowl comparison
- 2026-12-22 ce49c00 Build 105: RJ follows Blake, ordered rescue levels
- 2026-12-22 7c702c7 Build 104: prevent stale D-pad directions
- 2026-12-22 bc54719 Build 103: three-tap rescue, story-only dialogue
- 2026-12-22 8286f02 Build 102: child-sized RJ reveal
- 2026-12-22 4944716 Build 101: four-direction snowball pressure
- 2026-12-22 05ed9fe Build 100: hidden randomized rescue and standalone trail-shape comparison
- 2026-12-22 1d02256 Build 99: Dig RJ Out rescue and persistent family quest
- 2026-12-22 7d9c763 Terrain Park 98: faster expert line and snappier takeoff
- 2026-12-22 d9ffbe4 Terrain Park 97: stable press anchors and readable result buttons
- 2026-12-22 4a3dbca Terrain Park 96: choose another line, exit, record rewards and future trick difficulty
- 2026-12-22 e9fb12a Terrain Park 95: closer jump prompt, quicker air and no placeholder shadow
- 2026-12-22 fe17eb5 Build 94: approved exaggerated nosepress and right-wall windows
- 2026-12-22 3143002 Terrain Park 93: roomy Easy jump and landing timing, yellow balance
- 2026-12-22 c585320 Build 92: easy-line coaching, outfit preload and cabin windows
- 2026-12-22 b7994c3 Build 91: Bearclaw complimentary nachos, Sun Dollar exchange, lift polish and jump-first park
- 2026-12-22 3aa0388 Terrain Park 90: explicit takeoff, health and rescue
- 2026-12-22 6863792 Terrain Park 89: free ollie and animated rail entry
- 2026-12-22 a22a473 Terrain Park 88: compact trick list and faster selection
- 2026-12-22 c8a753d Build 87: Bearclaw menu and integrated Nacho Stack order
- 2026-12-22 0ef3033 Build 86: Bearclaw visual refinements, Snow Stake stump and rear-view terrain park
- 2026-12-22 0b2ba65 Update Site source
- 2026-12-22 1690339 Update Site source
- 2026-12-22 38049e5 Update Site source
- 2026-12-22 cd73c8a Update Site source
- 2026-12-22 0ed3fc0 Update Site source
- 2026-12-22 25e03df Update Site source
- 2026-12-22 5f3dcb3 Update Site source
- 2026-12-22 a7ff647 Update Site source
- 2026-12-22 53e2c76 Update Site source
- 2026-12-22 084dc12 Update Site source
- 2026-12-22 d8aee67 Update Site source
- 2026-12-22 5c84038 Update Site source
- 2026-12-22 d7db63c Update Site source
- 2026-12-22 6c70c5f Update Site source
- 2026-12-22 e74a0e3 Update Site source
- 2026-12-22 4b33371 Update Site source
- 2026-12-22 7a7b81d Update Site source
- 2026-12-22 eb10473 Update Site source
- 2026-12-22 59ee30e Update Site source
- 2026-12-22 9a32e95 Update Site source
- 2026-12-22 21f865c Update Site source
- 2026-12-22 9d6ae27 Update Site source
- 2026-12-22 8425257 Update Site source
- 2026-12-22 63d1916 Update Site source
- 2026-12-22 34455b8 Update Site source
- 2026-12-22 cd7bc22 Update Site source
- 2026-12-22 f50c6a3 Update Site source
- 2026-12-22 1c655a1 Update Site source
- 2026-12-22 ba5be12 Update Site source
- 2026-12-22 3366346 Update Site source
- 2026-12-22 de62751 Update Site source
- 2026-12-22 c045320 Update Site source
- 2026-12-22 f6fb494 Update Site source
- 2026-12-22 d7b2f87 Update Site source
- 2026-12-22 9f8b174 Update Site source
- 2026-12-22 68c579c Update Site source
- 2026-12-22 6c36654 Update Site source
- 2026-12-22 ecb53b3 Update Site source
- 2026-12-22 1cc0d2e Update Site source
- 2026-12-22 53e6158 Update Site source
- 2026-12-22 13e064e Update Site source
- 2026-12-22 cca2a7a Update Site source
- 2026-12-21 4fd6fdc Update Site source
- 2026-12-21 f814035 Update Site source
- 2026-12-21 ee64a1c Update Site source
- 2026-12-21 0186461 Update Site source
- 2026-12-21 e04bdc2 Update Site source
- 2026-12-21 c2765d0 Update Site source
- 2026-12-21 727e378 Update Site source
- 2026-12-21 b0e2b38 Update Site source
- 2026-12-21 f92bd2e Update Site source
- 2026-12-21 e305ad5 Update Site source
- 2026-12-21 e3242a2 Update Site source
- 2026-12-21 519026e Update Site source
- 2026-12-21 df0cedb Update Site source
- 2026-12-21 fae0aed Update Site source
- 2026-12-21 a29bf08 Update Site source
- 2026-12-21 21fb833 Update Site source
- 2026-12-21 92704f4 Update Site source
- 2026-12-21 7002e8f Update Site source
- 2026-12-21 5d4d97e Update Site source
- 2026-12-21 4d223fa Update Site source
- 2026-12-21 5c89242 Update Site source
- 2026-12-21 8b98b5a Update Site source
- 2026-12-21 62dbb7b Update Site source
- 2026-12-21 ebdd981 Update Site source
- 2026-12-21 1e9520e Update Site source
- 2026-12-21 0fd93fb Update Site source
- 2026-12-21 4ead326 Update Site source
- 2026-12-21 a2e9dd6 Update Site source
- 2026-12-21 49b3c16 Update Site source
- 2026-12-21 a027db1 Update Site source
- 2026-12-21 1e6217a Update Site source
- 2026-12-21 e6932fb Update Site source
- 2026-12-21 95cac99 Build 14: native sprite compositor and reusable changing rooms
- 2026-12-21 ad79ed6 Build 13: sprite layers, Creekside cafe and ski shop
- 2026-12-21 fe33e43 Build 12: glide lessons, recover students, resume saves and fix yurt interactions
- 2026-12-21 51ea042 Update Site source
- 2026-12-21 ec8e44e Update Site source
- 2026-12-21 497c9f0 Update Site source
- 2026-12-21 be0ffc1 Update Site source
- 2026-12-21 d2050f2 Update Site source
- 2026-12-20 f03153f Update Site source
- 2026-12-20 d952deb Update Site source
- 2026-12-20 b54333f Update Site source
- 2026-12-20 4f4d477 Update Site source
- 2026-12-20 3a94496 Update Site source
- 2026-12-20 259c944 Update Site source

## Build 174 — reconciliation
- Merge tested Gin Rummy boundary/control repairs.
- Consume Owl Bar drinks in place; distinct drinking animation props, cocktail/beer impairment and transactional rollback.
- Recover legacy Midway saves trapped in collision geometry.
- Add 5 regression files/helpers, full suite pass plus separate mountain reachability test.
- Keep Build170 production and 173 Astra preview unchanged.

## Build 175 — legacy-link save protection, Flathead
Four old demo aliases no longer launch outdated save-clearing scripts. Service-worker route guards drop stale reset flags; the intentional new-game recovery workflow remains. Corrected Flathead ride label and automatic terminal unload. Added regression coverage and independently reproduced/retested in browser with disposable fixtures.

## Build 275 — One More Run
- Optional sunset crew finale via the authentic Navajo–Outlaw–Stampede–Ray’s Run path, credits, persistent completion, postgame and isolated playable preview.
- Borrow sold snowboard boots in the locker; restore loaner state after reload. Adjust two supplied SFX volumes; map existing title cues to finale and credits.

## Build276 — iPod store preview links
All registered songs with unavailable files open safe Apple track links (or precise song search) in a separate tab. Supplied audio and gameplay settings are preserved.

## Build277 — coffee and thermos gestures
Coffee, coffee with Baileys, and reusable thermos all animate using the original equipped outfit. Existing coffee consumption, Kasey clue and heal/save rules preserved.

## Build278 — companion drinks and Mountain Mastery
Approved Rob/Tom hold and sip poses, coffee sharing, reusable flask/thermos mechanics, liquor child guards, safe transactions, and four-tab read-only Stats menu. Kept newer cliff and finale implementation.

## Build279 — Cam resume and Coffee with Tom
Restore safe ride continuation after interrupted hike descent, share coffee/cocoa and Baileys, animate the coffee-with-Tom scene with original sprites, preserve quest rewards, safe save and child safeguards.

## Build280 — playing cards from the Bag
Direct contextual handoff to Aubin in Creekside or Owl Bar, one-time Gin Rummy unlock, nonconsuming replies from other characters, and safe handling during Aubin's walk. Retained existing conversation route, purchase restrictions, save safeguards and all follower behavior.

## Build281 — iPod local library and shuffle
Add iPod menu shortcut, downhill pause access and opt-in shuffle with minigame cue handover and restoration. Installed tracks come only from privately supplied local files, unavailable entries remain external store listings. Preserve call-safe, pause and ordinary game audio controls.

## Build282 — complete iPod collection
All 83 privately supplied recordings installed, without changing gameplay or publishing music files to GitHub.

## Build 283 — finale family photo and sled
Approved 13-character group portrait appears on the first credits page. Dottie rides a red sled in the finale only; crew composition and reward-free route remain intact. No save schema changes. Full finale RAF, saved-state, legacy aliases, offline precache and audio regressions pass. All 83 private iPod tracks retained, excluded from public Git.

## Build 284 — cinematic finale and optical item icons
Integrated approved expanded sunset ride, 26 dialogue beats and 26 ending pages with bittersweet epilogue. Actual on-board/ski art extracted from approved follower motion sheets; Dottie uses approved sled, final Polaroids use approved 13-person group. Preserved completion and save schema, original B return, no teleport. Isolated 36 separate transparent gear/souvenir/underwear PNGs to prevent adjacent artwork in wide shop cells; new egg breakfast and high-contrast white long-sleeve Bag icon, stronger regular-run mogul shading. No economy or inventory changes.

## Build 285 — save recovery, real lift descents and title load menu
New user-approved Load Saved Game / New Game / Options menu. Last active game, named saves, both autosaves and recoverable backups remain accessible, without title deletion. Malformed save recoveries archive exact original bytes, restore good autosaves transactionally, and pause writes if quota fails; stuck locations get walkable recovery without destroying existing state. Ray’s summit/midway, Red’s, Jake’s and Flathead now have animated chair descents without gear/pass; Red’s base return works. Existing verified ski route access expanded. No invented walkouts; lower-base no-gear escape remains open. Finale missing-outing checklist, approved Polaroid camera icon/name (camera feature not coded yet), bounded iPod retry/recovery and explicit stop preserved. Existing title art/music and all 83 recordings retained. Actual browser title/load QA plus focused save, gear, lift, finale, audio, legacy and offline regressions passed.

### Build 304
- Prevent Cam hike completion from advancing to a descent when quest-state save fails; safe origin and retry preserved.
- iPod title label cleanup and cache refresh, with all-library UI coverage.
- Connected deep-mountain quest victory regressions from actual minigame inputs through real host rewards.

## Build 306
- Native 2x companion walking, gliding and scooching atlas with crisp pixels and stable alignment; preserves every approved character design and Caleb's ski-only profile.
- Retains Build 305 location-aware gear guidance and Caleb SMO 2.0 detour.

## Build 350 world audit — reconciled with Build 351 (no build change)
Added stationary world-target movement regression and legacy quest-state coverage; no confirmed runtime repairs, art, dialogue or economy changes.
