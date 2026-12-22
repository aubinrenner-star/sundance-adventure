# Save sessions and recovery

- MENU → **End Game** flushes the current active session and returns to a title screen; autosave, lesson timers, movement and other gameplay updates stop. Reloading retains the title until a selection is made.
- Title **Continue** reopens the current session. **New Game** explicitly confirms before starting a separate fresh session. **Load Game** uses the existing named save slots (e.g. Blake and RJ), accessible by up/down and A. **Recover prior session** shows independently archived current sessions, plus the old restart and before-load backup if either is still present on that device. B backs out.
- New, Restart, loading named saves and recovering snapshots first archive the current known game keys in a unique recovery record; no existing recovery record, named slot or legacy backup is deleted. If archiving cannot complete, reject the operation rather than clear progress. The same applies to old `?fresh=1`, `new-game.html`, and `sprite-repair-v14.html` fresh entry points.
- Explicit Restart Game retains a confirmation with a safe default, and follows the same archive-before-reset path. Named save replacement still requires explicit per-name confirmation. Current saves and recovery snapshots are browser/device-local; the game cannot retrieve earlier progress that was deleted before a backup was written, and this change does not inspect or guarantee what is currently saved on another device.

## Verification

`node tests/save-sessions.cjs`: named Blake and RJ saves, title freeze across reload and attempted writes, Continue, confirmed fresh session, named restore with exact flags/equipment/coins/hike records/location and playable runtime, legacy recovery, independent immutable archives, fresh query/alias compatibility, quota failure protection. Full `node tests/game-flow.cjs` also passes. Actual recovery on a user's phone has not been verified.
