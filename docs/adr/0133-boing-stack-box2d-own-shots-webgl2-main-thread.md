# 0133 - boing: the stack - Box2D v3, shots in our own code, WebGL2, all on the main thread

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [ADR 0134](0134-boing-determinism-promise.md) (the determinism promise),
  `.scratch/core-clash/issues/06-engine-bake-off.md` (the measurements),
  `.scratch/core-clash/issues/05-performance-bar.md` (the bar)

## Context

boing is a marble battle a child builds and watches: up to 300 marbles, 1,500 shots and 500
parts on one arena. It has to run on the kids' MacBook Air, in Safari, often on battery in Low
Power Mode, where Safari draws 30 frames a second and the processor is slower. A bake-off on
that Air (branch `prototype/core-clash-bake-off`, evidence only) compared a home-made circle
solver, Box2D v3, Rapier and Matter.js; Canvas 2D against WebGL2; and physics or drawing in a
worker against everything on the main thread.

## Decision

- **Box2D v3, the single-threaded WASM build** (`box2d3-wasm`, its `compat` entry), holds the
  marbles and the parts. It is hidden inside `apps/boing/src/engine/physics.ts`; nothing outside
  the engine imports it, which a lint rule enforces (ADR 0134). It is the only new runtime
  dependency the engine brings.
- **Shots are not in the physics engine.** They run in our own swept-circle code over a grid of
  shot-layer parts, which cannot tunnel.
- **WebGL2, instanced**, for drawing.
- **Everything on the main thread.** No worker for physics or drawing.
- **A fixed 60 Hz step** drawn with interpolation, so the game looks right at 30 and at 60
  frames a second. The runner spends at most 0.6 of a frame interval (10 to 20 ms) on steps;
  when physics cannot keep up, sim speed gives way before frames do.
- **The bar, as measured:** the stress map holds 30 frames a second in Safari in Low Power Mode
  on the kids' Air, and 60 plugged in, at 1x, 2x and 4x. The chosen stack met it in the
  bake-off, with 4x losing about 1% of sim time.
- **Units.** The engine works in grid steps (see the app README); Box2D sees one grid step as
  0.2 m, so a marble (radius 0.6 grid steps) is 0.12 m, inside Box2D's comfortable range.
  Gravity is 100 grid steps a second squared.

## Alternatives considered

- **Shots as Box2D bodies.** Rejected: with shots in the engine Rapier ran 16 to 22 ms a step
  on the Air and Box2D about 5; our own swept circles cost 0.6 to 1.3 ms.
- **The home-made circle solver.** As fast, but it knows only circles, squashes deep piles by up
  to 7%, has no spin, and we would own it. Later modes need real shapes.
- **Rapier.** Slower than Box2D in every run.
- **Matter.js.** Marbles escaped.
- **Canvas 2D.** Held 30 in Low Power Mode but only 36 to 48 plugged in.
- **Physics in a worker.** Gained no frames and aged the drawn picture by 14 to 20 ms.
- **Drawing in a worker (OffscreenCanvas).** About 10 frames a second in Safari.
- **The threaded Box2D build.** Not measured on the Air, and it needs cross-origin isolation;
  determinism was only shown for the single-threaded build.

## Consequences

- The Box2D WASM file is part of the first load; the engine loads it once and reuses it.
- A Box2D upgrade may change how any match plays; that is allowed across releases (ADR 0134).
- The tripwire and the bench (spec, Performance) guard the bar from here on.

## Addendum: on screen (ticket 25)

- **The on-screen runner owns the clock** (`src/runner/onScreen`). Each frame it adds the
  elapsed time, capped at 100 ms so a hidden tab never races to catch up, and owes one step
  per 1/60 s. The budget is 0.6 of the frame interval, the interval clamped to 1/60 to 1/30 s,
  so 10 to 20 ms. The first owed step of a frame always runs; each further step runs only if
  the time spent plus the last step's cost stays inside the budget. Whole steps still owed
  when the budget runs out are dropped: the match slows down and the frame is drawn on time.
