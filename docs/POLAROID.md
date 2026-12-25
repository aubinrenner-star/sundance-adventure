# Polaroid camera and finale album

Base: integration-current f05a178 (Build 285). Not deployed. The BUILD footer label is unchanged; the
service worker cache is now `sundance-phase0-v286-polaroid`. GitHub can lag the private Site, so compare
with the current Site commit before porting.

## Code
- `dist/assets/photo/scenes.js`: backdrop per area id, with outdoor and room fallbacks
- `dist/assets/photo/compositor.js`: 160×120 composition and the Polaroid print (PNG export 1032×936)
- `dist/assets/photo/album.js`: IndexedDB images, small metadata rows in the save, album export/import
- `dist/assets/photo/mode.js`: camera, album, share and slideshow screens; reaches the game only through a host object
- `dist/assets/photo/photo.css`, `dist/assets/audio/sfx/PHOTO-SFX-01_Shutter.wav` (new synthesized sound)
- Hooks in `index.html`, `new-game.html`, `sprite-repair-v14.html`; `sw.js`; `assets/audio/manifest.js`
- Music assets are untouched.

## Demo
Serve `dist` (`cd dist && python3 -m http.server`) and open `/photo-demo.html`. It runs the real game with
saves held in memory and a separately named photo database, so real saves are not read or written.
It is not precached. Delete it if it should not ship.

## Pictures
- Groups use the approved front-facing sprites at their own size. Selfies and portraits double them.
  Larger world art (and the two Silly pieces) is reduced once to the same character scale.
- Selfie camera arm: a placeholder sleeve drawn by code in Blake's jacket colour, until Milo draws the pose.
- Silly: Kelsie (approved grumpy art, includes her board) in selfie, portrait and group; Rob (hiding behind
  the tree) in portrait only, because the art is too wide to share a frame.
- No Smiling option: no approved smile art looks different from the classic sprites.
- Dottie's sprite is supported, but she is not a character in any game area outside the finale, so she is not
  offered as a subject.

## Behaviour to know
- The slideshow plays after the last of the 26 ending pages. Approved wording is unchanged. A on that page
  starts it; B on that page returns to play without it. During the slideshow B skips, and it ends with
  Replay or Keep riding.
- The finale preview shows three sample photos held in memory, not the player's album.
- Photo Album is in the main menu when Blake owns the camera or has photos.
- A photo is kept only for the save that was active when the shutter fired. If it cannot be stored, leaving
  asks for confirmation first. It is not held across a page reload.
- Save All shares five photos at a time.
- The item is named "Polaroid Camera". Same id `gift-camera`, same price (8).
- The regular game backup carries photo details, not the images. Use Export album / Import album.
- Browser storage can be cleared by the browser or the user. Export the album to keep a copy.
- Album limit is 120 photos. Nothing is deleted automatically.
- The audio asset count in `tests/audio-engine.cjs` is raised by one for the shutter sound.
- The separate locker Polaroid is untouched.

## Poses still wanted from Milo
1. Blake selfie with arm extended
2. Camera raise
3. Smiling faces
4. Arm-around poses (people currently stand side by side or overlap)
5. More silly poses
6. Ski-shop rental staff and lesson students as standing sprites, so they can be photo subjects

## Tests
- `node tests/photo.cjs`: pass
- `node tools/photo-browser-check.cjs` (Playwright + Chromium, phone-sized emulation): 33/33

Not tested: a physical iPhone, Safari or WebKit, the real share sheet, audible sound, and audio resuming
after the share sheet closes.

## Existing test suite
On an untouched Build 285 and with this change, the same 31 files in `tests/*.cjs` fail, so nothing newly
fails. Many need `@napi-rs/canvas`, which was not installed, so those areas, including
`finale-scene-browser`, were not checked by the existing suite.

## Build 287 rebase review
- Preserves the Build 287 elapsed-time and Build 286 deliberate exit/resume from credits. Montage is only launched on advancing the final page.
- Approved nine native pose files are retained; wave poses for Kasey/Brett/Rob and arm-around pairs or selfie/raise art only match the approved starter outfit when compatible. Other outfits use the live layer compositor and camera art crop.
- Object / Detail selects nearby named world objects using the actual existing room art, not UI screenshots. Existing cast and available lesson-student art are supported; unimplemented individual staff portraits remain room-detail shots. The camera does not invent characters or scenery. Landscape remains available.
- Unsaved print cannot be lost by jumping to the album; retry storage, share or explicitly discard.
- Browser test could not launch: no usable Chromium binary in this environment. Node VM host and per-save checks supplement the original module tests; physical iPhone share sheet not tested.
