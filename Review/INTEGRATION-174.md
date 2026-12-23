# Sundance integration • Build 174 • 23 December 2026

## Source reconciliation and release boundary

Production remains Build 170 / Sites version 172 (https://snowday-at-sundance.aubinrenner.chatgpt.site/). Astra's independent Build 173 / Sites version 3 remains https://sundance-overnight-dec23.aubinrenner.chatgpt.site/. Both verified active owner-controlled metadata. Neither changed.

Preserved original checkpoints in this workspace and existing Library:
- Milo's local 168 worktree including unpublished changes and Git history: milo-worktree-168-plus-unpublished.tar.gz (SHA-256 66fc0813bb7cf877671b6416db1512906ad381488738262a07370cf7d029ec57).
- Build 170 source and history: Library libfile_cb992dc77bc88191a846e5a1440fb737 (6bb40fd524d583ee8f79a940e8e0c729616dc436a7faba47c922ab92d0858d48).
- Astra Build 171 source and history: Library libfile_41aad4f2c3c08191bb3ba0edd161630c (b1c70507b557fc06903db76ffee0af768cfe8e10d71f3109f67e4491f7e2ab79).
- Astra Build 173 source and history: Library libfile_17bec3a8c02c8191a6d27f5048e86e39 (2371160b2c5081882d3ae8701f009dba157466ae9edc85f84d0ea07444703a2a).
- Experimental Gin regression kit: Library libfile_90df8bce8a4c8191b990304ee0482cd6 (9f7a75b8b00972e175ead29fb2f223fc5afe19f72d50c6fede9ef823ffb2a6f4).
- Production base 170 release commit 142bf29f2d84bcb6fdcdcb5e4dc173d718691218. Astra 173 checkpoint branch SHA d32828db18e7590dbf077c2f249a4b2d5d20b0fa. The bundled Git history is preserved but not synced.

Milo 168 unpublished to 170: 1490 → 1492 dist files, 10 differences total: generated dialogue pack, ID and cards art, three Gin files, three game entries, service worker. Astra already reconciled the approved ID/card deck/Gin unlock, Build169 locker access and font/lesson guards, and 170 layout fixes. 170 to 173: identical assets/routes/minigame files; only three entry pages and cache changed (4 files; 1492 each). Astra fixed shop transactions, save failure rollback, refunds, counter price/hint readability, Bag/currency formatting and café stair input. No separate mountain expansion found; nine east runs were already in Milo's source. This comparison supports using 173 as foundation, retaining all existing mechanics/art rather than copying divergent 168 back.

## Implemented 174

- Integrated Astra's trial corrections in the actual Gin script: no automatic Leave focus during opponent turn, ignore repeat Enter, reset scoring focus, display sorted melds, stop when stock reaches two unless final legal knock/gin, retain dealer on drawn round. Permanent tests cover controls, stock, both venues, and ten simulated 100-point matches (108 hands, 686 opponent intervals). Match score remains session-only; deck gift unlock persists.
- Owl Bar: standard beverage purchases show Drink now/Cancel, debit and consume atomically, never add to Bag. Existing legacy stock preserved; expensive sealed Rob whiskey exception untouched. All five approved beverage types rendered in visible raised/lowered drink poses, including original beer; one cocktail immediately impairs movement for 60 seconds, two lower-proof beer/wine drinks within three-minute window likewise. Save/expiry/rollback verified. Aubin's shared toast remains free and idempotent. Existing quest and economy prices retained.
- Fixed invalid saved Midway terminal coordinates preventing movement. Invalid reload migrates to safe hub position; valid arrival coordinates preserved. Added two mountain suites covering 21 arrival coordinates and 124 collision-aware movement traces. Existing 342 simulated downhill paths and 43 mandatory merge prompts verified. Nine requested east-side branches exist and are connected. No invented geography.
- Build footer, mirrored entry pages, fresh-game flag and cache updated. New integration preview project identity separate from production; local test fixture pages deliberately excluded.

## Verification

Build173 baseline full Node test script: 76 files, exit 0. Build174 full script: 80 files, exit 0; newly added mountain-return-reachability separately passes, 81 distinct suites total. New Gin matrix independently passed. See build174-tests.txt, gin-matrix-integration.txt, mountain-return-integration.txt and MOUNTAIN-RECONCILIATION.md.

Actual desktop Chrome browser through preview: fresh title New Game confirmation → shirtless wardrobe; equipped several clothing and gear slots, entered village, held D-pad to ticket booth, acquired staff pass, entered office, reached Yurt Mom; after Build174 live reload retained location and staff pass, exited, spoke to Kelly (Report to Ski School completed with +1 coin), reached locker yurt. Staged fixture, not full continuous traversal: Amy's Ridge started through real picker, B rode; actual input for brake/carve/down boost; selected No Excuse, saw intact 5 hearts, merge into Bear Claw; timed Snow Stake fork appeared and defaulted to Bear Claw before input. Not a successful Snow Stake browser traversal. Other routes covered by JS simulation.
Staged Owl Bar fixture with 50 coins: interacted with bartender, inspected Tequila Sunrise, saw Drink now/Cancel, confirmed, visually observed orange cocktail to mouth and woozy icon, balance 43, exited menu to controllable world.
Staged Gin fixture: opponent concealed, selected face-up card, actual card discard, pressed extra A during opponent turn, stayed at table, opponent returned control, intentional B returned to Owl Bar. 390x844 CSS iframe (simulated phone-size Chrome, not physical touch or Safari): 10 then 11 cards visible, highlighted melds, stock draw worked.
No physical iPhone test, complete 100-point browser match, actual all-mountain continuous traversal or full fresh quest completion; those remain future acceptance testing. No production changes. No GitHub sync.

## Decisions and next work

- Preserve 2017–18 official map and all existing east runs; no confident period map label for Close But No Cigar. Leave geometry unchanged until Aubin identifies the remembered route. Midway Outlaw/Stampede connection retained pending conflict clarification (period map supports Outlaw approaching the west side).
- Priority: continue actual staged browser lift boarding/arrival, every eastern branch and safe return, front route and park replay, then fresh lessons and friend quests. Test mobile pointer/touch on actual iPhone when available. Review cards art as requested (not automatically approved); low-pixel sad bowl-cut glasses gray-jacket Polaroid still awaits a revised review sprite; don't overwrite current image with rejected realistic photo. Kelsie optional duel, avalanche event and Rob reward remain creative/unbuilt areas.
- Master Dialogue sheet has legacy key drift; do not regenerate wholesale until verified. Update approved rows and keep local fallbacks. No speculative content in Ready.
- Shared workflow: one integration owner at a time, each session check latest handoff and other checkpoints, create a distinct checkpoint before modifying, run affected tests and full check, sync entries/cache, write actual outcomes to handoff, label experimental work, keep independent previews. Original Site can be changed only after Aubin explicitly reviews and requests release.

## Verified private release
Build 174: https://sundance-integration-dec23.aubinrenner.chatgpt.site/ — separate owner-only private Site, version 1, new source commit 63c9ae80aa19a1fc02c63a01059e0c6eed5fdfb7, successful deployment appgdep_6b2bf6dfdeb481918673decd8f93ef3c at 16:29 UTC. Preserved dist hash manifest: 7055772af9665533e9f164eb34556fd93db454b046e3a569b82e83f886919516. The ZIP carries the original Build173 history bundle plus current 174 files; the released Site source commit carries 174. These are separate identities.
