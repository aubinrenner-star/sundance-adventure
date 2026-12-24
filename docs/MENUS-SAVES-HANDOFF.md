# Menus, Options, Save and Load: handoff (Build 204, ffc609c)

## Apply in this order (checked on a clean 204)
1. bag-overhaul-204.patch
2. outfit-rendering-204.patch
3. menus-saves-204.patch
Nothing was pushed or deployed. The sw.js cache name is bumped. Build label and build redirect are unchanged.

## What the audit found (confirmed in code)
- No Options on the title; audio was only reachable in game.
- Save slots could not be deleted, were not reachable with the D-pad, and showed only name and coins.
- No autosave slot of its own, no status screen, no backup.
- "Restart Game" sat in the pause menu beside "End Game".
- The game kept no playtime.

## Changes
- Menu: Bag, Quest Log, Trick Log, Map, Blake, Save Game, Load Game, Options, Return to Title, Resume. Remembers the cursor.
- "Restart Game" left the pause menu; New Game is on the title. "End Game" is now "Return to Title".
- Title adds Options.
- Blake screen: current outfit, place, playtime, coins, Sun Dollars, hearts, gear, pass, quests done, tricks, lessons, best scores.
- Options: Sound (the existing audio screen), text speed (default Instant, as before), left-handed controls, autosave on/off, How to play, backup, restore defaults. Stored apart from saves.
- Saves: D-pad selection, suggested name, place/quests/date, overwrite and delete with confirmation. Existing limit of 8 kept so nobody loses a slot.
- Autosave: its own slot plus the previous copy, written about every 2 s at most, only when something changed and Blake is standing in the world (not mid-lift-travel, lesson, tow or minigame). Also when the app is hidden. Never writes a manual slot.
- Backup: downloads one JSON file. Restore only ADDS slots; it never replaces the current game or a slot.
- Playtime (`playSeconds`) is new and starts at 0 for existing saves.
- Existing save keys and named-save format are unchanged; new fields are optional.

## Tests
- New tests/menu-saves.cjs (real Chromium, iPhone 13 emulation): passes.
- 102 test files: the same 23 fail as on 204 before these patches. For 204 + bag + outfits, their first error lines matched before the final text/layout edits. Several touch saves and stop early, so their later assertions were not checked. Please look at them.
- Edited: save-sessions, game-flow, master-audio (renamed menu rows).
- Lift summit: opening Options, Load, Save and Blake and backing out left "Get off" in place.

## Not tested
Physical iPhone or Safari. In particular check the backup download, the file picker, and the Home Screen app.

## Known limits
- Sideways and very short screens: menus scroll and the text is small; long dialogs are partly off screen until scrolled.
- Not built: typing sounds, auto-advance, button size, D-pad sensitivity, brightness, reduced motion, haptics, separate menu-sound switch.
- Status does not show runs explored.
- MENU inside minigames is unchanged and was not re-audited.
- Recovery copies are still never pruned (SUN-09, waiting on Aubin).

## Research that shaped this
- Crystal (Gen II) has Text Speed (Slow/Normal/Fast) in Options: https://bulbapedia.bulbagarden.net/wiki/Option
- Save all settings; keep menus shallow; separate volumes: https://gameaccessibilityguidelines.com/basic/
- Developers in a retro-save thread suggest a few slots that show location and playtime: https://forum.godotengine.org/t/save-menu-options-for-a-retro-styled-game/131431
- Player stories of lost progress from overwriting a single save: https://pcgamer.com/your-most-tragic-save-game-mishaps
- Safari can delete a site's storage after 7 days of Safari use without visiting it; Home Screen apps count separately: https://webkit.org/?p=10218
The Crystal menu layout itself is from my own knowledge of the game. I did not research the other titles on the list.

## Milo integration, Build 212
Reconciled only menu/save/options changes onto 211, not older bag/outfit patches already integrated in 208. Preserved Kenzie state, music/SFX toggles, iPod, every existing save key, named slots and recovery. Autosave uses actual serialized game state (not coarse counts), rotates only valid snapshots, excludes chair/active minigames/treatment and keeps manual slots untouched. Autosave off disables extra autosave slot only; transactional quest progression still saves. Restore adds validated nonduplicate slots, never overwrites active or existing. Menu host tests, save-session regressions, Kenzie host, game flow and audio passed. Chromium launcher found but binary unavailable; original 204 screenshots not proof of current visual layout; physical phone file picker/download/text animation still needs visual test.
