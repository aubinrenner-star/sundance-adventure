# Build 51 — consistent trail junction prompts
User asked that all choice points be indicated, explicitly Center Aisle → Lower Stampede → Ray’s Run. This UI-only patch preserves Build 50 geometry, histories, rewards and saves while separate historical rerouting audit remains under review.
- All 35 differently named automatic edges use the existing trail marker and compact one-option CONTINUE TRAIL selection, with destination difficulty and no timeout. Confirm with A or touch, B continues the same route. Waiting for a one-option prompt does not reduce speed bonus. Truly branching pickers retain timing; same-name subdivisions remain seamless. Physical Bear Claw split has marker and steering hint, not an artificial menu.
- Long labels wrap instead of clipping. Trigger survives crossing after a trick; clear held inputs on opening.
- New real frame-loop tests cover all 51 paths and 35 automatic merge prompts, label/difficulty, and existing integration regressions.
