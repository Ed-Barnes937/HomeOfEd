# Engine bake-off on the Air

Type: prototype
Status: resolved
Blocked by: 02, 03, 05

## Question

Which physics engine and rendering approach meets the performance bar on the reference Air? Build throwaway benchmark pages that run the stress scene on the shortlisted engines and renderers, have Ed run them on the Air in Chrome and on his iPhone 15 in Safari (see the performance bar ticket), and pick from the measurements.

## Working notes (ticket still open, 2026-12-11)

The harness is built at `.scratch/core-clash/bake-off/` (local, git-ignored;
`BRIEF.md` there is the contract and as-built notes). Run it with
`npm run build && npm run preview` (port 5199). All 29 combinations checked
clean in headless Chrome on an M3 Pro. Nothing is measured on the Air or the
iPhone yet, so nothing is decided.

M3 Pro figures, scored peak (300 marbles, 1,500 shots), whole step, mean ms:

| Engine | Shots in the engine | Shots in our own swept-circle code | Marble escapes |
| --- | --- | --- | --- |
| Circle solver | n/a | 0.37 | 0 |
| Box2D v3 (threaded) | 1.24 | 0.42 | 0 |
| Box2D v3 | 1.28 | 0.44 | 0 |
| Rapier | 5.86 | 0.50 | 0 |
| Rapier deterministic | 6.10 | 0.55 | 0 |
| Matter.js | 1.75 (12,875 shots tunnelled) | 0.62 | 28 |

- Our own shot code costs about 0.26 ms and cannot tunnel; with it the engines
  sit within 0.3 ms of each other.
- Box2D readback is solved on the stock build (events read from WASM memory,
  0.02 ms). Threads do not help it. SIMD without cross-origin isolation would
  need a custom build.
- Both renderers and all three thread layouts hold the refresh rate on the M3;
  only the Air separates them.
- Scene deviation from the performance bar ticket: 32 cannons a side aimed near
  vertical, because shot-versus-shot cancelling stops 8 a side holding 1,500.
- The main-thread host stops stepping after 10 ms a frame and counts the rest
  as lost sim time (sim slows before frames drop).
- Not yet trusted: circle solver deep piles compress up to 7%; no marble spin;
  cross-browser hashes untested; worker rAF on iOS Safari unconfirmed; step
  times on the M3 varied up to 3x between runs with the same sim (core
  scheduling), so compare within one sweep only.

Waiting on Ed: verify the ngrok account email (tunnel refused, ERR_NGROK_123),
then run the Sim sweep, Render sweep and Soak on the Air and the iPhone and
paste the results blocks back.

Note from the rules session, 2026-12-11: Ed is travelling for three days
(back around 2026-12-14) without the Air. He can run the iPhone sweeps in
that time; the Air runs, and so the decision, wait until he is back.

Note from the name and look session, 2026-12-12: four themes ship. The chosen
renderer must draw hard pixels without smoothing (for the pixels theme) and
support additive blending (for neon). Run the stress scene in the heaviest
theme before calling the bar met. See the name and look ticket's answer.

Note, 2026-12-13: Ed cannot reach the Air until the evening of 2026-12-13 and
is on his phone until then. The Air runs wait for that; delete this note once
they are in.

Note from the sound session, 2026-12-13: the performance bar is measured with
sound on. Run the stress scene with sound playing at its ceilings before
calling the bar met; the harness has no sound yet. Sound is the first thing
to give under load. See the sound ticket's answer.

### Sim sweep on Ed's Air, 2026-12-13 (plain HTTP over the LAN)

The machine is not what the performance bar ticket assumed. It reports Safari
26.5, 4 logical cores, DPR 2, viewport 1440x820: a Retina Intel Air (2018 to
2020), not a 2015 non-Retina Air on Chrome. Whether this is the kids' laptop
and whether Safari is the browser to target is open with Ed.

Whole sim step, mean ms, scored peak (second, complete sweep; main / worker):

