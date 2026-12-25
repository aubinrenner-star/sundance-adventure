# Sundance audio

Original synthesized music, ambience and effects are bundled. Songs are not: see `scripts/add-songs.py`.

| What | Where |
|---|---|
| Every sound choice (the master catalogue) | `manifest.js` |
| Readable copy of the catalogue | `CATALOGUE.md` |
| Playback engine | `audio.js` |
| Songs / effects | `tracks/` / `sfx/` |
| Developer test panel | `tools/audio-lab.html` (repository root, never deployed) |

## "Play this when Blake rides with RJ"

1. Put the file in `tracks/`. Use MP3 or M4A. Name it with letters, numbers, spaces, `-`, `_`.
2. In `manifest.js`, add one line under `assets`:
   `'rj-theme':{file:'tracks/rj-theme.m4a',title:'...',artist:'...',approved:true},`
3. Find the row `rj-riding` and set `assets:['rj-theme']`.
4. Run `node scripts/audio-catalogue.cjs`.

That is all. It covers riding the lift or a run with RJ. The iPod keeps playing by default. Set `overIpod:true` only after approving interruption for that row; `then:'resume'` returns to the previous song position, and `then:'next'` is an optional approved policy.

## Other requests

| Request | Do this |
|---|---|
| Song in a place | `scenes.<id>` = asset ID |
| Add to the iPod | `playlist`: `{id:'x',asset:'my-song',playlists:['approved-name']}` |
| Several songs that take turns | list several IDs; `order:'random'` to shuffle them |
| Sound effect or personal recording | file in `sfx/`, `effects.<id>` = asset ID; add the ID to `voiceEffects` for voice volume |
| New situation | copy a row, give it a new `id`, set `when` |

`when` keys: `scene`, `area`, `zone` (parking-lot, fire-pit), `activity` (explore, lift, run, lesson, minigame, title), `with`, `talking`,
`quest` (`brett:active`, `cam:lift`, `kelsie:1`, `ollie:4`), `phase` (what a game reports: run `ride`,
`final-stretch`, `rescue`; minigames report their own phase names, visible in the test panel).

## Preparing files

- From a video: `ffmpeg -i clip.mov -vn -c:a aac -b:a 128k tracks/name.m4a`
- Trim and even out loudness: `ffmpeg -ss 5 -to 95 -i in.wav -af loudnorm -c:a aac -b:a 128k tracks/name.m4a`
- Or keep the original and set `start`, `end`, `fadeIn`, `fadeOut`, `volume` on the asset.
- Keep your originals outside `dist/`. Use only files you are allowed to use.

## Behaviour

- Order of preference: a matching special-music row, then the iPod, then the place's song. A `general` row
  only fills in where the place has no song. While the iPod is on,
  only rows with `overIpod:true` replace it. With several matches, higher `priority` wins, then the more specific row.
- A missing or unsupported file is skipped and listed in the test panel. The game carries on.
- Volumes and iPod choices are stored on the device under their own keys, separate from game saves.
  They are shared by all save slots.
- A reload never starts the iPod by itself; "Resume / Play" continues the last song where it stopped.

## Limits (iPhone)

- Nothing can play before the first tap.
- iPhone ignores the normal media volume control, so volume and fades go through Web Audio there.
  This path has been simulated, not tried on a phone. Test it, including with the ring/silent switch on,
  which may mute Web Audio output.
- Songs are loaded when first played and are not stored for offline use unless added to `sw.js`.
- Lock-screen playback and lock-screen controls are not provided; the game pauses audio when hidden.
