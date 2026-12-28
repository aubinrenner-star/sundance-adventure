# Coffee counter parity — isolated Build 351 review

## Changes

- Deli and Bearclaw already sold the shared Coffee item (`deli_coffee`) for **2 regular coins**. Creekside now sells the exact same item and price. Existing menus/prices for other foods are unchanged.
- All three menus use the established Coffee sprite, shared Bag count, drink/heal/sip animation, adult sharing, Coffee with Tom, Baileys cup, and reusable thermos fill/spike/drink. Separate flask/liquor mechanics and child guarding remain unchanged.
- The Deli's existing 1 Sun Dollar Coffee keeps that cost and now uses the correct Coffee icon rather than cocoa. No new Sun Dollar rewards or currency changes.
- Coffee from Bearclaw bought during Kasey's active rumor is tagged in the shared stack via persisted sparse cup offsets. Cups are consumed oldest-first; a thermos carries its own source. Deli or Creekside coffee cannot complete Bearclaw's rumor merely because another eligible cup exists in the Bag/thermos. Only actual use of an eligible Bearclaw coffee completes the existing rumor. Tossing, selling the thermos, cancellation, failed saves and repeated confirmation cannot create false progress.
- Legacy untagged coffee quantities, owned thermoses and completed investigation flags are retained. A cup from an older save with unknown origin is not fabricated as evidence; the player can buy a fresh Bearclaw cup. No save keys are removed. The existing `kaseyQuest.cups` count is reconciled to source tags when coffee state changes.
- No build/cache bump in this isolated patch. On final integration refresh the host script query for `bearclaw-market-v87.js` and shared SW cache name along with the release build. No new assets necessary.

## Verification

`tests/coffee-three-counters.cjs` drives the actual game host's nearest NPC, menu, inspect, buy and Bag item actions at each counter. Tests cash balance, icon, cancellation, not enough coins, storage failure, stale confirmation, reload; plain/ Baileys coffee, thermos plain/spiked, adult sharing, Tom cup/thermos; mixed origins, discarding eligible cup, legacy save and Deli Sun Dollar reward. Existing Deli and Bearclaw suites also exercise physical entrances/walks, UI and exit. No physical iPhone or audio-by-ear test.