- **Interpolation.** The runner keeps the last two snapshots and draws marbles between them
  by how far the frame is into the next step; a marble new in the later snapshot is drawn
  where it is. Parts do not move yet, so they are drawn as they are.
- **Only the runner reads time.** A lint rule bars the clock from `src/themes`, as a bare
  global and through `window`, `globalThis` or `self`; the clock is injected into the
  runner, so its tests use a fake clock and a fake engine.
- **The renderer** (`src/themes/renderer.ts`) is one WebGL2 program drawing instanced quads
  (centre, size, angle, sprite frame) through a view, in premultiplied alpha. A sprite sheet
  is loaded smooth (mipmapped, linear) or hard (nearest), and each draw blends normally or
  additively. A probe in a real browser proves both (`src/renderer.iwft.tsx`).
- **Baked sprites.** A theme paints its sprites with Canvas 2D once into an atlas, from the
  side colours it is given, so a later ticket can rebake when a colour or the theme changes.
  Each sprite sits in the atlas with a 4 px empty gutter around it, so a sample at its edge
  never picks up a neighbour. Toy box bakes at 40 px per grid step and its backdrop at 10.
- **Toy box is chunky plastic.** Every part and marble is drawn at its true size with an ink
  outline 0.2 grid steps thick (40% of a peg's radius) inside its edge; the neutral parts are
  a cool lilac white so they stand off the warm cream table. Each sprite has four layers:
  shadow, edge (an ink silhouette), side (the darker plastic, inset by the outline) and face.
  Shadows go first, then every part's edges, every part's sides and every part's faces, then
  the same for marbles, so marbles draw above all parts. The raised side is three edge and
  three side instances stepped down the arena, 0.34 steps deep for parts and 0.2 for
  marbles, so it reads as a solid outlined extrusion. The shadow falls down and slightly
  right: 0.18 right and 0.5 down for parts, 0.14 and 0.34 for marbles. All offsets are in
  arena axes, not the part's, so the light stays from above when a part turns. A wall is
  three instances per layer: two baked ends and a stretched middle sampled from its centre
  texel column, which keeps the outline thickness the same at every length.
- **The view** lives in `src/themes/view.ts`; the stage draws through the whole arena until a
  mode steers one.
- **Vite** excludes `box2d3-wasm` from dependency pre-bundling, which otherwise breaks the
  WASM file's URL in dev.
- **The tripwire** times the stress map (`apps/boing/src/stress/`) in Chromium and WebKit from `apps/boing/src/crossBrowser/stressTripwire.spec.ts` and fails at twice the figure in `apps/boing/src/crossBrowser/tripwireFigure.json`.
- **The bench** is the hidden page `/bench` (`apps/boing/src/pages/bench/`); its dated log is `apps/boing/src/pages/bench/BENCH_LOG.md`.

## Addendum: the tripwire runs alone (2026-12-16)

The tripwire first ran inside `boing`'s `test` script, which CI runs in the turbo step on a
2-core runner alongside other apps' Playwright suites. There Chromium measured a 9.5 ms mean
step against the 4.3 ms recorded, so the timing was of a contended machine, not of boing.
It now has its own script, `pnpm --filter boing run tripwire`, and its own CI step after
turbo and the balance check, run only when boing is affected. Its two tests no longer run
serially, so a Chromium failure does not stop WebKit and both figures print on every run.
The figures, the factor and the trip lines are unchanged.

## Addendum: the tripwire is normalised (2026-12-16)

Running alone was not enough: three lone CI runs of the same code gave Chromium 4.99, 8.03 and
6.13 ms. The tripwire now trips at twice a recorded ratio of the stress step time to a
calibration workload timed in the same page, not at twice an absolute step time. See
[ADR 0142](0142-boing-tripwire-normalised-against-a-calibration-workload.md).
