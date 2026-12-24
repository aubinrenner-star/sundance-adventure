# Adding dialogue

Call `say(lines, choices, trial, next, back)`. Write ordinary strings; never count characters.

- The box shows two lines. Longer text becomes more boxes automatically, breaking at sentences first.
- Each string in `lines` starts a new box.
- `\f` forces a new box (comic timing). `\n` forces a new line.
- A leading `Name: ` becomes a name tab. Add new names to `DIALOGUE_SPEAKERS`.
- Choices appear with the last box. `next` runs once, after the last box.
- Do not build your own `.panel.dialogue` markup.
- Check with `node tests/dialogue-host.cjs` (bundled font measurements and actual host callbacks), `PAGED=1 node tests/kenzie-quest-host.cjs` (full quest), and `node tests/dialogue.cjs` when Chromium is available.
- Rotation recomputes the page around the last read character, rather than skipping ahead. Unusually long dynamic words are split without clipping. Existing explicit B/cancel callbacks retain priority.
- Embedded minigame instruction/result screens have their own UI; they were not altered by this contract.
