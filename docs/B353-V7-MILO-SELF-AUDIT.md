# Milo self-audit — Dec 28, 2026
Exact tested V7 base: local commit 3595861f980cfeef1b944580eb5646ab270dfabe, GitHub audit commit a529600290446a4a35497f315e11ef1ef3a3aa22, tree a7ed65c6cf2e0d298bd882838d80d2fe7f7c863e. No production deploy. Claude's V7 branch is not moved.

## Defect found and corrected
The older `scripts/build-public.sh` public packaging helper replaced all approved iPod track metadata with a generated list of the game's soundtrack, contrary to the player's expressly approved private local import design. It is not the existing production publish path. Corrected the helper to leave the original 83 track titles and metadata unchanged while writing an empty installed-song manifest and no audio recordings. New `public-ipod-metadata` test creates a full public archive, checks exact playlist equality and 83 tracks, verifies absence of recordings or substitute tracks, and checks every service-worker precache reference. PASS.

The current main/Pages release is still Build 352. The draft footer intentionally stays BUILD 352 until release (the existing console-location test enforces that); when approved for publishing, bump to 353 together with the release manifest and cache. Do not assume this audit was a new game release.

## Full regression sweep and fresh input journey
Executed 279 existing CJS suites (all except seven explicitly browser-named ones; both actual Aubin pose host and dependent render run in order). Initially 260 PASS, 18 fail, one timeout. After auditing the failures:
- Four tests corrected only for approved UI/map changes: `adversarial-352-input` now selects Talk about your day; `friend-home-spots` accepts greeting plus topic choices and verifies speaker/Targhee option; `qa4-fresh-journey` chooses the real direct Splitboard Mandan choice and derives Midway approach from current width (no old hardcoded x303); `stats-page` expects the approved Notices row. All reruns PASS.
- `park-followers-render` ran out of dependency order during parallel sweep; rerun after host packet generated PASS, tests actual render at 98 positions.
- Thus 265/279 existing suites pass (after valid retries), plus new public packaging suite passes, total 266/280 attempted. These counts are suites, not individual assertions. No gameplay source changed in this follow-up.
- Actual fresh input journey now runs from new game through staff lesson/pass, book and ID returns, Wormie and Simon/Burn the Worm, Cam's free avalanche kit, actual RJ rescue, family completion, Aubin's first Baby Park lesson including a failed landing and retry, declined optional Full Moon, Leave Park return, actual Midway Stampede outing with Ollie and Shadow Tag, three-family-member recruitment and fresh reload. End: 21 coins, five hearts, full family crew. This is not a new finale certification.
- Eight legacy harness failures reproduced on B352, not introduced by V7: audit-phase2, carve-kelsie, carve-runner, characters-347, loose-boot-race, scoring-balance, tripod-pose, targeted-repairs (baseline timed out after printing same missing-route failure). Corresponding current real quest / render / movement suites pass; do not silently weaken or mark the legacy tests passing.
- Five tests attempted but unable to launch Chromium (dialogue, menu-saves, outfit-render, sun-spots, title-intro); seven other browser-named suites were not launched because executable is absent. No actual iPhone or audio-by-ear coverage. One older trail-junctions suite timed out; mountain-routes and focused Midway plus actual fresh input journey passed.
- Examined original numbered 60 requests and reconciled ledger. No new game defect verified in the self-audited changes.

## Remaining checklist distinctions
1. Existing exploration checks pass, but all remaining optional prop/dialogue permutations were assigned to Claude's coverage audit. #15 new hidden items and snowball design still need actual creative decision; don't invent rewards.
2. #3/#30/#31/#54 and character dialogue review: structural evidence from actual UI is stronger after journey; continue all individual dialogue branches and user-approved personality choices.
3. #40b Caleb no-health clinic interpretation still open: present quest is real ordinary mogul run. No design assumption silently made.
4. #43/#44/#50/#52 soundtrack feel, start chime, transitions, audible iPhone behavior; visual/touch/tempo/save-import behavior of actual device and optional branch coverage. All route/audio decode and synthetic tests are not equivalent to physical phone acceptance.
5. Buddy Pass intentionally deferred, Get Ready redesign canceled, private recordings import on intended device still needs physical check. Earlier QA7 full earned finale is a B352 result; B353 full crew quest-to-finale not independently earned in one complete run yet. Claude can finish coverage without repeating already proven paths.

The incremental patch is against exact V7 only. It updates the release helper and four stale test fixtures plus the new packaging regression and this QA note. Do not alter the active audit branch or publish without the agreed rollout approval.
