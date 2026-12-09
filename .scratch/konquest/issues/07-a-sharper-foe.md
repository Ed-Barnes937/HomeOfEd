# 07: A sharper foe

**What to build:** The foe gets the full set of foe settings so later levels can be harder: it only sends picks its level's cut allows, it targets nearest, weakest or takeable planets, it can reinforce planets under threat, and a "just enough" foe sends the smallest allowed k/n that takes its target. No search or lookahead.

**Blocked by:** 03, 05

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Unit: a simple foe's share is rounded to the nearest pick the cut allows (thirds included)
- [ ] Unit: each targeting rule picks the expected planet on a fixed board
- [ ] Unit: a just-enough foe sends the smallest allowed pick that takes the target
- [ ] Unit: a reinforcing foe moves ships to a planet with an incoming fleet that would take it
- [ ] Foe presets exist for gentle through toughest, ready for levels and the sandbox
