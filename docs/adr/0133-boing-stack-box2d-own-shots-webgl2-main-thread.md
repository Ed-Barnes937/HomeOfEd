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
