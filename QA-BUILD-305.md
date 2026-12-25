# Build 305 — public integration QA checkpoint (December 25, 2026)


## Build 305 — public GitHub integration checkpoint (December 25, 2026)
Derived from public `integration-current` Build 304, commit `2d11a63b77609d52e6ff9feead36e0920ce396e4`. Location-aware gear recovery guidance and Caleb’s SMO 2.0 indoor detour parity only; no save-key, reward, art, audio, or production-site changes. Public GitHub milestone authorized by the owner; the separate integration Site has not been republished by this checkpoint. Port forward from this commit if the Site needs these repairs, retaining any newer work. See QA.md and the three exploratory tests.


### Build 305 — public GitHub QA checkpoint
- Provide location-aware missing-gear help at Jake’s (SMO 2.0), other mountain areas (locker or ski shop), and approved changing locations (Bag), including NPC ride invitations and Handle Tow. Restrictions unchanged.
- Caleb now waits at the agreed mogul trail when Blake detours into SMO 2.0, just as at the Lower Village Ski Shop. Existing save fields and quest rewards unchanged.
- Preserve Build 304’s connected victories, Cam save rollback and iPod labels. Refresh game mirrors and service-worker cache; include three reproducible exploratory regression suites.


## Build 305 — public integration regression checkpoint (December 25)
- Build 304 reproduced both defects in isolated source-based tests: Jake’s missing-gear advice did not identify nearby SMO 2.0; entering SMO while Caleb followed left him in the following state. After repair, both targeted tests pass, including indoor/outdoor restrictions, NPC invitations, Handle Tow, both selected mogul trails and save/reload. No design approval needed; no gear restrictions or rewards changed.
- Concurrent Caleb/Ollie outing test passes: authenticated join, tag win, save failure rollback, successful retry, duplicate-bank rejection and reload. This is a controlled fixture, not a full manually played victory.
- Targeted test batch: 23 Node-based suites passed; one additional browser-only menu save suite could not launch because Chromium was unavailable. Includes connected child-to-host victories, Cam retry, all 83 iPod label checks, lift and quest/save regressions. These are automated tests in the isolated checkout with exact Build 304 changed runtime files, not physical iPhone testing. Main game mirrors match. No user save or original production site was modified. Physical Safari controls/audio and full human completion remain unverified.


## Public GitHub Build 305 — December 25
Owner authorized the public integration-current update. Based on Build 304; preserves existing quest and iPod fixes, adds location-aware gear guidance and Caleb indoor detour at SMO 2.0. See CHANGELOG and QA for exact scope and regression status. Canonical Site deployment separate; do not overwrite newer Site work or main. No media, credentials or personal saves added.