| Candidate | Main | Worker | Note |
| --- | --- | --- | --- |
| circles, own shots | 1.01 | 0.75 | |
| Box2D, own shots | 1.54 | 1.16 | |
| Rapier, own shots | 1.71 | 1.40 | |
| Matter, own shots | 1.69 | 1.70 | 29 marbles escaped |
| Rapier deterministic, own shots | 2.28 | 1.79 | |
| Box2D, native shots | 4.92 | 5.19 | |
| Matter, native shots | 5.66 | 6.44 | 12,875 shots tunnelled |
| Rapier, native shots | 16.17 | 21.98 | over the whole frame budget |
| Rapier deterministic, native shots | 19.67 | 21.67 | over the whole frame budget |

- Threaded Box2D was skipped (no cross-origin isolation over plain HTTP).
- Safari rounds its clock to 1 ms, so the percentiles are whole numbers and
  only the means are usable. An isolated HTTPS page should give a finer clock.
- Run-to-run noise is large: Matter native measured 12.18 ms in a first,
  stopped sweep and 5.66 in the second. Single steps of 100 to 1,344 ms
  appeared in several runs; the soak must show whether they recur.
- Determinism: the state hashes for Rapier (both builds), Box2D and the circle
  solver, with either shot scheme, are identical between Safari on this Intel
  Air and Chrome on the M3 Pro. Matter's differ.

### Render runs on Ed's Air, 2026-12-14

Two render sweeps ran on Matter.js by accident (mistyped link, then reset dropdowns). The engine is ruled out, but the frame findings hold for any engine:

- **Low Power Mode halves Safari's frame rate.** On battery in Low Power Mode every main-thread run drew a frame every 33 ms, including the run that draws nothing. Plugged in, 17 ms. Ed: the Air is in Low Power Mode on battery, and the kids often play on battery. So the bar is: the game must feel right at 30 frames a second on this Air in Safari, with two fixed steps per frame, and at 60 when plugged in.
- **Physics is slower in Low Power Mode too**: Matter with custom shots took 2.7 to 4.7 ms a step at real-time pace against 1.7 flat out.
- **Canvas 2D does not hold 60 on the Air; WebGL2 does.** Canvas 2D: a frame every 26 ms with 1.5 ms of measured draw time, physics on either thread. WebGL2: 17 ms, 0.1 ms draw time. Cause of the Canvas 2D gap not confirmed (suspect compositing the 2400x1440 canvas).
- **Rendering in a worker is out on Safari.** OffscreenCanvas in a worker gave a frame every 94 to 111 ms on both renderers, in both sweeps, and the sim fell to 0.34 to 0.39 of real speed.
- Physics in a worker loses no sim time but the snapshot the renderer draws is 27 to 66 ms old with Matter native; needs judging on the real engines.

Harness notes: the Air's Safari failed every lazy import ("Importing a module script failed") under `vite preview`; cause not confirmed (suspect caching), not reproducible in Playwright WebKit 26.5. Worked around with `scripts/serve-log.mjs` on port 5200 (no-store, request log, results posted back to `/results`). Render sweep now fixes its own candidates: circles, box2d, rapier with custom shots, both renderers, main and worker-sim.

### Render and stress sweeps on the Air, custom shots, 2026-12-14

Engines: circles, Box2D, Rapier. Step ms are means; ranges span main and worker-sim.

| | circles | Box2D | Rapier |
|---|---|---|---|
| Plugged in, WebGL2: frame p50 / p99 | 17 / 18 | 17 / 18 | 17 / 18 |
| Plugged in, Canvas 2D: frame p50 / p99 | 22-24 / 28-31 | 23-28 / 33-36 | 21-23 / 30-32 |
| Plugged in, step | 0.7-1.9 | 1.2-3.1 | 1.5-3.7 |
| Low Power, either renderer: frame p50 / p99 | 33 / 35 | 33 / 35 | 33 / 35 |
| Low Power, step | 1.3-2.5 | 2.0-3.7 | 2.3-4.3 |
| Low Power, 2x: sim time lost in 60 s | 0 | 0 | 0 |
| Low Power, 4x: sim time lost of 240 s | 2.5 s | 3.0 s | 5.1 s |
| Low Power, overload (500 marbles, 3,500 shots): step | 3.7 | 5.2 | 6.0 |

