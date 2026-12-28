# Getting the Gang Together (Kenzie's quest)

**Contains the answer.** Code: `dist/assets/kenzie-quest.js`. Test: `tests/kenzie-quest.cjs`.

- Giver: Kenzie, on the floor of the East Village Deli.
- Reward: 2160 Grab (the existing `spin2160` trick). No coins.
- Answer: **January 9, 2017**, the only date all eight friends share.

## Availability

Each friend gives a clue instead of a list of dates. January 2017 starts on a Sunday, so Mondays are 2, 9, 16, 23 and 30.

| Friend | Clue means | Decoy it alone rules out | Where to find them |
|---|---|---|---|
| Aubin | Mondays, or the 21st | | Creekside Cafe |
| Caleb | weekdays only | 21 | Jake’s Upper Station |
| Tom | the 8th or later | 2 | Ray’s Summit |
| Kasey | not the 16th (third Monday) | 16 | Flathead Lower Station |
| Rob | not the 23rd (fourth Monday) | 23 | Flathead Upper Station, village parking lot, or Ray’s Summit race meetup |
| Cam | before the 28th | 30 | Fire pit by Ray’s Lift |
| Brett | not the 1st | | Bearclaw Cabin deck |
| Kelsie | not the 15th or 31st | | Jake’s Lower Station |

## Flow

1. Kenzie offers the quest. "Not right now." or "Good luck with that." leaves it available.
2. Accepting shows New Quest. Each adult friend then has the Targhee question alongside their usual conversation options.
3. A friend is checked off when the actual availability clue is displayed (not on the question alone). Asking again repeats the same dates. The Quest Log records the earned individual clues as availability notes, without intersecting dates or giving the answer. Scroll the notes with Up/Down or touch. Older saves infer notes only from previously consulted friends.
4. After 8/8, a Quest Updated notice says to return to Kenzie. Returning early lists who is left.
5. Kenzie opens the January 2017 calendar (D-pad, A, B, or tap), then asks "January N?" with "That's the date." / "Let me think."
6. Wrong date: "Nope. Somebody can't make that one." / "Better check with everyone again." Back to the deli, nothing lost.
7. Right date: Quest Completed ("Targhee trip scheduled!"), then New Trick. Given once.

## Kenzie's lines

- Blake: Hey, what's going on?
- Kenzie: I'm trying to plan our next Targhee trip, but getting everyone to agree on a date is turning into a nightmare.
- Kenzie: Apparently we're all adults with responsibilities now.
- Kenzie: We're going in January. I just need to find one day that works for everybody. Think you could help?
- Choices: "Yeah, I'm on it." / "Isn't that what group texts are for?" / "Not right now."
- Agree: "Seriously? That would be amazing." "Find a date that works for everyone, and I'll teach you my favorite trick. The 2160." Blake: "Deal."
- Group texts: "Have you ever tried getting this group to make a decision in a group text?" Choices: "Fair point. I'll help." / "Good luck with that."
- Not now: "No worries. At this rate, we'll be planning next January's trip anyway."
- Early return: "Any luck? You still need to ask (names)."
- All asked: Blake: "Phew. I think I finally found a date that works for everyone." "When did we all become grownups?" Kenzie: "Seriously. Planning the trip is harder than riding the mountain." "Okay, what's the date?"
- Correct: "Wait. January 9th actually works for everybody?" Blake: "Somehow." Kenzie: "It's a miracle." "Alright, I owe you a 2160." Blake: "That was harder than learning the trick is going to be."
- After: "January 9th. Nobody's allowed to change their mind."

## Friend lines

**Brett**, asked "What days work for Targhee?"

- Brett: Any day’s fine after the 1st. I’ll be asleep on the 1st.
- Brett: As long as we’re actually riding and not spending half the trip deciding where to eat.
- After the quest: "Finally. That only took forever."

**Cam**, asked "When are you free for Targhee?"

- Cam: In January? Just not the last weekend, or anything after it.
- Cam: Just tell me when we’re going.
- After the quest: "So we’re actually doing this?"

**Tom**, asked "When are you free for Targhee?"

- Tom: Skip the whole first week. I’m still recovering from New Year’s.
- Tom: After that, I’m easy. Don’t quote me.
- After the quest: "Everybody better be ready when it’s time to leave."

**Kasey**, asked "When are you free for Targhee?"

- Kasey: January? I’m pretty wide open.
- Kasey: Except the third Monday. Dentist. Don’t ask.
- After the quest: "Targhee’s on! I’m in."

**Rob**, asked "When are you free for Targhee?"

- Rob: Targhee? Any day but one.
- Rob: Kenzie already knows I’m out the fourth Monday.
- After the quest: "The 9th. Got it. Probably."

**Caleb**, asked "When are you free for Targhee?"

- Caleb: Honestly, February’s better.
- Blake: We’re going in January.
- Caleb: Oh. Then a weekday. Weekends I’m at the shop.
- After the quest: "Wait, what day did we decide on again?"

**Aubin**, asked "When can we go to Targhee?"

- Aubin: My mom can watch the kids any Monday. Or Saturday the 21st.
- Choice "I’ll see what everyone else says." → Aubin: Good, let me know.
- Choice "Should we just bring the kids?" → Aubin: No, I want a trip with just you and me.
- Choice "Remember when we could just leave?" → Aubin: Barely. I think it was a Tuesday.
- After the quest: "Great. Now I just need to ask my mom."

**Kelsie**, asked "When are you free for Targhee?"

- Kelsie: Not the 15th or the 31st. I’ve already got plans those days.
- Kelsie: Pencil me in. Lightly.
- After the quest: "Targhee in January. Don’t let anyone flake."

## Save data

`kenzieQuest` in the main save: `offered`, `stage` (0 none, 1 accepted, 2 complete), `asked`, `heard` (post-quest reaction seen), `date`.
The calendar unlocks when `asked` has all eight; the 2160 follows from stage 2. Availability is fixed in code. Earlier saves with a valid Kenzie quest retain stage and consulted friends; missing/invalid quest data loads as not started.

## The kids

RJ and Ollie are not invited and never get a Targhee topic. Their dates do not count.

RJ stays buried in Bishop's Bowl until dug out (the existing encounter), then is by Aubin in the cafe.

## Settled with Aubin

- Tom is permanently at Ray’s Summit east; Kasey permanently at Flathead Lower; Kenzie permanently at East Village Deli.

## For Aubin to review

1. "The summit" was read as **Ray's Summit**.
2. **Kasey** uses Aubin’s approved Flathead Lower encounter.
3. **Caleb** and other temporarily unavailable friends get a Targhee-only check-in at their usual home while still unasked; persistent companion/quest states remain unchanged.
4. Spelled **Kasey**, matching the game.
5. **Year** 2017 was used; the game has no other established year.
6. The date clues were rewritten as a deduction puzzle (needs Aubin’s wording approval).
6b. **New wording** not in the brief: the date lines for Kasey, Rob and Kelsie; the kids' lines; Aubin's three replies; post-quest lines for Kasey, Rob and Kelsie; Kenzie's early-return line; the friend menu labels.
7. No single pair of clues gives the answer; the calendar still needs all eight.
