# Build 346 controls review

Branch `controls-fixes`, from Build 345 (`a1cc7a1`). Not merged, not deployed. Build 345's economy is unchanged and its test still passes.

## What changed

| Request | Result |
|---|---|
| Trick picker | The approved prototype, in regular runs, Terrain Park and Pipeline. ↑ ← → ↓ each hold one trick; picking a trick already on another arrow swaps the two. The air panel shows those same four. |
| Options disappearing in the air | Two causes. Build 344 replaced or shuffled tricks a feature could not take; those now stay in place in gray. And the fourth row ran past the edge of the Pipeline and Terrain Park panels; it now fits. |
| Trail forks | The approved prototype. ← top, → bottom, immediate. Ollie still refuses trails that are too hard, and Blake can pick again. The Terrain Park and Mandan Hike junctions work the same way. |
| Held steering | Entering a fork releases held keys, and presses in the first quarter second are ignored. |
| B boost | Same speed as ↓ on snow. Brake wins if both are held. 1.6× on foot and scooching. |
| Skip to Bottom | MENU during a run, with a warning: costs 2 ordinary coins in addition to forfeiting this run's loot. Insufficient funds still permit normal riding or return to the entrance; a failed save charges nothing. Works inside Pipeline and Avalanche too. |
| Save names | Naming a new save already worked. Existing named saves now have Rename; the saved game inside is not touched. |
| Nollie → Frontside 180 | Learned trick, landings, arrow and half-finished clinic carry over. The old clinic record is kept, so Build 345 can still open the save. |

## For Milo to decide

1. **Frontside 180 now has two teachers.** Dani's second clinic used to teach Nollie, so it now teaches Frontside 180, which is also Kasey's reward. Kasey's quest is unchanged as asked, so a player who did the clinic finishes it without a new trick.
2. **Frontside 180 is worth 80 points, Nollie was 48,** and it can now be learned early.
3. **Dani has no Frontside 180 drawing.** Her Nollie pose stands in during that clinic.
4. **Forks with three trails** use ↓ for the middle one. The prototype only shows two.
5. **"Continue Trail" stops are gone.** Where only one trail leads on, the ride no longer stops; the new trail's name appears instead.
6. **Ski Patrol chase:** B used to brake and A boosted. B boosts and A brakes during the ride. A still confirms menus; brake takes priority if both are held.
7. **Avalanche:** B used to pause. Pause is now MENU only. In Tom Goes First, slowing down is ← only.
8. **Rails and boxes in Terrain Park** always allow a plain Slide. Press A for a basic Slide; assigned arrows never change, even if their tricks cannot be used on the rail.
9. **Ski tricks** keep their fixed arrows; there are only three.
10. **B keeps its old job** in the beginner lessons (leave), on the handle tow (pause) and in the finale ride (no boost).
11. **Skip gives back finds from that run,** Tom's iPod included; it can be found again. Terrain Park lines finished during the run were already paid and are kept. Skip is not offered in clinics, the finale or the chase.
12. The unlinked review pages (`tamedog-lab`, `mogul-review`, `trail-lab`, `bishop-cat-review`) still mention Nollie.

## Tests

- Full automated suite: 228 of 229 pass. The one failure, `kelsie-quest`, fails the same way on untouched Build 345 (227 of 228).
- New: `tests/controls-346.cjs` covers skip and forfeiture (including a failed save), 402 skip exits on every trail, renaming, Nollie migration, and B in each mode with overlapping keys.
- About 20 older tests expected the old picker, fork timer or Nollie. They were rewritten to check the new behaviour.
- Played in an emulated iPhone 13 browser with a test save, touch and keyboard: the picker in all three modes, assigning, every air panel row measured inside its panel, a fork entered holding → and B, skipping from inside Pipeline, renaming, and walking with three companions while holding B.
- Avalanche, Tom Goes First and the chase were tested for B through their game engines, not played by hand in this build.
- Not tested: a physical iPhone, and sound by ear.
