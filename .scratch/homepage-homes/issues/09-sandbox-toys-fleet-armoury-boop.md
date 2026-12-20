# 09 - Sandbox toys: Fleet, Armoury, boop

Status: done (PR #266, merged into homepage-homes)
Blocked by: 06
Model: Opus
Gate: screenshots match toy-a.html for these toys
Prototype: toy-a.html (fleet, armoury, boop sections)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Three toys to the contract from ticket 06.

- **Fleet**: planets that send fleets between each other; a poke launches one.
- **Armoury**: the sword and the wand; a poke throws a spark burst from the gem.
- **boop**: the row of cells with a playhead; a poke toggles a cell. The prototype's blip sound is a lead's call under the standing orders: only after a user gesture, never under reduced motion.

## Acceptance

- [ ] iwft: poking each toy changes its state.
- [ ] Reduced motion: one settled frame each, nothing scheduled, no sound.
- [ ] Each is absent when switched off.
- [ ] Screenshots at the four views beside the prototype's.
