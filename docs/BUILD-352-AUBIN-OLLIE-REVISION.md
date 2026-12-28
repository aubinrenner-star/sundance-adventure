# Aubin and Ollie — revised conversation and progression review

Standalone patch against the exact staged Build352 review candidate tree 13bfb45f688617e9751c17d3eb94afdff8256606. No publication. Text below is the actual implemented dialogue; unchanged book, ID, optional Gin, and quest rewards remain intact.

## Aubin — checking on the children

After returning her book:
- Aubin: “Hey, could you please see if Ollie and RJ are okay?”
- Aubin: “I’d love to hear how they’re doing when you get back.”
- Blake choices: **Of course** (activates the same kid check-in quest); **Maybe later** (no activation).

If neither check-in is done: “Have you had a chance to check on Ollie and RJ, honey?” / Blake: “Not yet.” / Aubin: “That’s okay, honey. Let me know when you can.” Repeat check-ins no longer trigger the nag/moon joke. Existing adult-only book/ID/Gin humor is unchanged.

If RJ is found but still stuck: Aubin: “Have you found RJ yet?” / Blake: “Yep.” / Aubin: “Is he okay? In one piece?” / Blake: “Uh…” / Aubin: “Would you please make sure he’s okay?”
- If RJ rescued, but Ollie not checked: “Oh, good! Could you check on Ollie too?”
- If Ollie checked but RJ not found: “I’m glad Ollie’s okay. Have you had a chance to find RJ?”

After both are actually safe: Aubin: “Oh, good! I’m so glad they’re both safe. Thank you, love.”
- If Ollie is present at Creekside: “They can stay here with me and warm up.”
- Otherwise: “RJ can stay here with me. Ollie can come warm up when she’s done at the tow.”
- Same one-time 2 coin reward and existing check-in completion.

Optional camera hint after the above:
- Aubin: “Have you taken any pictures of them skiing yet?”
- No qualifying saved photo: Blake **Not yet, I’ll take some.** → Aubin: “I’d love that!” → normal quest flow; no camera or photo required.
- If saved qualifying photos: **Show photos of the kids** or **Not right now**. Only actual saved portrait/selfie/group pictures with RJ or Ollie in the mountain/tow locations qualify. The old camera metadata cannot distinguish a still portrait from movement, so no claim is made that pictures depict a specific ski action; café, scenery-only, and unrelated photos are excluded.
- **Show photos** opens the real read-only photo slideshow with only those qualifying stored images. On successful viewing: Aubin: “Aww! Look at them!” / “Oh my goodness. I love these!” / “Thank you for taking them, honey.” If files are missing, “We can look at them another time.” No invented picture; no save mutation; no reward or quest gate.
- The optional **Show photos of the kids** also appears in subsequent Aubin conversations when there are matching photos.

ID branch:
- ID returned: “You found my ID! Oh my gosh, thank you!”
- If any child check-in remains: “Could you please see if our children are okay, love?”
- Once both safe: “I’m so glad the kids are safe. Thank you, love.” / “I’d love to go riding with you. I’ll get my boots!”
- Blake **Let’s ride together** (normal crew invite, no Gin requirement) or **Maybe later**.
- When inviting from Creekside and kids are physically with Aubin, she says: “Kids [or RJ/Ollie], wait here with your hot chocolate.” / “Stay here where it’s safe. We’ll be right back!” The existing crew logic leaves the children at Creekside instead of sending them to Caleb. If already following Blake they are not told to wait as if physically present.
- Baby Park acceptance/meet adds the exact same safety line when the children are at Creekside; preserves approved “Haha, let’s go!” and normal route. An invited child on the ride remains represented in the existing crew payload; Aubin's lesson demo is not duplicated.

## Ollie — wormie and burn

Before receiving her wormie (also if Dad checks on her): “Hi, Dad!” / “Dad, I’m not riding the Handle Tow without my wormie!”
- Blake **I’ll find one.** → activates existing quest, Ollie: “It keeps my ski tips together!”
- If owned, **Give wormie** hands it over atomically.
- **Later** leaves it available. No “I’m doing great!” before she has her wormie.

After receiving it: “Thanks, Dad! Now we can practice together!”
- Blake: “Let’s practice until you’re ready, then we can burn the worm.”
- Ollie: “Okay! Can you help me practice?”
- **Ride Handle Tow together** or **Later**. Practice still requires actual 150 points; no auto-completion.
- If short: “Let’s do that again! I’m getting better.”
- At 150: Ollie: “Dad, I can ski without my wormie now!” / Blake: “You did it! Ready to burn the worm?” / Ollie: “Yes! Can you help me?”
- **Let’s go** → “Come on, kiddo. Let’s find the fire pit.” / “Yay!” She follows as before, player walks to actual fire.
- **Maybe later** → “Okay! I’ll be at Handle Tow.” Wait flag saves, re-talk opens the same choice; no softlock.
- At the fire: “I’m ready! Bye, wormie!” / **Burn the Worm** or **Later**. Existing reward, animation and optional later run unchanged.

## Ollie — black trail choices

Rotating denial lines:
- “Dad, my legs are getting tired!”
- “I think I need to go potty. Not that one!”
- “Daddy, that one is too steep! Can we do an easier one?”
- “Nope! My skis say no.”
- Double black: “TWO diamonds?! No way, Dad. Not that one!”

At the trail entrance:
- **Stay with me. We’ll find another run.** closes the dialogue, keeps Ollie and progress, no run starts.
- **Go find Mom. I’ll meet you at the bottom.** safely persists her departure and then starts the selected run.

At an actual in-run black fork:
- **Stay with me. We’ll take an easier run.** resumes the same fork, Ollie remains; player chooses the safe route.
- If no safe alternative, **Go back to the entrance together** returns to the entrance without ending Ollie’s unfinished companion quest.
- **Go find Mom. I’ll meet you at the bottom.** sends her to Creekside and only then continues the originally chosen black trail; no Shadow Tag/outing credit after she leaves. Previously earned tag/reward data is not erased.
- Farewell: “I’ll go find Mom at the bottom.” (if Aubin is actively following instead: “I’ll wait for you and Mom at Creekside.”) / “Last one down’s a rotten egg!”
- Optional post-quest crew dismissal uses the same safe return, doesn't duplicate NPCs. In Creekside: “Okay! I’ll wait right here.” Failed save rolls back the departure; may try again.
- Physical forks and forced black next segments also ask. Regular terrain park's existing safety restriction against expert lines remains unchanged; Baby Park's one snowboard line/one ski line preserves its separate story behavior.

## Audit and verification
- SMO is rental/swap only; it does not sell the avalanche pack. Creekside Ski Shop sells the pack for 14 coins; Cam can supply his spare. No change to availability.
- Targeted actual source-level game entry/host and child VM regression: Aubin book/ID/Gin/crew and crew-stress; Ollie full worm/150/fire/check-in, any-run/Shadow Tag, actual authored Navajo black fork both choices, wrong frame/origin/duplicate inputs, failed-save rollback, Creekside reunion/reload; full downhill native RAF, real Baby Park eligibility and authenticated Rollers plus child data; actual filtered photo viewer with missing blob and no album mutation; existing photo and offline cache suites passed. The source-level tests are not physical iPhone or browser screenshot tests.
