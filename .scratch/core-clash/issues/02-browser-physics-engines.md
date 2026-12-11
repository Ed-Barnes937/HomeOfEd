# Browser 2D physics engine options

Type: research
Status: resolved
Blocked by: none

## Question

Which 2D physics engines are credible for hundreds to low thousands of fast-moving circles plus static and kinematic parts in a browser on a 2015 Intel MacBook Air in Chrome? Compare Matter.js, Planck.js, Rapier (WASM, with and without SIMD), Box2D v3 WASM builds, and a purpose-built circle-only solver with a spatial grid. For each: published or reproducible performance evidence, determinism guarantees (same machine, cross machine), continuous collision for fast shots, sensors and collision layers, kinematic bodies such as spinners, running headless in Node and in a Web Worker, bundle size, maintenance health, licence.

## Answer

Full findings, with harness scripts in the appendices: `.scratch/core-clash/research/02-browser-physics-engines.md` (local, not committed).

**Shortlist for the bake-off** (no winner picked; each has a "must prove" list
in the file):

1. box2d3-wasm 6.0.0 (Box2D 3.2), compat and SIMD-plus-threads flavours.
2. Rapier 0.21 (simd-compat and deterministic-compat builds).
3. A purpose-built circle solver.
4. Matter.js 0.20, as the "is the prototype's engine enough" control.

Dropped: Planck.js, phaser-box2d and older Box2D v2 ports.

**Evidence.** No independent benchmark exists at this body count or on 2015
Intel hardware. The researcher's own harness ran in Node on an Apple M3 Pro, so
it is relative evidence only:

- Physics step for 1500 marbles: Box2D-WASM 0.7 to 1.3 ms, Rapier 5.1, Matter
  5.0, phaser-box2d 21, Planck 97. At 2500 shots: Box2D 2.6 to 4.2 ms, Rapier
  14 to 16.
- The JS boundary costs Box2D about as much again (3 to 4 ms at 2500 shots to
  read positions and rewrite velocities through embind); Rapier's was 0.7 ms.
  Custom typed-array glue would be needed to remove it.
- Tunnelling: Matter has no continuous collision. With thin test walls every
  Matter shot escaped the arena; Rapier, Box2D and Planck lost none.
- Determinism on one machine: every engine repeated itself exactly. Across
  machines it is a documented feature only of Box2D 3.1+ and Rapier's
  deterministic build, and is unverified here. Replays and shared maps must
  record the engine version.
- Platform: the Air's Chrome (150 at most) has WASM SIMD and threads. Threads
  need COOP/COEP; box2d3-wasm has no SIMD-without-threads build and falls back
  to scalar without isolation.
- Size (gzip): Rapier 0.91 MB, box2d3-wasm 0.21 MB, Matter 26 KB.
- Maintenance: box2d3-wasm has two maintainers over a one-author upstream;
  Rapier ships breaking releases every month or two; Matter has had no release
  in 30 months.

**Gaps the bake-off must close.** Nothing was measured on the Air, in a
browser or in a worker. The test scene had no sensors, team layers, block
destruction or long soak. The circle-solver sketch was naive (5.6 to 8 ms at
1500 marbles, some shots escaped), so the ceiling of a careful one is unknown.
