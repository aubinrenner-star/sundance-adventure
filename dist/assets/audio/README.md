# Sundance audio foundation

No audio is bundled. All supplied scene and effect slots are empty, and the iPod
playlist is empty, until licensed or user-provided files are installed.

Load `manifest.js` followed by `audio.js` before a game's main script. In a
standalone window the audio manager owns playback; in a same-origin embedded
game it relays scene and effect events to the parent owner.

Add local files under this directory, then replace a manifest slot with a
relative filename such as `music/village.ogg` or `effects/coin.wav`. Supported
extensions are mp3, m4a, ogg, and wav. URLs, root paths and traversal are rejected.
A missing asset is skipped without a game error. A file should be one permitted
for use in the private game.

```js
SundanceAudio.scene('village');
SundanceAudio.effect('quest-new');
SundanceAudio.setPreferences({musicVolume: 0.65, sfxVolume: 0.8, muted: false});
SundanceAudio.preferences(); // independent of saves
SundanceAudio.playlist();    // only installed, valid track entries
SundanceAudio.playIpod('track-id');
SundanceAudio.pauseIpod();
SundanceAudio.nextIpod();
SundanceAudio.stopIpod();    // falls back to latest scene
```

The manager is silent until unlocked on a real pointer, tap or keyboard gesture.
`unlock()` is also available from the game's existing input hook. Do not start
media in individual games. Entering a different scene replaces the current
loop; setting the same scene again is idempotent. Effects are bounded to six
voices and obey their own volume. The iPod plays non-looping tracks, advances
through the playlist, and restores the current scene when stopped or finished.
Pausing preserves the selected track and its position. Inactive or hidden
windows pause their music and stop transient effects.

The embed protocol is `{type:'sundance-audio-event',kind:'scene'|'effect',id}`;
on receipt the owner checks the exact origin, attached visible iframe source,
and the id against the manifest. This protocol has no access to gameplay saves,
coins, purchases or quest state.
