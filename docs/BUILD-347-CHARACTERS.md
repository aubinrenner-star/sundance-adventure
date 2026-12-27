# Build 347: characters and quests

Branch `character-quest-fixes`, from Build 346 (`09446a1`). Not merged, not deployed.

## Changed

| Who | What |
|---|---|
| Kasey | Kinder lines. The checklist is the four real questions, one per line. Reward: First Aid Kit, Polaroid camera, Cat Track Flap, all in one save. If that save fails, nothing is given. Gifts he already owns are skipped with their own line. The gift camera cannot be sold. |
| Cat Track Flap | Secret: absent from every trick list until learned. A clean landing makes Blake faster for about 2 seconds on runs and in the Park, and adds speed in the Pipeline. Off during the finale ride. 50 points. |
| Old saves | Anyone who finished Kasey's quest keeps Frontside 180, its landings and its arrow, and gets the thank-you on the next talk. |
| Aubin | No Owl Bar scene, walk or toast. Order for riding along: ID back, both kids safe, one Gin Rummy win. New small talk. Riding companion and finale unchanged. |
| RJ and Ollie | Once safe they stay at Creekside with Aubin. Saves that had sent them to Caleb, or Aubin to the bar, are put right on load. An unfinished Handle Tow lesson keeps Ollie at the tow. The Ski Utah rescue is separate and unchanged. |
| Ollie | "Go find Mom" replaces "Wait here", because she goes to Mom. |
| Rob | Race lines say the top of Ray's. New coffee math chat. |
| Ski Utah kids | All four answer "Berkley", on the mountain and at the drop-off. |
| Yurt Mom | Asks if his gloves are dry only when he is wearing gloves. |

## Checked, no fault found

- **Rob in the tree** already worked in Build 346. Walking near the pine at Flathead Upper triggers "Psst, Blake, over here." Now covered by a test.
- **Tom's board.** The Jib Saw is given once and Blake's own board stays. Switching between them three times with a reload each time lost and copied nothing.
- **Baileys** is in the locker yurt, top of the right column, and is taken once. A coffee makes one drink or one thermos fill; Baileys and the flask are reusable; a failed save uses up nothing. Rob's whiskey is sealed and cannot be mixed.
- **Brett** stays at Creekside, Bearclaw or the Owl Bar, whichever Blake chose, after a reload.

## The gloves lines

Added in Build 244 as passing remarks. No quest was ever written for them. Kelly's line reacts to the lost-and-found starter gloves; Yurt Mom's was a motherly aside that also appeared with bare hands, which made it look like the start of a quest. No quest was added.

## For Milo

1. **No Cat Track Flap art exists.** It alternates the existing Helicopter and Ollie frames. A proper pose needs arms up and arms down, for board and skis, front and rear.
2. **Helmet and goggles vanish in the Helicopter pose** with the test save's gear, so in the flap too. Helicopter did this before this batch. Not changed.
3. **New wording to approve:** Kasey's lines, Aubin's small talk, Rob's coffee math.
4. **Aubin's moon joke.** When she loses at Gin Rummy with the kids in the room she now says "You're lucky the kids are in here." With no kids there, the original joke plays.
5. **Tom's "board swapping".** The project history has no separate feature by that name. Changing boards in the Bag is what was tested. If an exchange with Tom was meant, it needs a description.
6. **"Berkley"** is spelled as requested.
7. The Owl Bar bouncer joke about "getting mom" stays, as Aubin asked.

## Evidence

Full suite: 230 of 230 files pass. `tests/characters-347.cjs` covers the list above. Tests that described the Owl Bar visit and the Caleb handoff were rewritten to the new rules.

In a browser at iPhone 13 size, with a separate test save: Kasey's quest from first hello to reward, the checklist, Aubin and both kids at Creekside, the Ski Utah kids' answers, and the Cat Track Flap landed on Stampede (speed 35 to 88) and posed in the Park and Pipeline. The browser checks set quest stages directly in places; the whole game was not replayed start to finish.

Not tested: a physical iPhone, Safari itself, sound.

## Milo's follow-up review (not merged)
- Independent targeted quests, family/recruitment, old-save migration, camera reward/first aid rollback, Baileys/thermos/flask, Tom loan, Kasey and finale checks passed. No physical iPhone or audio-by-ear verification.
- Rob's proposed coffee-math banter now references the actual scoop/coffee-making disagreement instead of counting runs.
- Fixed late-loaded spin headgear being cached without helmet/goggles; corrected rear Helicopter to use the native rear helmet/strap, not the front goggles. Added delayed decode and orientation regression checks.
- Cat Track Flap successful landing triggers a forced two-second speed boost in downhill, Terrain Park and Pipeline. A/B steering and picker/landing controls are kept; the ordinary UP brake and quick uphill hop cannot cancel the boost. A real crash cancels it, menus and route choice remain safe. Failed landings grant no boost. Tests cover all three engines, expiry and prior ordinary brakes.
- Cat Track Flap prototype and Tom board-switching gag are separately awaiting visual approval; flap's final replacement artwork has not yet been wired. Tom sequence is a scripted gag, not a real inventory swap.
- Browser launch was unavailable on this environment (missing Chromium executable), so the independent review used the actual VM host, native canvas compositing and engine regression suites. Claude reports his iPhone-sized emulator checks separately.
