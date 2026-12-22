# Bearclaw Nacho Stacking — standalone demo

**Entry:** `dist/nacho/index.html`. Standalone site path `/nacho/`; master game unaffected. From checkout run `node tests/nacho.cjs`.

Controls: A start/retry; hold Left/Right to move the basket; release to stop. MENU pauses and presents physical D-pad/A Resume / Start over / Instructions; B cancels menu. No screen-click selection. Catch ingredients by positioning the current top under the actual falling piece. Three missed toppings end a round. A restarts with a fresh seeded topping sequence.

Artwork: unchanged approved V3 individual transparent native PNGs and original manifest, with generated alpha masks (threshold 128). Every landing requires at least 9 opaque pixels overlap at observed position AND horizontal aim within 12px. Only then stable placement uses clamped ±5px relative layer offset, limiting cumulative lean to ±11px; actual opaque overlap and a rising top are verified. Catch scoring: 10 base +5 perfect (within 4px) + up to 12 streak bonus; miss resets streak. Pace rises from 82 to capped 205 px/sec; safe reachable randomized spawn range scales with speed to keep high stacks possible. Camera scrolls vertically only when necessary; native sprite art remains crisp. HUD shows score, streak, remaining misses, next ingredient; results show score, personal best, height, time and counts. Best score and height store only in standalone keys; no gear, currency, master save, contact or site changes.

Tests: 90 ordered alpha-contact pairs, every settled layer rises and overlaps, 18 aimed sequential catches incl. high tower and faster pace, lateral misses remain falling, three misses finish, controls/release, MENU freeze/resume and A replay, mocked canvas rendering + local records. Real iPhone browser visual QA not yet performed.

- Version 66: strictly higher personal best awards +1 demo coin with NEW HIGH SCORE banner and original coin icon. Persistent isolated record and wallet; old best and height migrate; ties, lower score and rerenders pay nothing. No main wallet changes.

- Version 69: results express the existing stack rise in fictional inches (12 native pixels/inch), not pixels; no physics or record conversion. A retries, B exits to a Bearclaw Cabin demo placeholder (actual return belongs to future integration). New-record coin has a short pop animation and does not award again.

- APPROVED by Aubin: retain playable demo and approved sprite set; integrate only after interior of Bearclaw Cabin and entry/exit interactions are designed.
