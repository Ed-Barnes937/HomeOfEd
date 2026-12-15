# 40 - Starters and the balance harness

**What to build:** The other two starters are authored, and a harness plays many seeded matches headless to
catch side bias and stalls. See [the harness ticket](22-balance-and-fairness-harness.md).

**Blocked by:** 28 (Spinner, bumper and part settings), 37 (The shelf)

**Status:** ready-for-agent

- [ ] A doubler-loop starter and a fortress-of-blocks starter join the shelf, mirrored with twins linked
- [ ] The plain starter is tuned so a match typically ends in about a minute at 1x; the tuning numbers aim at 2 to 3 minutes for a typical match
- [ ] The harness is a thin loop over the headless runner: one map over a list of seeds, collecting rankings
- [ ] CI plays each starter over 200 fixed seeds and fails if either side wins more than 60% or more than 5% stall
- [ ] A stall is a match reaching the step cap of 10 minutes at 1x; the cap lives in the harness only
- [ ] A by-hand command takes any map (a starter or a map file) and a seed count and prints side A, side B, tie and stall, the shortest, middle and longest match, and the same with the builds swapped across the arena
- [ ] A tie is never split between the sides
- [ ] The app shows no fairness figure anywhere

**Notes:** If a starter fails the 60% mark, look for a left/right bug in the engine first. Swap the seed list only if none is found. Any retune's before and after numbers go in the change's description.
