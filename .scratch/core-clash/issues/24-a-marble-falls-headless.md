# 24 - A marble falls, headless

**What to build:** The first thin path through the engine. A hand-built map with a dropper, some pegs and a
wall runs with no canvas and no sound: the dropper releases marbles at its fixed rate, they
tumble through the pegs, fall off the bottom and are lost, and one that sits still fades away.
The headless runner takes a map and a seed and steps as fast as the processor allows.

This ticket sets the engine's shape for everything after it: Box2D v3 (single-threaded WASM
build) hidden inside the engine, the seeded generator, "step once", marbles with identity,
value, side and the dropper each started from, the marble layer and shot layer, the per-step
list of moments and the snapshot, and part kinds as one file each that speak only the engine's
words. See the spec's "Pieces and the seam" and "Determinism" sections and
[the engine and mode seam](09-engine-and-mode-seam.md).

**Blocked by:** 23 (App shell)

**Status:** ready-for-agent

- [ ] The headless runner plays a map and a seed for a given number of steps and returns moments, a snapshot and a fingerprint
- [ ] Dropper, peg and wall exist as part kinds in the shared parts box, one file each; no part or test touches Box2D directly
- [ ] A dropper releases at its own fixed rate, counted in steps; marbles keep one physical size
- [ ] A marble off the bottom is lost; a marble still for the set number of steps fades
- [ ] The engine enforces the marble and part caps
- [ ] A fingerprint covers every body, marble and the generator, and can be taken every few hundred steps and at the end
- [ ] The same map and seed played twice give equal fingerprints at every checkpoint; a different seed gives a different match
- [ ] A lint rule on the engine, parts and modes folders bars `Math.random`, the clock and dates, and `Math.sin`, `cos`, `pow` and the like, with a fixture proving it fires
- [ ] Parts and marbles are walked in a fixed order
- [ ] An ADR records the stack choice (Box2D with shots in our own code, WebGL2, main thread, the measured bar) and another the determinism promise and what it forbids

**Notes:** Positions in a map are whole counts of grid, turn and size steps. The grid size is this ticket's call; record it in the app's README. The full map format arrives with ticket 36; here a map is whatever minimal shape the runner needs, kept compatible with that.
