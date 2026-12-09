# 03: The foe arrives (level 2)

**What to build:** Level 2 brings a slow foe. The child can now lose, and a result screen offers one-tap retry (the journey's way back comes in 08).

The foe is a rule-based brain inside the core, configured by foe settings: think interval with seeded jitter, the fewest ships to act, share to send, targeting (nearest for now). It sends from its planets like the prototype's simple foe. Win when the foe has no planets and no fleets; lose when you have none. Several fleets arriving at one planet settle in arrival order.

**Blocked by:** 02

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Unit: the foe acts on its interval and only from planets with at least its fewest ships
- [ ] Unit: won and lost conditions, including fleets still in flight keeping a side alive
- [ ] Unit: arrival order when several fleets land on one planet in the same step
- [ ] Level 2 data: halves, ships readout, a slow foe
- [ ] iwft: a loss shows the result screen and retry restarts the level
- [ ] iwft: a win against the foe shows the win state
- [ ] Foe fleets show a ship count only
