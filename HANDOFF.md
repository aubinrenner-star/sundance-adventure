# Current integration: Build 282 (December 24, 2026)

Work from the tip of **integration-current**, not the older production main branch. This is the entire playable game distribution, including every runtime sprite and supplied audio asset, tests, tools and development documentation.

Recent checkpoints:
- 254–262: crew profile/walking and snowboard scooching; wallet/ID and Owl Bar access; merchandise and wearable underwear, first-person locker, boot dryer, personal gag, quest audio and the special General Store counter scene.
- 263–266: approved gear and overhead rider artwork; ski school roster; longer historically inspired trail shapes; Indy Grab taught by Tom; rental returns/renewals; locker photo close-up; two-conversation Aubin reaction; general fixes.
- 267: readable General Store stock.
- 268: rear-facing child and crew lift passengers; full active riding roster, four seats per chair; concise dialogue choice labels and corrected repeat quest dialogue.
- 269: removed Shadow Tag's artificial rectangular shade patch.
- 270: migrated Tom and Kelsie trick rewards take priority over companion invitations.
- 271: new Sundance: One More Run looping title; fresh-player A-to-menu and save-safe title link; merged playtest, audio and visual audit repairs while preserving original B control. Includes Items pocket, manual book/photo handoff, persistent ID check, tune bench, shop price updates, compact quest cues, headgear, corrected audio triggers and clean minigame headers.

22 focused Build 268 regression suites passed including actual native 2x chair art, quest hosts, companion persistence, game flow, shops, saves and offline. Build 269 Shadow Tag native gameplay, host, legacy and offline checks passed. Build 271: 43 combined focused native checks passed after correcting the title-start fixture, plus additional Gin, font, lift-operator and Shadow Tag checks. Browser title and Continue tested; local Playwright executable unavailable. Build 272: missing minigame scene audio hooks (existing tracks), Ski Utah/Carve Runner offline precache. Build 273: title B-load and A-menu, simpler Options, preserved original dialogue B and recovery; separate Ollie run and halfway Shadow Tag quest, cafe replay and abort handling, Nadia interaction, route/shop/quest/Creekside corrections. Forty focused tests passed and browser Continue verified. New replacement songs remain pending approval. Physical iPhone validation remains open. Do not infer gameplay coverage solely from source or test fixtures.

Preserve approved sprites, dialogue, 2017–18 trail layout, user-supplied audio, quest/economy decisions and saves. For a proposed patch, identify the starting commit, include a focused diff and reproducible tests, and do not deploy or overwrite production. The developer-only docs and tests are part of the game handoff; see docs/dialogue-standard.md and docs/OVERNIGHT-QA.md. Keep separate new branches for parallel work.

## Current checkpoint, Builds 274–279
- 274: Far East cliff-drop animation on the existing ridge trail; authored collectibles and safe landing preserved.
- 275: optional sunset crew finale, credits, postgame replay and isolated finale preview. Loaner snowboard boot recovery and existing audio cues.
- 276: unavailable iPod songs remain catalogued with external store listing links. No external audio is embedded; supplied local tracks are playable.
- 277–278: approved equipped-character coffee, thermos, flask and crew hold/sip artwork; reusable drink containers; safe consumptions and context-sensitive sharing. Read-only Mountain Mastery Statistics.
- 279: interrupted Cam hike descent can resume safely; Coffee with Tom scene, sharing and save safeguards. All 11 friend quest lines were exercised by the scripted audit (some setup shortcuts), and the Cam repair and sharing regressions passed. Physical iPhone validation remains open. Existing approved audio retained; replacement tracks and personal finale wording are not approved.

Use dist/index.html for the game, dist/finale-preview.html for isolated finale review. Preserve saves and current approved content. No production deployment or force push.

## Builds 280–281
- 280: playing-card Bag handoff to Aubin, nonconsuming character replies, save rollback and one-time Gin Rummy unlock. Existing follower behavior retained.
- 281: opt-in iPod shuffle, menu shortcut and downhill pause player, minigame soundtrack handover, position resume and explicit pause persistence. Public repo contains metadata and installer only. Privately supplied recordings are gitignored; installed.json determines local availability. 58 of 83 files were verified in the private build; no remote recording playback. Audio engine, iPod, master audio, focused local discovery, offline and legacy tests passed. Physical iPhone listening remains open.

## Build 282
The private preview contains all 83 supplied recordings, individually matched and duration-verified. Public source continues to exclude actual recordings and installed.json. Game logic is unchanged from 281; entry build labels and cache revision were updated. Physical iPhone listening remains unverified.


## Build 283 — Finale group photo and Dottie's sled
The approved 13-character group portrait appears on the first credits page. Dottie has a finale-only sled sprite; the existing route, requirements, completion and save schema are unchanged. Finale RAF, legacy saves, offline precache and audio regressions passed. The private preview preserves all 83 local audio files; no commercial recordings are included in this repository. Physical iPhone testing remains open.


## Build 284 — cinematic finale and legible icons
Approved 26-page finale and 26 on-run dialogue beats, sunset, authentic on-snowboard/ski sprite crops, Dottie sled, group Polaroid and approved epilogue integrated. 36 separate gear/souvenir/underwear icon PNGs prevent adjacent-sheet bleed; 36px Bag icons, improved breakfast and white sleeve icons, stronger mogul contrast. Finale and save/legacy/offline/audio/shop regression checks passed; browser preview checked the ending and starting ride. All 83 user-supplied private audio files preserved; no commercial music in public Git. Save recovery and skier escape patches pending separate integration.


## Build 285 — recovery and navigation
User-approved Load Saved Game / New Game / Options title menu; active save, named saves, both autosaves and recovery backups accessible. Transactional malformed-save recovery, quota rollback, wall escape. Animated downhill lift rides (Ray's summit and Midway, Red's, Jake's, Flathead + Red's base return), no invented walking routes or skier teleport. Who's Missing finale readiness checklist. Approved Polaroid icon/name; full camera functionality still pending. Bounded iPod error retry, online recovery, explicit stop and repeat-off rest; current music and private 83 recordings unchanged. Browser verified actual QA save load, tests title-paths, save-recovery, lift-down, finale-cinematic, audio-engine, audio-280, legacy/offline and shop pass. No commercial audio in GitHub.

## Build 350 world audit (reconciled with Build 351)
Review-only test patch originally from f99b61c, reapplied to 8af1b4a; no runtime changes. See QA-WORLD-AUDIT-350.md for coverage, browser blocker and separately proposed optional ideas.
