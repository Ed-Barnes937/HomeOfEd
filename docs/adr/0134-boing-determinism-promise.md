# 0134 - boing: the determinism promise and what it forbids

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [ADR 0133](0133-boing-stack-box2d-own-shots-webgl2-main-thread.md) (the stack),
  `.scratch/core-clash/issues/17-determinism.md` (the decision with Ed)

## Context

A boing match is a map plus a seed, played in fixed steps. The balance harness, the tests and
any later "watch that again" or match sharing all stand on the same map and seed playing the
same match. Browsers agree exactly on IEEE basic arithmetic and square roots, but not on
`Math.sin`, `Math.pow` and the like, and a stray `Math.random`, clock read or unordered walk
breaks a match silently.

## Decision

**The promise.**

| Same map and seed, and... | Promise |
| --- | --- |
| same release, same device | Identical match. Hard promise. |
| same release, another device or browser | Identical match, checked in CI in Chromium and WebKit. |
| another release | No promise. A retune or a Box2D upgrade may change any match. |

- A match is counted in steps of fixed size, never seconds. A slow device takes longer on the
  wall clock and plays the same match.
- Only the match is promised. Drawing, effects and sound sit outside and may use chance of
  their own.
- The runner chooses a fresh seed for each Play; tests and the headless runner pass their own.

**Forbidden in `src/engine`, `src/parts` and `src/modes`**, enforced by `eslint.boundaries.js`
and proven by fixtures in `src/boundaries.test.ts`:

- Any Box2D import but `box2d3-wasm/compat` in the engine (the threaded and default builds are
  barred), and any Box2D import at all in parts and modes.
- `Math.random`; only the engine's seeded generator gives chance.
- The clock and timers: `Date`, `performance`, `requestAnimationFrame`, `setTimeout`,
  `setInterval`, `crypto`. Only the runner reads time.
- `Math.sin`, `cos`, `tan`, their inverses and hyperbolics, `exp`, `log` and its kin, `pow`,
  `cbrt`, `hypot`, and the `**` operator. Use exact arithmetic or Box2D's own maths. Turns are
  whole steps of a 24-step circle and become rotations inside Box2D.
- Anything reached through `globalThis`, `window` or `self`.
- Dynamic `import()`, which would let any of the above, or a folder-boundary crossing, in
  unseen.

**Fixed order.** Parts are walked in id order, whatever order the map lists them; marbles in
the order they were released. The tests prove a map with its parts listed in reverse plays the
same match.

**The fingerprint.** A 32-bit FNV-1a hash over the step, the generator's state, every part's
state and body, every marble (identity, value, side, dropper, stillness count, position,
velocity, rotation and spin, each float by its exact bits) and Box2D's own world state hash.
The headless runner takes one every 300 steps and at the end. Shots and pools join it as they
arrive.

## Alternatives considered

- **Determinism on the same device only.** Rejected: CI checks two browsers cheaply, and the
  bake-off saw Box2D's state hash match between Safari on the Air and Chrome on an M3 Pro.
- **A review rule instead of a lint rule.** Rejected: a reviewer cannot spot a stray
  `Math.random` in a hook.

## Consequences

- If the cross-browser check breaks and cannot be fixed, it blocks the release until Ed
  decides: hold the change, or cut the promise back to "same device only". It is never
  silently switched off.
- The lint rule is syntactic: it matches names and shapes in the source, so aliasing
  (`const { random } = Math`, `const m = Math`) slips through. Review and the fingerprint
  checks cover what it cannot see.
- Engine code that needs an angle's sine asks Box2D or uses a fixed table, never `Math.sin`.
- The cross-browser check is `apps/boing/src/crossBrowser/sameMatch.spec.ts`, run by boing's `test` script in the PR `verify` job: one full match in Chromium and WebKit, fingerprints compared at every checkpoint and the ranking.
