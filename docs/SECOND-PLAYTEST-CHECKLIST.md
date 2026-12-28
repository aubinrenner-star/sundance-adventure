# Sundance — second playtest fixes checklist

Started December 28, 2026. Functional bug fixes take priority over new features; dialogue corrections in this list can be implemented while Aubin reviews character trees independently. Do not publish without separate approval. This list is additive; retain every subcondition. Items are pending until implemented and tested.

## 1. Car keys — lost-and-found instead of resale (pending; do not implement yet)
- [ ] Prevent shops, including Ski Shop, from buying the found car keys for coins. No sale payout or accidental disposal as ordinary merchandise.
- [ ] If Blake tries to sell or hand over the keys at the Ski Shop counter, the clerk refuses to purchase someone else's keys and offers a choice: keep them, or leave them in Lost and Found.
- [ ] If Blake chooses Lost and Found, transfer the actual keys from his Bag to persistent lost-and-found storage; don't consume or duplicate the keys. Keeping them retains the existing direct-return route.
- [ ] If Blake later talks to the Flathead summit liftie who lost his car keys, recognize the keys' possible location. If surrendered to Lost and Found, allow him to return to the Ski Shop, explain that they belong to a liftie, and ask to take them back to return them.
- [ ] The clerk gives the exact keys back once; Blake can return them to the correct liftie using the Bag handoff. Preserve early discovery, direct handoff without Lost and Found, repeat-search prevention, rollback on failed save, old-save migration and reward exactly once. Test both branches and cancel/reload behavior.
- [ ] Improve the current one-granola-bar reward: reward amount/item not yet chosen. Keep the existing reward until Aubin decides; do not invent a new payout.

- [ ] OPTIONAL DESIGN IDEA (not approved yet): after returning the keys, the liftie may mention he's hungry from the long shift. Blake could offer food from the Bag and earn an extra one-time reward. Decide the dialogue, accepted food, reward and whether it should be tied to the key handoff before implementing. Declining must not block the key return.

Reported during live iPhone playtesting; price/sell behavior needs reproduction during the next repair batch. This entry records requirements only, not an implemented fix.
