# Build 79 — economy audit and safe exits

Dec 22 playtest. Audited the live Build 77 source, not the older item/dialogue drafts. Existing named saves, equipment, funds and rewards are unchanged.

## Sources and sinks
- Two parking coins, 1 check-in, 5 Aubin book, 1 cocoa-quest coin, 1 first solo lesson: 10 early coins with all these tasks; optional found pole and mitten sell for 3 more. Starter gear one-time liquidation; buyback at same price. Purchased gear resells at half actual basis, no loop profit.
- Snowboarding routes: all 26 unique route entries currently explicitly cap at 3 coins. Actual collection requires contact and a complete living run. Keep this; parent now respects the route-specific cap (bounded at 5) rather than silently hard-clamping all future courses to three. 3-coin maxima are not guaranteed. At 3 coins/ride the 24-coin splitboard takes 8 runs, and at 1–2/ride 12–24 runs. No currency on abandoned/rescued runs.
- Lessons: previously n × gate count, up to 100 for 4 students × 25 gates. First lesson still earns n. Thereafter exact pay = min(actual distinct student/gate hits, n + floor(n × successful-hit ratio) + min(3, floor(level/3))). Maximum paid advanced group 11, solo 5, zero if no gates. Quote, live HUD, and payout use same calculation. First solo 1, first four-student group 4, tested 3-student 6/9 gate-hit repeat 5, level 3 perfect group 9, max tier 23 perfect group 11. Group reward still worthwhile; no retroactive clawback.
- Sun Dollars: 3 hidden + 26 distinct route awards (once per route target, not every repeat). Theoretical 29 before prototype integration, not all stars guaranteed to be earned. Current redemption 2 treat / 5 drink / 10 meal / 15 day pass. Keep these as finite rare distinct currency. Day Pass 100 coins, discount Buddy Pass corrected from 100 to 50; staff pass still free. The current outing day does not roll over; no retroactive expiration.
- Hike records +1 coin, independently carry vs touring; no ties, no quit. Nachos +1 coin record. Ski Utah and Snow Cannon +1 Sun Dollar record (not connected to main wallet yet); Snow Cannon checkpoints do not duplicate score. Pipeline playtest 24 spaced opportunities, typical 4 before health; when integrating cap at 3 spendable coins, not 24. Decide reward milestones and pass through master validation only when integrating minigames. Do not import prototype demo wallets.

## Existing prices/real boosts — retain for now
| Item | Coins | Effect |
|---|---:|---|
| Pocket wax | 3 | +10% speed next run; consumed |
| Ski poles | 5 | Optional, future skiing effect |
| First aid | 6 | 3 uses, up to 2 hearts each; free patrol/yurt still available |
| Riding gloves | 6 | +25% coin grab radius |
| Ski goggles | 8 | +10% reaction window |
| Ski boots | 8 | Enables skis |
| Ski helmet | 10 | -20% recovery time |
| Snowboard bindings | 10 | +100ms trick selection |
| Snow pants | 10 | -20% wipeout score penalty, not health |
| Snowboard boots | 10 | +15% air height, +5% air points |
| Insulated jacket | 12 | +10% acceleration |
| Skis | 12 | Enables skiing with boots |
| All-mountain board | 14 | +10% trick points |
| Avalanche kit | 14 | Future backcountry quest; Cam may give one |
| Skis + boots | 18 | Bundle vs 20 separately |
| Splitboard | 24 | Easier/faster rhythm uphill |
| Creekside cookie/cocoa/hot dog/beer | 2/3/5/5 | Food/gift inventory; cocoa can be gifted |

Eight core snowboard upgrades total 80 coins; complete regular catalog 146. Most food is currently flavor or gifts, not a usable stat sink; do not add healing as Aubin approved health recovery only from patrol/first aid.

## Future shop proposal, not yet implemented
General Store exterior exists but only free cocoa emergency tin works. Suggested small repeatable purchases: hand warmers 2–3 (future cold/rest boost), socks 5 (cosmetic), beanies 5–8 (cosmetic), postcards 2–3, thermos 10–12 (future hiking convenience), playing cards 6 (future cabin card game), camera 18–25 (photo quests), collectible pin 10. Price only after art/actual usable effects approved. Keep inexpensive baseline gear and add a meaningful premium tier rather than inflating every item: premium helmet 24–28 (30% recovery time reduction), clear goggles 22–26 (+18% reaction time), precision bindings 28–32 (+180ms), high-performance boots 28–32 (+25% air, +8% air points), park twin 40–45 (future park bonuses), premium all-mountain board 38–45 (+18% trick points). One equipped item per slot; don't multiply bonuses across items or make paid gear mandatory. Additional optional quests and long-term cosmetics are good sinks.

## Exit safety
MENU Leave in standalone Pipeline, Nachos, Ski Utah, Cannon, Boot Hill and both hikes; where B has gameplay meaning it does not unexpectedly exit. Results B leaves where appropriate; prototypes return to their own intro/cabin/base preview, never modify the master wallet. Cannon retains checkpoint. In master: voluntary downhill and Boot Hill leave to precise origin; unfinished Mandan quits return to hike origin without banking partial score; completed results can leave to reached junction. Hike turnback and signed routes preserved. Unfinished lessons return to origin (legacy fallback lineup), no payout. Caught/escaped Boot Hill returns to Ray's Base; health zero rescue completes and restores five hearts. Pipeline rescue preview no longer offers instant replay; future master integration must require physically taking the lifts back. 

## Future trick art pass (Aubin approved direction, explicitly deferred)
Every standard run’s four-trick preparation picker should use Pipeline’s live pose preview when browsing/choosing a trick. Reuse the equipped player’s actual outfit layers. Build new tricks once as shared data and pose/animation assets; static handstand pose for handstand, actual rotational/twirl animation for spins, other movements use distinct appropriate pose/sequence. Reuse the tricks in regular downhill, Pipeline, and applicable terrain-park features. Do not implement this art pass now. Pipeline playtest approved in principle; rescue exit fixed before integration. 
