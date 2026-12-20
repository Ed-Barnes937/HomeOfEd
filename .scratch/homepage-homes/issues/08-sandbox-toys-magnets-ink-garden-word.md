# 08 - Sandbox toys: fridge magnets, espy, karesansui, WOTD

Status: done (PR #265, merged into homepage-homes)
Blocked by: 06
Model: Opus
Gate: screenshots match toy-a.html for these toys
Prototype: toy-a.html (magnets, espy, karesansui, WOTD sections)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Four toys to the contract from ticket 06, each matching its prototype drawing and poke.

- **fridge magnets**: letter magnets that can be nudged or dragged.
- **espy**: the ink blot with eyes that wakes when poked.
- **karesansui**: the disc that draws a raked bed as it rolls.
- **WOTD**: the word of the day typing itself out. Its interval clock is skipped under reduced motion.

## Acceptance

- [ ] iwft: poking each toy changes its state.
- [ ] Reduced motion: each draws one settled frame and schedules nothing, the typewriter included.
- [ ] Each is absent when switched off.
- [ ] Screenshots at the four views beside the prototype's.
