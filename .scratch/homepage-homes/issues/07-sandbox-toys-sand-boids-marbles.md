# 07 - Sandbox toys: Silt sand, Boids, boing cannon

Status: done (PR #267, merged into homepage-homes)
Blocked by: 06
Model: Opus
Gate: screenshots match toy-a.html for these toys
Prototype: toy-a.html (sand, boids, marbles sections)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The three toys that share the world, to the toy contract from ticket 06.

- **Silt**: a spout pours sand that piles on the wordmark's letters and the floor; a poke pours at the pointer.
- **Boids**: a flock that follows the pointer and steers round solid pixels; a poke scatters it.
- **boing**: a cannon that fires marbles which bounce off the letters, the sand and each other; a poke fires.
- The sand grid is the shared world: marbles and boids read it. Keep the simulation steps as pure functions over typed arrays, unit-tested.
- Each is absent, and costs nothing per frame, when switched off. Marbles and boids behave sensibly with Silt off.

## Acceptance

- [ ] Unit tests: sand falls, piles and settles on a solid cell; a marble rests on sand and on a letter; boids turn from a solid cell.
- [ ] iwft: poking each toy changes its state; each toy's label link is unchanged from ticket 06.
- [ ] Reduced motion: each draws a settled frame (some sand already piled, a few marbles at rest).
- [ ] Frame time on the stage at 1440x800 with all three running stays inside a 60fps budget in headless Chromium with the real GPU; say the measured figure in the report.
- [ ] Screenshots at the four views beside the prototype's.
