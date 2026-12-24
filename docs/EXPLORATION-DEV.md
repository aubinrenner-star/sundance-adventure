# Developer-only exploration reference — Batch 1 (Build 236)
Spoilers. Do not surface this reference in the game or player quest log. Use one record for each interaction. All anchors attach to an existing visible prop; no new collision, terrain, purchase, quest or currency rules.
## Design evidence and decisions
- Adam Robinson-Yu's [A Short Hike postmortem](https://www.gdcvault.com/play/1028679/Independent-Games-Summit-Crafting-A) and [developer interview](https://www.gamedeveloper.com/business/road-to-the-igf-adam-robinson-yu-s-i-a-short-hike-i-): dense, optional short discoveries and multiple ways to explore. The first batch uses ordinary objects and micro-clues, not a checklist.
- Nintendo's [field design presentation recap](https://www.gamedeveloper.com/design/5-design-lessons-learned-from-i-the-legend-of-zelda-breath-of-the-wild-i-): visible landmarks and obscured details reward observation. Do not move historical trail exits just to conceal rewards.
- Player reports: [Pokémon Crystal hidden clue](https://www.reddit.com/r/pokemoncrystal/comments/1u29iyk) versus [unintuitive required search](https://www.reddit.com/r/pokemoncrystal/comments/1e9sart); [Stardew notes/re-readable clues](https://www.reddit.com/r/StardewValley/comments/1g3g3gb) and [unlucky discovery RNG](https://www.reddit.com/r/StardewValley/comments/1xax35c/help_secret_notes/). Optional secrets can be missed; critical progression must not require blind tile inspection or random rolls. Store clue on ticket in Bag, accessible after pickup.
- [Super Mario secret exits reference](https://www.mariowiki.com/Secret_exit), [Tony Hawk developer conversation](https://news.xbox.com/en-us/podcast/dropping-in-on-tony-hawks-pro-skater-34-official-xbox-podcast/), [Rare creators on Banjo](https://www.nintendolife.com/news/2018/12/feature_20_years_after_the_release_of_banjo-kazooie_we_speak_to_the_guys_who_made_it), [Warren Robinett interview](https://www.ataricompendium.com/archives/interviews/warren_robinett/interview_warren_robinett.html), [Toby Fox on EarthBound and humor](https://www.killscreen.com/behind-humor-toby-foxs-undertale/): secrets can be a surprising optional experience or tiny author signature, not necessarily currency. No copied art, dialogue, music, or invented personal memories.
- [Skiers' dropped gear discussion](https://www.reddit.com/r/skiing/comments/1b42wq0) and [ski magazine historic cleanup](https://www.skimag.com/gear/booty-call/?scope=anon): gloves, lip balm, poles and keys are appropriate mundane finds. A right glove, scarf, and snack reuse approved icons; vintage paper lift ticket is new original icon.
## Implemented interaction table
Source: inline `explorationSpots`, `inspectExploration` and `finds` in master pages; all rewards are atomic, `foundItems["spot-explore-"+id]` persistent. Unique vintage ticket is protected from sale and toss, not part of random lift drops; three ordinary found items retain existing sale/stack behavior. No coin or Sun Dollar directly paid.
| Area / object | ID | First / repeat / condition |
| --- | --- | --- |
| Creekside café north table | cafe-table-north | Dried cocoa rings; repeat flavor |
| Creekside café south table | cafe-table-south | Warm bench; repeat flavor |
| Creekside café window | cafe-window | Frost; repeat flavor |
| Ski Shop rack | shop-rack-ticket | Old lift ticket on first search; clue in Bag about Jake’s upper bench; repeat empty |
| Ski Shop shelves | shop-shelves | Unmatched rental boot; after Caleb shift, shelves still sorted |
| Ski Shop coat hooks | shop-coat-hooks | Lost glove liner observation |
| Deli bottle shelf | deli-bottle-shelf | Caffeine observation |
| Deli table | deli-table-note | Lost scarf note points to Jake’s upper bench, changes after scarf collected |
| Owl stage | owl-stage | Small stage flavor |
| Owl fireplace | owl-fireplace | Fire seating observation |
| Owl table | owl-table | Sticky table |
| Ray’s Summit bench | rays-view | Mountain view |
| Red’s base bench | reds-glove | First-search loose glove; then empty |
| Red’s Summit bench | reds-view | Nacho rest stop |
| Jake’s upper bench | jakes-scarf | First-search lost scarf, no clue required; then empty |
| Jake’s lower bench | jakes-tally | Lap tally marks |
| Flathead upper bench | flathead-snack | First-search wrapped snack collectible; then empty |
| Flathead lower bench | flathead-bench | Rest your boots |
| Bearclaw west/east picnic tables | bearclaw-west-table / bearclaw-east-table | Nacho salt / sun |
| Bearclaw view | bearclaw-view | View and route steepness |
## Audit coverage and testing
- Enumerated all 29 actual scene maps and entities dynamically. This batch added 21 inspectable objects across 12 existing areas; no change to preexisting lockers, Sun Dollars, books, iPod, passes, shops, paths, quests, door coordinates or geometry.
- Actual engine `move()` / `nearest()` / `select()` walked 1,168 steps from safe test entry points to every new object; checked first/repeat, Bag, non-sale keepsake, save failure rollback, serialized and reloaded discoveries, no monetary changes. Full game-flow passed, including seven hubs, all four rides and 13 arrivals. Browser test written, actual Chromium executable missing on this executor. Tests run in VM, no physical iPhone claim. Baseline 235 had unrelated stale economy wax fixture (line 48); no exploration regression.
- Next batches: audit uninspected exterior props, parking/handle tow, patrol/aid locations, trail-edge loot and chair events (do not restore random iPod). Use approved items and avoid new overlapping interactable targets. Then further games/design research incl. Golf Story, Animal Crossing, SSX and Pitfall, and validate broader browser play when available.
- Larger approval ideas: hidden wax-room easter egg or staff-only nook (not yet built), a vintage memorabilia display with optional clues and non-monetary reward, a unique rare downhill challenge, personal memories/inside jokes only if supplied by Aubin. Major historical station layouts require approval; independent Jake’s design underway.

## Build 238 — Jake’s Boneyard and upper-lot tickets
Eight inspectable cars, four deliberate once-per-save finds (east 1 lip balm, east 3 sunglasses, west 2 mitten, west 4 car keys) and four flavor-only searches. Existing assets and shared exploration persistence; no direct currency, no iPod. Inspect from safe snow beside car. Existing ticket system and approved Lower Village booth art reused for Jake’s historical ticket office; user explicitly rejected the unverified green trailer. 2017 Ski Utah rental announcement and Liftopia legacy pickup instructions support two separate services; 2019 Ski Utah confirms both villages. Reddit 2025 patroller discusses shuttle vs Jake’s for beginners but does not identify historic trailer; no verified former employee account of exact booth. No lift geometry changes.