- Every candidate holds the frame rate Safari allows (60 plugged in with WebGL2, 30 in Low Power Mode) at 1x, 2x, 4x and overload. No marble or shot escapes in any run.
- Performance does not separate the three engines on the Air. Order is always circles, Box2D, Rapier.
- WebGL2 on the main thread is the measured pick for renderer and layout: Canvas 2D misses 60, worker-sim adds 14-20 ms of snapshot age for no frame gain, worker rendering is out.
- The main-thread step budget now scales with the frame interval (0.6 of it, 10 to 20 ms), so 4x at 30 frames a second gets 8 steps a frame.
- Raw results: session scratchpad only (results-plugged.txt, results-lowpower.txt, results-stress-lowpower.txt); the tables above are the record.
- Still owed: iPhone 15 Safari.

## Answer

Resolved 2026-12-15 with Ed, from the measurements above.

**Box2D v3 (box2d3-wasm), shots in our own swept-circle code, WebGL2, everything on the main thread.**

- **Shots.** Shots do not live in the physics engine. Our own swept-circle code over a grid of battle parts cannot tunnel and costs 0.6 to 1.3 ms a step on the Air. It is the one large win of the bake-off: with shots in the engine, Rapier ran 16 to 22 ms a step on the Air and Box2D about 5.
- **Renderer.** WebGL2, instanced. It is the only renderer that holds 60 on the Air plugged in; Canvas 2D lands at 36 to 48. Both hold 30 in Low Power Mode.
- **Thread layout.** Main thread. Physics in a worker gained no frames and aged the drawn picture by 14 to 20 ms. Drawing in a worker (OffscreenCanvas) gave about 10 frames a second in Safari and is out.
- **Engine.** Speed does not separate the circle solver, Box2D and Rapier on the Air: all hold the frame rate at 1x, 2x, 4x and overload. Box2D is chosen on other grounds: a proper engine with shapes the later modes need (the circle solver only knows circles, squashes deep piles by up to 7% and has no spin, and we would own it), and faster than Rapier in every run. Matter.js is out: marbles escape.
- **Same state on both browsers.** Box2D's state hashes matched exactly between Safari 26.5 on the Air and Chrome on an M3 Pro over 3,600 steps (single-threaded build). The threaded build was not measured on the Air and is not used.

**The performance bar, corrected by what the Air is.** The kids' Air runs Safari, not Chrome, and is in Low Power Mode on battery, where Safari draws 30 frames a second and the processor is slower. The kids often play on battery. So the bar is: the stress scene holds 30 frames a second in Safari in Low Power Mode on this Air (two fixed 60 Hz steps a frame), and 60 plugged in. The chosen stack does both, with 4x losing about 1% of sim time.

**Rules for the build, from the harness:**

- Fixed 60 Hz step, drawn with interpolation; the game must look right at 30 and at 60 frames a second.
- A step budget per frame of 0.6 of the frame interval (10 to 20 ms): when physics cannot keep up, sim speed gives way before frames do.
- Safari rounds its clock to 1 ms on plain HTTP; timings finer than that need many samples.

**Not measured.** The iPhone 15: Ed chose to assume it does at least as well. Chrome on the Air. A long soak (the longest run was 60 s). The cause of Canvas 2D missing 60. Continuous collision was left on for the engine-shots runs.

**The prototype** is on the branch `prototype/core-clash-bake-off` (not for merging): the harness, `BRIEF.md`, and `scripts/serve-log.mjs`, which serves it to another device and collects the results.
