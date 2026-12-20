# 0136 - boing: the engine and mode seam, with the pieces kept inside the app

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [ADR 0133](0133-boing-stack-box2d-own-shots-webgl2-main-thread.md) (the stack),
  [ADR 0134](0134-boing-determinism-promise.md) (determinism),
  `.scratch/core-clash/issues/09-engine-and-mode-seam.md`,
  `.scratch/core-clash/issues/07-modes-that-shape-the-seam.md`

## Context

Core destruction is the first mode; others (more sides, marbles as contestants, a steered
camera) are expected. Rules that live in the engine cannot be retuned or swapped by a mode, and
rules that live in a mode cannot be shared. The match must also run headless, with no canvas
and no sound, and give the same result as on screen.

## Decision

Five folders inside `apps/boing/src`, kept apart by `eslint.boundaries.js`: engine, parts,
modes, themes, runner. Nothing moves to a package until a second app wants it.

- **Engine** is a marble-battle engine, not a physics wrapper: bodies, the marble and shot
  layers, one step, the seeded generator, sides, marbles (identity, value, the dropper each
  started from), pools, shots and their rules, marble housekeeping, the caps, moments and the
  snapshot. Box2D is imported only here. It knows no part by name.
- **Part kinds** are one file each and speak only the engine's words: shapes, layers, a region
  that marbles can be inside, and calls such as "collect this marble" and "send this marble
  back to its dropper". They never touch Box2D.
- **A mode** supplies the part names it takes, part limits per side, one rules object of tuning
  numbers, the function that gives a part's side from where it sits, its state, who is out and
  a ranking. The engine never looks at the centre line; the editor asks the mode the same
  question. The rules object is handed over at setup and is not saved in a map, so a retune
  reaches every saved map.
- **Runner** is the clock. Two ship, on screen and headless. The starting numbers live in the
  mode, not the runner.
- Each step the engine gives out a list of moments (each with a side and a place) and a
  snapshot to draw. Sound and effects only listen; nothing reaches back in.
- The pools belong to the engine, because the shot rules draw from them. A collected marble
  raises the pool of the marble's own side, which it keeps wherever it rolls
  (superseded by [ADR 0147](0147-boing-collector-feeds-its-own-side.md): the collector's side).
- A doubled marble leaves the arena and waits in a per-dropper queue in the engine, carrying
  its identity, side and a value one step up (1, 2, 4, 8; 8 stays 8). Its dropper takes it in
  place of the next fresh marble, so the dropper's rate never changes. The snapshot lists the
  queue so a theme can draw the streak from doubler to dropper.
- A region is tested by geometry against the marble's centre each step, not by Box2D contact
  events, so a collector or doubler never changes where marbles roll and the check is plain
  arithmetic.

## Alternatives considered

- **Pools in the mode.** Rejected: shots are engine rules and draw from the pool every beat.
- **A doubler that bounces the marble through the physics world.** Rejected: the spec has the
  marble come out of its own dropper, which a queue gives without a second route through the
  board.
- **Sensor shapes in Box2D for regions.** Rejected for now: contact events add ordering to the
  determinism promise that a point-in-shape test does not.

## Consequences

- A second mode adds a file under `src/modes` and parts under `src/parts`; the engine does not
  change unless it needs a new rule.
- The mode hears each step's moments and answers through three engine calls: how many parts of
  a kind a side still has standing, retire this side (its cannons hold fire), and declare the
  winner (the `matchWon` moment). Core destruction retires a side when its last core breaks;
  both last cores on one step is a tie. A ranking is a list of places, each a list of sides.
  Once the match is over the mode ignores later moments, so a retired side's shots still in
  flight cannot retire the winner.
- Within one step every shot flies its whole path and hurts what it hits first, then opposing
  shots that crossed meet with whatever value they have left.
