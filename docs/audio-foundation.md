# Sundance audio foundation (no songs included)

The existing game is intentionally silent except for its original short reward ding until audio assets are supplied. The shared player lives in `dist/assets/audio/audio.js`; all future filenames live in `dist/assets/audio/manifest.js`. This is an audio-only system: the sound player cannot grant coins, quests, inventory, tricks or scores.

## Add a track or sound
1. Choose an audio file you own or have permission to use. MP3 or M4A is usually simplest for Safari/iPhone; WAV/OGG can also be listed. Do not upload an MP4 video when just the music is needed; use an audio-only M4A or MP3. Keep sound effects short, and trim silence around clips.
2. Put music in `dist/assets/audio/tracks/` and effects in `dist/assets/audio/sfx/`. File names should be simple and relative to this folder.
3. Open `manifest.js` and replace one of its `null` slots with that filename, e.g. `village: 'tracks/village-theme.m4a'` or `jump: 'sfx/board-pop.wav'`. No gameplay script changes are required. Only explicitly configured paths are loaded; the empty manifest makes no audio downloads.
4. For the iPod, add entries in `playlist`, e.g. `{id:'track-1',title:'Track title',artist:'Artist',src:'tracks/track-1.mp3'}`. Its owner can then choose a song while playing. The iPod overrides background music, while sound effects continue; stop returns to the current scene. No songs have been added yet.
5. Test on a phone after the first A/D-pad/touch gesture. Safari requires a user action to permit audio. Music and effects have independent volume controls and a mute switch. Hidden tabs pause audio, and missing files do not break gameplay.

## Integration
Main area titles, villages, cabins, lifts, lessons, and Handle Tow map to named themes. Every minigame has its own theme slot; the one background player lives in the parent game and receives validated audio-only cues from child frames. Standalone demos own their own audio, but use the same shared code/manifest. Future events should call `SundanceAudio.effect('event-id')` once after a real game action; scene changes use `SundanceAudio.scene('scene-id')`. Preserve gameplay state while turning sounds off. For future audio asset releases, add actual files to the manifest and verify the deployed source and cache policy. Existing iPod ownership stays in the master Bag, not an audio-module save.
