# 18 - Toy box: the dark-mode torch and the dark look

Status: done (PR #281, merged into homepage-homes)
Blocked by: 15, 16, 17
Model: Opus
Gate: iwft green; dark screenshots at both sizes, torch on and off, against shelf-b.html
Prototype: shelf-b.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The dark half of the Toy box finish. Split by the orchestrator (2026-12-20): phone labels are ticket 29, hover reactions are ticket 28, and the whole-home look at four views is ticket 20's.

- **Torch**: in dark mode the room is dark and a torch beam follows the pointer or finger, as in the prototype, with its on and off control. With the torch off, and under reduced motion, the room is evenly lit enough to read every label. A keyboard user is never left in the dark: a focused toy is lit.
- The prototype's dark vignette, which ticket 14 left out (its plain dark mode is the torch-off room).
- The torch against the chrome: the top-left chrome is z 6 and a lifted toy z 5 (ticket 15); the toggle, hint and shell corner stay readable and usable in the dark.
- Tag and label ink at 4.5:1 in both themes, including the "HEIG - soon" tag (`#8a7d70` is about 3.7:1 light, 3.1:1 dark).
- The first two seconds match the prototype.

## Acceptance

- [ ] iwft: in dark mode the beam follows the pointer; a toy focused by keyboard is visible; under reduced motion the room is evenly lit.
- [ ] Label text meets 4.5:1 contrast in dark mode with the torch off.
- [ ] Dark screenshots at 1440x800 and 390x844, torch on and off, beside the prototype's.

Do not edit toy drawings (ticket 28) or the layout function and label sizes (ticket 29); both run in parallel.
