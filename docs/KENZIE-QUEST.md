# Getting the Gang Together (Kenzie's quest)

**Contains the answer.** Code: `dist/assets/kenzie-quest.js`. Test: `tests/kenzie-quest.cjs`.

- Giver: Kenzie, on the floor of the East Village Deli.
- Reward: 2160 Grab (the existing `spin2160` trick). No coins.
- Answer: **January 9, 2017**, the only date all eight friends share.

## Availability

| Friend | January dates | Where to find them |
|---|---|---|
| Brett | 4, 9, 21 | Bearclaw Cabin deck |
| Cam | 9, 2, 31 | Fire pit by Ray’s Lift |
| Tom | 6, 9, 25 | Ray’s Summit |
| Kasey | 2, 9, 23 | Flathead Lower Station |
| Rob | 9, 18, 30 | Flathead Upper Station, village parking lot, or Ray’s Summit race meetup |
| Caleb | 8, 9, 23, 30 | Jake’s Upper Station |
| Aubin | 20, 21, 9 | Creekside Cafe |
| Kelsie | 4, 20, 9 | Jake’s Lower Station |

## Flow

1. Kenzie offers the quest. "Not right now." or "Good luck with that." leaves it available.
2. Accepting shows New Quest. Each friend then has the Targhee question, their usual talk, or Bye.
3. A friend is checked off after the Targhee question. Asking again repeats the same dates. Dates are not written in the Quest Log.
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

- Brett: The 4th, the 9th, or the 21st.
- Brett: As long as we’re actually riding and not spending half the trip deciding where to eat.
- After the quest: "Finally. That only took forever."

**Cam**, asked "When are you free for Targhee?"

- Cam: In January? I could do the 9th, the 2nd, or the 31st.
- Cam: Just tell me when we’re going.
- After the quest: "So we’re actually doing this?"

**Tom**, asked "When are you free for Targhee?"

- Tom: The 6th, the 9th, or the 18th.
- Tom: Actually, scratch the 18th. Make that the 25th.
- After the quest: "Everybody better be ready when it’s time to leave."

**Kasey**, asked "When are you free for Targhee?"

- Kasey: January? Let me think.
- Kasey: The 2nd, the 9th, or the 23rd. One of those.
- After the quest: "Targhee’s on! I’m in."

**Rob**, asked "When are you free for Targhee?"

- Rob: Targhee? The 18th, the 30th, or the 9th.
- Rob: The 21st would... no. Not the 21st.
- After the quest: "The 9th. Got it. Probably."

**Caleb**, asked "When are you free for Targhee?"

- Caleb: I could do the 8th. Or sometime in February.
- Blake: We’re going in January.
- Caleb: Oh. Then I could make the 9th work. Maybe the 23rd or 30th, too.
- After the quest: "Wait, what day did we decide on again?"

**Aubin**, asked "When can we go to Targhee?"

- Aubin: If I can find someone to watch the kids, we could do the 20th, the 21st, or the 9th.
- Choice "I’ll see what everyone else says." → Aubin: Good. Let me know before the sitters book up.
- Choice "Should we just bring the kids?" → Aubin: Then who’s going to carry all the snacks?
- Choice "Remember when we could just leave?" → Aubin: Barely. I think it was a Tuesday.
- After the quest: "Great. Now I just need a babysitter."

**Kelsie**, asked "When are you free for Targhee?"

- Kelsie: The 4th, the 20th, or the 9th.
- Kelsie: Pencil me in. Lightly.
- After the quest: "Targhee in January. Don’t let anyone flake."

## Save data

`kenzieQuest` in the main save: `offered`, `stage` (0 none, 1 accepted, 2 complete), `asked`, `heard` (post-quest reaction seen), `date`.
The calendar unlocks when `asked` has all eight; the 2160 follows from stage 2. Availability is fixed in code. Older saves load as not started.

## The kids

RJ and Ollie want to come but don't go, so they aren't on the checklist and their dates don't matter.
While the quest is active, "We're planning Targhee." gets:

- RJ: "Targhee? I want to go!" Blake: "Sorry, bud. Grown-ups only this time."
- Ollie: "I wanna go to Targhee!" Blake: "Not this trip, Ollie. Grown-ups only."

RJ stays buried in Bishop's Bowl until dug out (the existing encounter), then is by Aubin in the cafe.

## Settled with Aubin

- Tom is permanently at Ray’s Summit east; Kasey permanently at Flathead Lower; Kenzie permanently at East Village Deli.

## For Aubin to review

1. "The summit" was read as **Ray's Summit**.
2. **Kasey** uses Aubin’s approved Flathead Lower encounter.
3. **Caleb** and other temporarily unavailable friends get a Targhee-only check-in at their usual home while still unasked; persistent companion/quest states remain unchanged.
4. Spelled **Kasey**, matching the game.
5. **Year** 2017 was used; the game has no other established year.
6. **New wording** not in the brief: the date lines for Kasey, Rob and Kelsie; the kids' lines; Aubin's three replies; post-quest lines for Kasey, Rob and Kelsie; Kenzie's early-return line; the friend menu labels.
7. Cam and Aubin's dates (from the brief) share only the 9th, so asking just those two would give it away. The calendar still needs all eight.
