# Integrated Build207 notes
Ported only iPod/audio features to Build206; the deferred gear-trouble patch was NOT applied. Keep the Build201 guaranteed one per eligible descent and no immediate repeated item; due iPod/headphone alternates with regular find if missed. Headphone chance counter advances only at actual start, not browsing/cancel. Old sold iPod/headphones recover, bought/found keepsakes cannot resell. Standard pointer capture and native center button instead of hidden switches; supported-device vibration only, synthesized click. Source files/playlist still empty of actual licensed songs. All targeted current audio/host/route/save/economy and 492 spawn/pickup cases pass. No phone verification. Original Claude handoff preserved below for provenance.

# iPod, headphones and click wheel (apply after economy, skiing and gear-trouble patches)

## Built on what existed
The under-lift lost-find drops, iPod/headphones art and the shared audio player were already there.

## Changed
- Find order: the iPod is never the first find; 50% as the second, otherwise due as the third. Headphones only after the iPod, 25% per later eligible ride from the second one, due by the fourth. A due item stays due until picked up. Saved counter: headphoneTries.
- No headphones: menus and library work; anything that would play shows "Ah, crap. No headphones." (placeholder).
- iPod and headphones cannot be sold or traded (CHANGE from before). One sold in an old save can be found again.
- New `dist/assets/ipod.js`: device, click wheel (24 degrees per step, faster spins skip on long lists), menus. D-pad and keys work too.
- Now Playing: centre button cycles volume, seek, favorite. Wheel buttons: MENU, previous, next, play/pause.
- audio.js: library() (includes songs with no file), albums, friends' favorites, seek, wheel click, clicker setting.
- Bag action is "Use iPod".

## Shop, click and haptics
- Ski Shop sells Headphones for 8 coins, only once Blake has the iPod and no headphones. The drop still works.
- Wheel click is a synthesized 6 ms snap (Settings > Clicker).
- Haptics (Settings > Haptics): Android vibrates per step. iPhone only on taps of the centre and wheel buttons, through hidden system switches; Apple blocked scripted haptics in iOS 26.5, so dragging cannot buzz. Untested on any real phone.

## Add songs (none are registered yet)
Put files in `dist/assets/audio/tracks/`, then add rows to `playlist` in `manifest.js`:
`{id:'song-1',title:'Title',artist:'Artist',album:'Album',playlists:['Chill'],friends:['RJ'],src:'tracks/song-1.m4a'}`
A row with no `src` is listed as "(no file)" and never plays. This repo is public: only add audio you have permission to publish.

## Config
`IPOD_FINDS` (index.html), `WHEEL_STEP` (ipod.js), interruption rules `overIpod` / `then` (manifest.js).

## Tested
tests/ipod.cjs plus updated game-flow and master-audio. Chromium at 390x844 with generated test tones: wheel drag both ways, wheel buttons, A/B, no-headphone message, playback, seek, volume, playing on a downhill run, interrupt and resume, reload.

## Not tested / remaining
- No real iPhone and no Safari/WebKit engine. Check thumb gestures, sound starting on first tap, silent switch and screen lock.
- Real MP3/M4A files (only generated WAV tones were used).
- Reload remembers song, playlist and position but does not start playing by itself.
- Spotify / Apple Music songs cannot play inside this player.
- assets/ipod.js is in the sw.js list; bump the cache name and build number together when releasing.
