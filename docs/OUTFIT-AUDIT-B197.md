# Equipment fidelity audit — Build 197 private preview
User-approved goal: preserve the equipped outfit on every player-rendering surface, including all tricks and minigames. This audit includes the active game and current approved/review minigames; obsolete prototypes are not part of the production player flow.

| Surface | Prior state | This build / evidence |
|---|---|---|
| World walk, wardrobe, lift chair, base lesson, ski and snowboard movement | Shared sprite atlas used selected equipment | Preserved; verify actual atlas composites and world host tests. |
| Drink animations | Gear-aware sleeve/hand overlays | Preserved. |
| Mandan rhythm hike and RJ rescue | Host composed equipped sprites | Preserved. |
| Regular downhill | Existing action palettes and helmets/goggles; bindings missing, splitboard seam missing | 12 registered overlays across 6 action frames; approved forward stance used for A hop. All 10 existing palette choices affect each pose; one option changed at a time. |
| Tame Dog / Penguin | 80px registered layers | Preserved existing equipment compositor. |
| 360 / 2160 | Hard-coded PNGs in downhill/Park/Pipeline | Shared 80px spin layers, 15 alternate equipment options individually tested against both actual native PNGs. Default art preserved. |
| Terrain Park | Rear composition; picker bypassed composition, spin assets fixed | Picker now uses the equipped rear frame; new spin composition. All 13 rear pose actual PNG tests pass. |
| Pipeline | Parent passed frame data, child could render fixed art while decoded | Atomic 13 frame handoff before controls/start. Actual authenticated handoff, picker & animation tests. |
| Ollie Simon | Fixed approved snowboard sprite | Existing default sprite kept, equipped alternatives drawn via shared atlas; no goal/rules/pose design change. |
| Rob Race, Boot Hill, Snow Cannon | Fixed avatar | Authorized parent equipment snapshot, shared equipped atlas. |
| Ski Utah and Deli standalone | Fixed avatar | Read-only local equipment snapshot and same atlas; no save changes. |
| Carve Runner | Fixed 4 rear PNGs | Exact matching Park assets composed using shared rear outfit layers; actual PNG test confirms all 4. |
| Avalanche | Fixed downhill PNG | Exact default art retained; alternate outfit uses shared atlas (slightly different pose; exact alternate Avalanche front-action geometry remains possible improvement). |
| Gin, Nacho, Rental Sort, Snowcat | Cards/food/gear/vehicle gameplay has no Blake avatar | No outfit necessary. |
| Old Kelsie duel/spray, Mandan maze, Tame Dog practice labs and old terrain comparison mode | Obsolete review variants | Not treated as active gameplay. |

Known limitations: No new approved bare-body variants were created for specialized trick PNGs when wardrobe allows intentionally unequipped jacket, pants, boots or gloves; default underlying clothes can remain visible in those frames. Some hidden or very small binding details in rear Park art are not visible (default and upgraded binding layers for rear downhill are transparent). Ski-only gear is rendered by existing ski movement atlas, not by snowboard trick art. Existing snowboard trick eligibility is unchanged. A physical iPhone run, and full quest-to-quest visual traversal, are still unverified. The next targeted task should create proper bare/partial variants and precise rear binding overlays without modifying approved poses. Do not call this universal per-pixel completion yet.

Test evidence: actual PNG composite checks in arcade-outfit.cjs, carve-avatar.cjs, spin-outfit.cjs, park-outfit.cjs; authenticated pipeline-outfit-handoff.cjs; existing targeted engine and host tests. Private browser smoke confirms Build 197 title/menu, Carve Runner launch and hold Down, Avalanche start and Down input. No physical phone claim.
