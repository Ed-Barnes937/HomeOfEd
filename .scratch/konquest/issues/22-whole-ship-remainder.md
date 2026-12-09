# 22: Whole ships after an attack

**What to build:** Ed's answer (decisions.md, "Ed's for-ed answers, 2026-12-08"). Combat runs on the fractional internal count, so after a capture the shown remainder can be one less than the child's sum (shown 5, really 5.5; 7 arrive; 1 left, not 2). When a fleet arrives at a planet, snap the planet's count to the whole ships it shows before combat, so the shown sums always add up. Who wins already matches the shown counts; that stays.

**Blocked by:** None

**Status:** done (merged into konquest-clone, 2026-12-08)

- [ ] Unit (core): a planet showing 5 (internally 5.5) hit by 7 is captured with 2 left; reinforcing it with 3 shows 8
- [ ] Unit: the outcome still matches the shown counts on ties and near-ties
- [ ] Existing level win tests (scripted players) still pass
