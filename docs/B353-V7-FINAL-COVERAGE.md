# Build 353 V7 — reconciled first-playtest coverage audit

Baseline commit `a529600290446a4a35497f315e11ef1ef3a3aa22`, tree `a7ed65c6cf2e0d298bd882838d80d2fe7f7c863e`. Claude’s clean detached review evidence reconciled with Milo’s cumulative self-audit on an isolated local branch. No runtime edits. New user decisions on Dec 28 are reflected below.

PASS means the stated functional scope has supporting tests or explicitly identified prior V7 evidence. PARTIAL marks unverified subconditions. Physical-device labels remain open. No physical iPhone or working Chromium was available. Test names refer to tests/*.cjs; prior V7 native renders and route counts are reused evidence, not new visual inspection. Tests generally use VM fixtures; the new key handoff stages scene arrivals and uses actual movement, selection, Bag and reload.

| Original ID | Request | Status | Evidence / remaining condition |
|---|---|---|---|
| 1a | All global quest/update banners, including Kenzie and Ski School: shorter, readable; slides away. | NEEDS PHYSICAL IPHONE TEST | quest-notices, notice-passive — Physical readability and timing pending. |
| 1b | Pressing A should not reopen NPC; dismiss early with B. | PASS | quest-notices, notice-passive — early B dismissal superseded by approved passive notices; B remains gameplay input. |
| 1c | Smaller banner, remove “New Quest:” prefix. | PASS | quest-notices, notice-passive |
| 2 | Targhee first and repeat prompt ("again"). | PASS | kenzie-quest-host |
| 3a | Exact short response such as Hi or Bye should not echo as an extra Blake box. | PARTIAL | dialogue-host, cam-caleb-topics — Short-choice behavior sampled; no complete all-NPC echo sweep. |
| 3b | Summary choice e.g. Mention the kids must show full Blake line with name tag. | PARTIAL | dialogue-host, cam-caleb-topics — Summary choices sampled; every remaining NPC summary not exhaustively exercised. |
| 4 | Bag shows all category buttons/tabs at once, quickly toggled, not sideways arrows only. | NEEDS PHYSICAL IPHONE TEST | bag-pockets, bag-shop-readability — Phone tab sizing and touch pending. |
| 5 | First ticket visit: no Sun Dollar redemption, pass price first, staff second. | PASS | ticket-directions, batch-ab-host |
| 6 | Ticket price $100/100 coins, real Blake choice fair vs kidding, clerk response and working click-through. | PARTIAL | ticket-directions, batch-ab-host — Choice flow tested; original external dialogue-design research not independently verified. |
| 7 | Global item discovery and "added to bag" banner with actual item icon, including pass, map, Sun Dollar and headphones. | PARTIAL | item-pickup-icons, hidden-search-rewards — Representative pickups tested; every icon at phone scale remains unverified. |
| 8 | Completion banner "Quest Completed!" plus short quest title, no colon or objective text; details in log. | PASS | quest-meta-complete, quest-notices |
| 9a | 100-coin ticket pitch and staff referral. | PASS | kelly-dialogue, ticket-directions, connected-quest-victory |
| 9b | Kelly welcomes, staff referral completion then separate Teach a Lesson quest. | PASS | kelly-dialogue, ticket-directions, connected-quest-victory |
| 9c | Before season pass, free building/Handle Tow/Dani clinic/quest access, no ordinary paid-lift riding without pass and complete gear. | PASS | kelly-dialogue, ticket-directions, connected-quest-victory |
| 9d | Teach lesson, return to Kelly, receive Season Pass once; interactive choices, concurrent quests don't cancel. | PASS | kelly-dialogue, ticket-directions, connected-quest-victory |
| 10 | Yurts equal-sized. | NEEDS PHYSICAL IPHONE TEST | yurt-split; prior V7 native map rendering — Native size evidence retained; physical display pending. |
| 11 | Walk into second yurt without A. | PASS | yurt-split, world-interaction-audit |
| 12 | All building doors have fraction-of-second buffer (not jarring). | NEEDS PHYSICAL IPHONE TEST | batch-c-host, world-interaction-audit — Buffer covered; perceived transition pacing on phone pending. |
| 13 | Disregard yurt music/search issue, user confirmed working. | PASS | audio-engine; prior user confirmed yurt audio |
| 14a | Each first search of a loot locker/spot yields item, repeat empty. | PASS (designated loot); expansion deferred | hidden-search-rewards, exploration-world, world-interaction-audit, exploration-key-handoff — Existing cafe-table-north and owl-table are flavor-only; designated loot pays once. Expansion of rewards is deferred while functional bugs are prioritized; no new reward invented. — first-search loot and repeat empty for designated loot spots; exploration flavor is separate. |
| 14b | Explore tables/chairs/microwaves and world consistent reward; example loaner skis and Mardi Gras beads. | NEEDS AUBIN DECISION (deferred design) | hidden-search-rewards, exploration-world, world-interaction-audit, exploration-key-handoff — Searchable loot and flavor differ by object; not every decorative chair yields loot. — Existing cafe-table-north and owl-table are flavor-only; designated loot pays once. Expansion of rewards is deferred while functional bugs are prioritized; no new reward invented. |
| 15 | Brainstorm expanded hidden items/sprites; snowman or snowdrift/snowball example. | DEFERRED BY AUBIN | Dec 28: preserve ideas, fix necessary gameplay first. No new items added. |
| 16a | Locker “Loaner Skis” pickup rather than borrow prompt; Bag item. | PASS | locker-polaroid, rentals, batch-ab-host |
| 16b | Kelly acknowledges skis and reminds Blake to return. | PASS | locker-polaroid, rentals, batch-ab-host |
| 17a | Own locker contains red pants, Loaner Skis, Aubin Polaroid, no generic family photo. | PASS | locker-polaroid, locker-photo-sun-tutorial |
| 17b | Polaroid darling line and click-through, then add Bag. | PASS | locker-polaroid, locker-photo-sun-tutorial |
| 18a | Remove “Change outfit” from locker; step into curtain/changing room. | PASS | batch-ab-host, outfit-reactions, general-store-apparel |
| 18b | Shirts/jackets/gloves anywhere; boots and equipment at gear storage/shop. | PASS | batch-ab-host, outfit-reactions, general-store-apparel |
| 18c | Naked allowed, pants swap outside barred with funny snowballs line. | PASS | batch-ab-host, outfit-reactions, general-store-apparel |
| 19 | Flavour interactions on non-loot objects including yurt fire; funny response, not silent. | PARTIAL | smo-inspections, exploration-world, hidden-search-rewards — Representative flavor paths tested; exhaustive line-by-line timing not verified. |
| 20 | Every quest uses thematic actual sprite, not payout icon; create missing icons (pass, cocoa, gear sorting). | PASS | quest-meta-complete, item-pickup-icons |
| 21 | Get Ready displays all owned gear icons, details on selection. | PASS | batch-c-host; original Get Ready explicitly retained — redesign canceled. |
| 22 | Red pants brighter true red, not maroon. | NEEDS PHYSICAL IPHONE TEST | prior V7 native canvas sprite review; frontside180-animation, cat-track-flap-art — Native sprite evidence retained; physical display pending. |
| 23a | Fix Kelly loop on quest start. | PASS | kelly-dialogue, batch-ab-host |
| 23b | “Go grab a student”, no matching gear line. | PASS | kelly-dialogue, batch-ab-host |
| 24 | Splitboard cannot equip on hike; clue visible, must ready elsewhere; owned-but-unequipped refusal. | PASS | cam-trip, hike-company — functional paths tested; further creative dialogue review remains Aubin’s. |
| 25 | Subtle dialogue voice/murmur during speech/text. | PASS | audio-engine, call-safe-audio |
| 26 | Remove Cancel from Bag inventory. | PASS | bag-shop-readability |
| 27a | Snowboard requires boots/bindings/board equipped. | PASS | ski-rules, rentals, ski-clinic-integration |
| 27b | Ski requires boots/bindings/skis. | PASS | ski-rules, rentals, ski-clinic-integration |
| 28 | Kids teaching lesson no hearts or health damage. | PASS | batch-c-host, connected-quest-victory |
| 29 | Creekside entry from multiple sides, not only single door. | PASS | batch-c-host, world-interaction-audit |
| 30a | Short conversational option summaries, no huge full-sentence prompts. | PARTIAL | dialogue-host, cam-caleb-topics — Option length sampled; remaining character-by-character review proceeds in parallel with functional repairs. |
| 30b | Long dialogue broken into small readable boxes. | NEEDS PHYSICAL IPHONE TEST | dialogue-host, cam-caleb-topics — Pager tests pass; real-phone line fit pending. |
| 31 | Speaker name tag format consistent across all NPCs, including shuttle. | PARTIAL | dialogue-host, cam-caleb-topics; prior shuttle checks — Speaker parser and samples tested; not every conditional speaker line reviewed. |
| 32a | Vertically scrollable, non-crammed shop with labeled prices. | PASS | shop-navigation, shop-expansion, bag-shop-readability |
| 32b | New items auto-layout cohesively. | NEEDS PHYSICAL IPHONE TEST | shop-navigation, shop-expansion, bag-shop-readability — Generated layout tested; phone visual stress pending. |
| 32c | No premature Sold; item purchased only removed/marked, consumables refill. | PASS | shop-navigation, shop-expansion, bag-shop-readability |
| 33 | Kelly angry debt if staff loaners sold. | PASS | rentals; debt request superseded by approved rental-return rules — original debt behavior superseded; no restoration requested. |
| 34 | Four-way ski-shop buying navigation. | PASS | shop-navigation |
| 35 | Faster “Sold gloves +1 coin” notification. | NEEDS PHYSICAL IPHONE TEST | quest-notices, notice-passive — Timing checked in code; phone perception pending. |
| 36 | Wormie marker on shelf, not half-on/half-off. | PASS | wormie-world, shop-navigation; prior V7 native sprite review |
| 37a | Try waxing without owned wax: clear missing-wax message. | PASS | batch-ab-host, shop-navigation; prior V7 wax flow evidence |
| 37b | Use Item flow at bench, own wax, choose item, consume only on successful work. | PASS | batch-ab-host, shop-navigation; prior V7 wax flow evidence |
| 38 | Dani clinic loading copy “Land two” across tricks (not two more). | PASS | clinic-no-health, frontside180-animation |
| 39 | Clear clinic controls, no confusing A/B practice text, B lands in green. | NEEDS PHYSICAL IPHONE TEST | clinic-no-health, frontside180-animation — Control behavior tested; phone hint clarity pending. |
| 40a | Dani all tricks no hearts or health depletion. | PASS | clinic-no-health, caleb-mogul-rider |
| 40b | Caleb clinics same. | RESOLVED / SUPERSEDED | Dec 28: Caleb teaches no clinic. Dani snowboard clinic and Jerry ski clinic are the health-free practice sessions. Ordinary Caleb mogul run retains normal health. clinic-no-health, ski-clinic-integration, caleb-mogul-rider. |
| 41a | Remove wax/bindings “ready” text from Ray's pass-check Bag. | PASS | bag-pockets, ski-rules, bag-shop-readability |
| 41b | Normal accessible Bag tabs and explicit equip pass in lift check. | PASS | bag-pockets, ski-rules, bag-shop-readability |
| 42 | First NPC wearing K2 step-ins reacts once; bold phrase and Blake future/step-in reply. | PASS | polish-339 |
| 43 | Ray’s lift more upbeat track. | NEEDS PHYSICAL IPHONE TEST | area-music, audio-system — Asset routing tested; listen for upbeat track on device. |
| 44 | Midway music/SFX verify loading vs missing. | NEEDS PHYSICAL IPHONE TEST | area-music, audio-engine — Routing/decoding tested; device return and audio latency pending. |
| 45 | All tilemaps: clipping trees/props, specifically Midway. | NEEDS PHYSICAL IPHONE TEST | world-interaction-audit; prior V7 30 native maps — Native map evidence retained; physical screen and dynamic overlays pending. |
| 46 | Clear Stampede right/Outlaw left shared post. | PASS | prior V7 native sign review; mountain-routes |
| 47 | Narrow Midway width/spacing, shorter walk left and right. | PASS | mountain-routes, world-interaction-audit; prior V7 Midway migration |
| 48 | Nadia and student visibly wear skis at Midway. | PASS | prior V7 native Nadia/student rendering |
| 49a | Selection highlight not cover trick name. | PASS | trick-fill, trick-loadout |
| 49b | Snaps to single slot, no overlap. | NEEDS PHYSICAL IPHONE TEST | trick-fill, trick-loadout — Slot behavior tested; phone fit pending. |
| 50 | Remove fart-like lift startup sound. | NEEDS PHYSICAL IPHONE TEST | audio-engine, area-music — Chime routing checked; audible onset and overlap pending. |
| 51 | Tom visibly equipped snowboard at summit. | PASS | prior V7 native Tom render; tom-quest |
| 52 | Summit music upbeat, keep wind. | NEEDS PHYSICAL IPHONE TEST | area-music, audio-system — Track and wind routing checked; listening pending. |
| 53a | Mandan path right works; don't mismatch blue Mandan/black Diamondback. | PASS | mountain-routes, trail-ratios; prior V7 29 approaches / 336 downhill routes |
| 53b | All run names match decisions; uniform start prompt. | PASS | mountain-routes, trail-ratios; prior V7 29 approaches / 336 downhill routes |
| 53c | Run Name · Color · Difficulty · Icon. | PASS | mountain-routes, trail-ratios; prior V7 29 approaches / 336 downhill routes |
| 54a | Normal greeting before quests/conditional concerns. | PARTIAL | dialogue-host, cam-caleb-topics, kenzie-quest-host, kelly-dialogue — Sample greetings tested; every conditional NPC greeting not exercised. |
| 54b | Targhee does not override unrelated quests, topic available together with other eligible topics. | PARTIAL | dialogue-host, cam-caleb-topics, kenzie-quest-host, kelly-dialogue — Kenzie and Cam/Caleb paths tested; all NPC cross-quest combinations not exhaustive. |
| 55a | Tom asks about missing iPod, accept or decline. | PASS | tom-quest, audio-system; prior Pipeline and Terrain Park checks |
| 55b | Remove random lift drop; Pipeline middle and Terrain Park pickup. | PASS | tom-quest, audio-system; prior Pipeline and Terrain Park checks |
| 55c | Only first pickup counts, other disappears; persists and cannot duplicate. | PASS | tom-quest, audio-system; prior Pipeline and Terrain Park checks |
| 55d | Tom returns iPod to player as a loan, actual usable device. | NEEDS PHYSICAL IPHONE TEST | tom-quest, audio-system; prior Pipeline and Terrain Park checks — loan behavior tested; authorized private recordings and device playback unverified. |
| 55e | Tom Goes First, finish returns both to Ray’s base. | PASS | tom-quest, audio-system; prior Pipeline and Terrain Park checks |
| 56a | Invite/dismiss after quest or unlock. | PASS | crew-host, hike-company, connected-quest-victory; prior B352 earned journey |
| 56b | Multiple friends visible, follow and dismiss/reinvite independently. | PARTIAL | crew-host, hike-company, connected-quest-victory; prior B352 earned journey — Roster tests passed; no new complete B353 fresh-to-finale journey performed. |
| 57 | Green/blue Navajo comparable in length. | PASS | trail-ratios |
| 58 | Caleb at Jake’s on skis, both poles, visible. | PASS | prior V7 native Caleb equipment render; caleb-mogul-rider |
| 59a | Caleb teaching Ski Utah, shift conflict and why can't ride. | PASS | cam-caleb-topics, caleb-quest-host, connected-caleb-victory — functional paths tested; further creative dialogue review remains Aubin’s. |
| 59b | Blake can offer help or decline. | PASS | cam-caleb-topics, caleb-quest-host, connected-caleb-victory |
| 59c | Grateful handoff, finish lesson/shift, ride and teach trick. | PASS | cam-caleb-topics, caleb-quest-host, connected-caleb-victory — functional paths tested; further creative dialogue review remains Aubin’s. |
| 60 | Ski Utah kids around Caleb at Jake’s (match lesson dialogue). | PASS | prior V7 native student render; caleb-quest-host |

## Additional December 26–28 requests

| Request | Status | Evidence / remaining condition |
|---|---|---|
| Global B, including walking and special runs | NEEDS PHYSICAL IPHONE TEST | controls-346, handle-tow; simulated touch only. |
| Skip costs 2 coins, forfeits current run, cancel safe | PASS | controls-346 (prior V7 evidence: 402 exits). |
| Custom save names and restore | PASS | save-recovery, mountain-save-recovery; fixture-based. |
| Stable trick slots in air and legacy Nollie migration | PASS | trick-loadout, frontside180-animation; prior V7 legacy evidence. |
| Location-specific photos and album | PASS | photo-location-render, photo-host; native rendering tests. |
| Rollers return, Mandan collision and group waiting | PASS | mountain-routes, hike-company, cam-trip. |
| Baileys locker, Snow Stake, Jake’s road | PARTIAL | baileys-locker-route, world-interaction-audit; native road art prior V7, physical visual check pending. |
| Cat Track Flap art/boost, Brett and Aubin scale | NEEDS PHYSICAL IPHONE TEST | cat-track-flap-art; prior V7 native render evidence, device appearance pending. |
| Kasey, Hailey, Aubin dialogue and optional Gin | PARTIAL | quest-meta-complete, cam-caleb-topics; individual tone review and real-device Hailey audio remain open. |
| Brett location, Rob tree, Tom swap, Ollie condition | PARTIAL | brett-hangout, rob-quest, tom-quest; complete conditional dialogue review not done. |
| Ski Utah kids, glove chatter removed | PASS | kelly-dialogue, yurt-split; exact tone remains Aubin’s review. |
| RJ beacon, five snow-blower levels, grooming interior | PASS | rj-beacon, snow-cannon, snowcat-grooming, snowcat-territory. |
| Cam chase companion, Loose Boot, eight Targhee clues | PASS | cam-trip, kelsie-quest, kenzie-quest-host; staged host paths. |
| Physical touch, audible audio, full B353 journey | NEEDS PHYSICAL IPHONE TEST | No physical phone; Chromium launcher missing its executable. No new organic B353 full journey. |
| New exploration, Buddy Pass, private iPod | DEFERRED / DEVICE TEST | New items and Buddy Pass deferred; Caleb clinic decision closed. Private recordings and playback need authorized local testing. |

## Limits and interpretation

Original #14 requests loot at every searchable object, while #19 requests flavor at non-loot props. Current exploration has both. No new loot was invented; Aubin can decide later whether flavor-only props should also yield rewards. On Dec 28 she deferred new hidden-item design until functional bugs are fixed; Buddy Pass undecided, Caleb clinic resolved. The independent patch adds only a test; Milo’s public packaging fix is release tooling, not gameplay. The key regression now also tests wrong-context refusal and rejected-save rollback.

The V7 report’s 30 rendered maps, 332 movement checks, 29 approaches, 336 downhill routes and audio decoding are prior evidence. This run reran 332 movement checks and the named focused suites. Browser execution failed because /usr/lib/chromium/chromium is missing. Audio decode/routing does not establish listening quality. No physical iPhone checks were performed by these agents; Aubin is supplying ongoing actual-device playtest feedback. The second playtest batch may proceed while remaining coverage and individual dialogue review continue.
