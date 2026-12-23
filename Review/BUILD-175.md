# Build 175 — save-link safety and Flathead consistency
December 23, 2026. Base: integration-current 2ac18c3fbd663c42d32cba48e2a13f415146c75a / canonical Site Build 174, Site version 1.

## Reproduced issues
- Old published Creekside, Opening, Ski School, and Ride HTML entry files shipped an old game script with explicitNewGame=true and the same save keys as the current build. Desktop Chrome with an isolated dummy 37-coin save, ready flag and pass: opening Creekside-v13 cleared all three active values. It wrote a single legacy backup, not the current robust recovery system.
- Flathead lift displayed the Ray’s Lift footer while riding and stopped at a needless Get off here prompt at the terminal. Both observed in actual Chrome from an isolated staffed Flathead Lower fixture.

## Repairs
- All four old HTML entries now redirect directly to canonical index.html?build=175 without forwarding query flags. They no longer run game or storage logic; the service worker redirects legacy navigations before fetching cached old pages. Current intentional New Game path retains its existing recovery system.
- Flathead footer names its actual lift; at terminal the arriving animation dwells then unloads automatically, matching Red’s and Jake’s. Existing Ray’s continuation choice remains.
- Preserved current entry mirrors and explicit fresh-game flag, bumped cache and build together. New regression tests check four aliases and mocked offline service-worker navigation; expanded lift tests verify safe coordinates, companion state, menu, skip inputs and reload. The historical destructive demo is retained in Git history, not executable at the old URL.

## Evidence
In actual desktop Chrome, seeded dummy 37 coins, pass and ready; opened old Creekside in 174 and confirmed all were removed. After 175, Creekside and Opening with stale fresh=1 both landed on Build 175 and left all three values intact. In Chrome, interacted with Flathead Lower sign, boarded, verified correct footer, pressed A to skip, saw Flathead Upper arrival animation then automatic spawn on walkable Upper Station. No physical iPhone or complete east-trail manual pass; additional routes remain covered by previously documented tests. An already-offline device running an old service worker must reconnect and refresh the canonical page to install this protection; prior overwritten saves are not automatically reconstructed. Recovery may contain an earlier backup but this fix is prevention.

## Release verification
82/82 Node test files passed (bash scripts/check.sh, exit 0), including all earlier route simulations, new legacy-link safety and extended Flathead regression tests. Canonical private Site version 2 published successfully; release source 5fb1613ad6c268fbb1ecd38ea803dc40a8267449. Only the existing integration Site was updated. Keep current Site link; refresh online to activate the new service-worker protections.
