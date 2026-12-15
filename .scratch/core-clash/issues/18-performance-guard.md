# Performance guard: keeping the bar after launch

Type: grilling
Status: open
Blocked by: 09

## Question

How is the performance bar kept from slipping once boing is built? What is measured (step time on the stress scene, frame times, sim time lost), where (CI, which is not the Air, or a run on the Air itself), against what pass marks, and how often does someone run the Air check?

## Notes carried in

- The bar and the Air figures are on [Engine bake-off on the Air](06-engine-bake-off.md): 30 frames a second in Safari in Low Power Mode, 60 plugged in; Box2D with our own shots took 2 to 4 ms a step there.
- The bake-off harness (branch `prototype/core-clash-bake-off`) has the stress scene, a headless driver, and a way to collect results from another device.
- Step times on the Air varied a lot between runs, and Safari's clock is 1 ms; a guard needs margins, not exact figures.
- From [The engine and mode seam](09-engine-and-mode-seam.md): engine plus mode must run headless, as fast as the processor allows. The engine enforces the caps for every mode. The step budget lives in the on-screen runner.
- From [Determinism](17-determinism.md): a match is counted in steps, so a slow device stretches it in wall time without changing it; CI already runs the headless runner in Chromium and WebKit for the fingerprint checks.
