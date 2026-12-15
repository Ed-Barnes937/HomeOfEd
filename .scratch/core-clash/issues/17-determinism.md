# Determinism: what boing promises about repeatable matches

Type: grilling
Status: resolved
Blocked by: 09

## Question

What does boing promise about a match repeating: same map and seed giving the same match on one device, across devices and browsers, and across releases of boing? Which features rest on that promise (replays, sharing by link, the balance harness), and what does the promise forbid in the code (the threaded Box2D build, anything that depends on frame rate or on the clock)?

## Notes carried in

- The bake-off ([Engine bake-off on the Air](06-engine-bake-off.md)) found Box2D's state identical between Safari on the Air and Chrome on an M3 Pro over 3,600 steps, single-threaded build, with shots in our own code using only exact arithmetic.
- Not tested: other devices, a WASM or Box2D upgrade, the step budget dropping steps under load (which changes when things happen in wall time, not in sim steps).
- From [The engine and mode seam](09-engine-and-mode-seam.md): the engine owns the seed and only knows "step once"; the clock is a separate runner, with a headless one that goes from a map and a seed to a ranking. Tuning numbers are not saved in a map, so a retune changes how an old map plays.

## Answer

Grilled with Ed over three rounds, 2026-12-15. Ed agreed every recommendation.

**The promise**

| Same map and seed, and... | Promise |
| --- | --- |
| same release, same device | Identical match. Hard promise. |
| same release, another device or browser | Identical match. Promised, and checked in CI in Chromium and WebKit. |
| another release | No promise. A retune or a Box2D upgrade may change how any match plays. The map still loads and plays. |

- A match is defined in steps of fixed size, never in seconds. When the device
  cannot keep up the match takes longer on the wall clock and is still the
  same match, step for step.
- Only the match is promised, not how it is drawn. Visual effects and sound
  sit outside the seam, use chance of their own, and may differ between two
  runs of the same match.
- A match is identified by three things: the map, the seed and the boing
  release.

**What the child sees**

- Every Play is a fresh seed, so every match is a surprise. No "watch that
  again" in the first release.
- The runner picks the seed (ordinary browser randomness is fine there) and
  hands it to the engine. Tests and the headless runner pass their own.
- The last match's seed is kept in memory only. Nothing about a match is saved
  to the device until "watch that again" exists.

**What rests on it**

- First release: the checks below, and the balance harness when it comes.
- Not built, not blocked: "watch that again" and sharing a match (map plus
  seed), which would work on any device within one release.
- Sharing a map by link needs no promise.

**Forbidden inside the engine, parts and modes**

- The threaded Box2D build.
- `Math.random`. Only the engine's seeded generator.
- The clock, dates and the frame rate. Only the runner reads time.
- `Math.sin`, `cos`, `pow` and the like, which browsers may round differently.
  Use Box2D's own maths or exact arithmetic.
- Any walk whose order is not fixed. Parts and marbles are always walked in a
  set order.

A lint rule on those folders enforces the list; the checks are the backstop.

**The checks**

- A **fingerprint** covers the whole engine state: every body, marble, shot,
  pool and the generator. It is taken every few hundred steps and at the end,
  with the ranking, so a failure says when two runs parted.
- CI check one: the headless runner plays the same map and seed twice and
  compares fingerprints.
- CI check two: the same match in Chromium and in WebKit, fingerprints
  compared.
- If the cross-browser check breaks and cannot be fixed, it blocks the release
  until Ed decides: hold the change, or cut the promise back to "same device
  only". It is never silently switched off.

**Not settled here**

- The fingerprint interval and which maps the checks play are build details.
- Other devices (the iPhone, Firefox) are covered only so far as CI's two
  browsers stand in for them.

**Terms** (for the app's `CONTEXT.md` once the app exists): **match** (one run
of a map from Play to a ranking, counted in steps), **seed** (the number all
of a match's chance is drawn from), **fingerprint** (a short value that stands
for the whole engine state at one step), **release** (one shipped build of
boing; the third thing, with map and seed, that identifies a match).
