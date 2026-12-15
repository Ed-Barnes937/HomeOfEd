# Determinism: what boing promises about repeatable matches

Type: grilling
Status: open
Blocked by: 09

## Question

What does boing promise about a match repeating: same map and seed giving the same match on one device, across devices and browsers, and across releases of boing? Which features rest on that promise (replays, sharing by link, the balance harness), and what does the promise forbid in the code (the threaded Box2D build, anything that depends on frame rate or on the clock)?

## Notes carried in

- The bake-off ([Engine bake-off on the Air](06-engine-bake-off.md)) found Box2D's state identical between Safari on the Air and Chrome on an M3 Pro over 3,600 steps, single-threaded build, with shots in our own code using only exact arithmetic.
- Not tested: other devices, a WASM or Box2D upgrade, the step budget dropping steps under load (which changes when things happen in wall time, not in sim steps).
- From [The engine and mode seam](09-engine-and-mode-seam.md): the engine owns the seed and only knows "step once"; the clock is a separate runner, with a headless one that goes from a map and a seed to a ranking. Tuning numbers are not saved in a map, so a retune changes how an old map plays.
