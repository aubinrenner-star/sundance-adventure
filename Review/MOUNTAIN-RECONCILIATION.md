# Mountain reconciliation — 2026-12-23
Source: isolated copy of Astra's verified Build 173 checkpoint, not production.
No GitHub access or publication required.

## Reproduced defect and repair
A Midway save with coordinates (180,35), inside the station obstacle, was restored without recovery. Twenty cycles of attempting ordinary movement in every direction left Blake at the exact same invalid location. Midway is a special scene, not included in the ordinary SUNDANCE_HUBS data; restoreLocation previously recovered only mountainHub(q.area) entries.
In dist/index.html, use `if((mountainHub(q.area)||q.area==='midway')&&!valid(player.x,player.y))` instead of `if(mountainHub(q.area)&&!valid(player.x,player.y))`. This uses existing safe hubPoint('midway') and writes corrected save. The integration owner must mirror it to entry variants preserving the fresh-session flag.
`node tests/mountain-save-recovery.cjs`: PASS five scenarios (inside terminal, out-of-bounds, valid Midway arrival, invalid Red/Jake); safe recovery, no change to valid location, saved coordinates, repeat reload and normal movement.

## QA
`bash scripts/check.sh` on the original baseline: 76/76 files, exit 0; stdout mountain-baseline.log. 342 frame-driven descent variants and 43 unique signed automatic merges; exact Jake/Maverick optional terrain park gate + resumed path; Red/Jake timed auto-arrival, Ray/Flathead choices, low-health start-only warnings, safe lift/shuttle routes and companion cases. This command started before new files were added; it does not certify entire integrated Build174.
`node tests/mountain-return-reachability.cjs`: PASS 21 distinct authored landing/spawn coordinates, 124 collision-aware actual movement path replays from those entrances toward nearest() targets; route signs, lifties, shuttle, patrol, cabin/deck, map and hiking. Uses mocked Node UI but actual move(), valid(), nearest(), door logic. Not a claim of browser rendering or iPhone Safari.
`node Review/east-routes.cjs`: PASS all nine east-branch graph checks, no duplicate route needed. Hill's Headwall, Freddie's, Holman's Hollow, Snow Stake, No Excuse, Cassidy's Traverse, QuickDraw, Hawkeye, Last Chance. The counts overlap and must not be summed. Baseline actual RAF trail-junctions test exercises branching paths to destinations.

## Period geography
Rendered and independently visually reviewed the user-provided official winter map PDF 2017–18, Drive https://drive.google.com/file/d/1pkh979DTCk4U83BGsgEUpQIxvcoXPwv8/view on 2026-12-23. Named eastern routes, original Red's, Ray's and Flathead lifts are preserved. Midway's historical mapped green Outlaw path approaches/intersects west of Ray's, Stampede to the east, so code's existing left Outlaw/right Stampede remains intact despite older note saying only Stampede/Center Aisle; ask Aubin if she intended to remove old Outlaw based on lived experience.
No-Cigar is absent from Build 173 route assets/labels and not labeled in period PDF. Current official mountain report https://www.sundanceresort.com/mountain-report lists Close But No Cigar as a run, but that is modern evidence only. Do not add a speculative modern route to historical graph; get confirmation of remembered cat-track location. No major terrain redesign undertaken.

## Limitations / next actions
Agent lacked exposed browser controls. Desktop/mobile rendered gameplay and physical phone QA not performed by this agent. Parent is handling isolated preview QA. Additional tests for real iframe Pipeline ride on eastern trajectories, full physical-input sessions from fresh save, and visual sign legibility remain worthwhile.
