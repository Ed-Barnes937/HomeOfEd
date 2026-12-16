# 0141 - boing: the build draws the arena only when its picture changes

- **Status:** Accepted
- **Date:** 2026-12-16
- **Related:** [ADR 0133](0133-boing-stack-box2d-own-shots-webgl2-main-thread.md),
  [ADR 0140](0140-boing-four-code-drawn-themes-and-the-theme-contract.md)

## Context

In the build the arena showed a still picture but redrew it on every animation frame. Measured
in a component test, an idle build drew the arena 30 times in 30 frames. Headless Chromium draws
WebGL on the CPU, so every open test page kept a core busy redrawing an unchanged picture, and
under load single clicks took 10-17 s in traces. A player's device paid the same cost for
nothing.

## Decision

- **Build mode draws on change.** `showBuild` keeps its frame loop but draws only when an input
  to the picture differs, by identity, from the last drawn one: the ghost, the board's own
  `drawInputs()` (the game page gives the lifted part and the baked theme and side colours), the
  canvas's CSS size and the device pixel ratio. The build snapshot is fixed per `showBuild`, and
  a changed build starts a fresh `showBuild`, which draws once.
- **Play mode is unchanged** and draws every frame.
- **Tests that read the arena's pixels ask for one fresh draw.** The canvas does not keep its
  drawing buffer once shown, so a read between draws is blank. The arena test hook gains an
  optional `redraw()`, which the build hook implements; the pixel probe calls it before every
  read and reads after the next frame's draw. Such a read shows what the build would draw, not
  what is on screen, so staleness is guarded by counting the build's own draws instead.
  Reading the shown picture would need `preserveDrawingBuffer`, which changes what a player gets.
- The `Theme` contract does not change. It relies on what it already promises: `bake` is
  synchronous and themes cannot read the clock, so a picture is a pure function of its inputs.

## Consequences

- An idle build costs a cheap check per frame and no drawing.
- Anything new that feeds the build picture must be added to `drawInputs()`, or the arena goes
  stale. `boing.iwft.tsx` proves a build draw follows Reset from play, a clear, a slide, a lift,
  an undo, a map load, a colour pick, a theme pick and a resize, and that none follow while idle.
  It fails if `drawInputs()` drops the baked theme and side colours, or if a fresh `showBuild`
  skips its first draw.
- A theme that animated in the build, or baked asynchronously, would need this revisited.
