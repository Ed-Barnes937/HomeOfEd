# Browser 2D physics engines for Core Clash (ticket 02)

Researched 10-11 Dec 2026. Versions and dates are those current on npm and GitHub on that date. Every non-obvious claim carries a URL; anything I could not verify is marked "unverified". Primary sources are official docs, repos, release notes and changelogs. Secondary sources are labelled.

## Summary

- No engine has independent, published numbers for "hundreds to low thousands of small fast circles plus a few hundred static and kinematic parts" on a 2015 dual-core Intel Air. Published evidence is either native (Box2D maintainers), from the maintainer of the engine being promoted (Rapier), or from unreliable blog and vendor pages. The only like-for-like numbers I have are my own, from Node on an Apple M3 Pro (not the reference machine). They are relative evidence only.
- In my scene, the Box2D v3.2 WASM build (`box2d3-wasm` 6.0.0) had the lowest physics step time at every count: about 2-4x faster than Rapier 0.21 and 15-75x faster than Planck 1.5.1. Matter.js 0.20 matched Rapier up to 1500 marbles (its marbles collided less, so it did less work) but was 3-4x slower than Box2D at 1500 and 3000. The JS-to-WASM boundary changes the picture for Box2D: reading every position and rewriting every shot's velocity through embind cost about as much as the step itself at 2500 shots (3-4 ms), whereas Rapier's boundary cost 0.7 ms.
- Tunnelling is the clearest functional separator. With 6-unit-thick border walls and 3-unit-radius shots at 9 units per step, Matter.js 0.20 lost every shot (1000 of 1000, and 2500 of 2500) out of the arena within 690 steps once shot speed was held constant, and 21 percent when shots lost energy naturally. Rapier, Box2D v3 (WASM) and Planck lost none; phaser-box2d lost none at 9 and 1 of 1000 at 18 units per step. The 6-unit wall is a deliberately thin test value, not the game's wall thickness. Matter has no continuous collision detection (CCD) at all (open issue since 2014).
- Determinism: every engine repeated itself exactly on one machine. Rapier's three WASM builds (plain, SIMD, deterministic) gave bit-identical results to each other on this machine, and Box2D's scalar, SIMD, 1-thread and 2-thread builds gave identical positions and identical `b2World_GetStateHash`. Cross-machine and cross-browser determinism is documented as a first-class feature only by Box2D v3 (3.1+) and by Rapier's `-deterministic` build. I could not test cross-machine or cross-browser here. Matter has a user report of different results between Chrome and Safari/Firefox.
- A purpose-built circle solver is plausible and gives determinism by construction (only IEEE `+ - * /` and `Math.sqrt`), but my naive prototype (about 110 lines of solver code) was not faster than Box2D-WASM (5.6-8 ms per step at 1500 marbles), so any speed advantage has to be earned by careful data-oriented work and has to be measured.
- Shortlist to bench on the real machine (no winner chosen): (1) `box2d3-wasm` (Box2D 3.2), compat and SIMD flavours; (2) Rapier 0.21 (`simd-compat` and `deterministic-compat`); (3) a purpose-built circle solver; (4) Matter.js 0.20 as the control that answers "is the prototype's engine already enough". Details in "Shortlist".

## Reference machine and platform facts

- The 2015 13-inch Air is a 1.6 GHz dual-core Core i5 (turbo 2.7 GHz) with 3 MB shared L3 and Intel HD Graphics 6000 ([Apple spec](https://support.apple.com/111956/)). Monterey (macOS 12) is the newest macOS it officially supports (secondary: [Apple community threads](https://discussions.apple.com/thread/255159916); I did not find Apple's own compatibility page in the search results).
- Chrome 150 is the last Chrome for macOS 12; Chrome 151 needs macOS 13 ([MacRumors, secondary, citing Google's platform status](https://www.macrumors.com/2026/01/12/google-chrome-150-last-version-support-macos-12/)). Google's help page now lists macOS 13 as the minimum ([Chrome help](https://support.google.com/chrome/answer/95346)). Practical consequence: the reference Air is frozen on Chrome 150 at best, so it is the oldest Chrome we will realistically see. That is still far newer than anything WASM needs.
- WASM support in Chrome: threads 74, fixed-width SIMD 91, relaxed SIMD 114; Firefox SIMD 89; Safari SIMD 16.4 ([WebAssembly feature table source](https://github.com/WebAssembly/website/blob/main/features.json)). Both SIMD and threads are therefore available on the reference machine.
- WASM threads need `SharedArrayBuffer`, which needs a cross-origin-isolated page (COOP/COEP headers) ([MDN](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer)). That constrains embedding and any third-party content on the page. With only two physical cores shared with rendering, thread gains will be smaller than on my 12-core Mac (unmeasured).
- WASM arithmetic is deterministic except NaN payload bits, threads with shared memory, resource exhaustion and relaxed SIMD ([WebAssembly Nondeterminism](https://github.com/WebAssembly/design/blob/main/Nondeterminism.md)). The page does not say outright that IEEE arithmetic is fixed, but its list of exceptions implies it. None of the engines below use relaxed SIMD (Rapier's SIMD build is `+simd128` only per [its build script](https://github.com/dimforge/rapier/blob/master/bindings/typescript/builds/prepare_builds/src/main.rs); Box2D uses `-msimd128 -msse2` per [its CMake](https://github.com/erincatto/box2d/blob/main/CMakeLists.txt)).
- Plain JavaScript: Numbers are IEEE binary64, so `+ - * /` are exact-by-spec, and `Math.sqrt` is the exact square root rounded. `Math.sin`, `Math.cos`, `Math.exp`, `Math.pow` and friends are "implementation-approximated" and may differ between browsers ([ECMAScript spec](https://tc39.es/ecma262/), definition of implementation-approximated, and the `Math.sqrt` clause). Any JS engine that calls `Math.sin/cos/atan2` internally can diverge across browsers even when each browser is self-consistent.

## Comparison tables

### Logistics

| Engine (version, date) | Implementation | Licence | TypeScript | Size shipped to browser | Release health | Bus factor |
| --- | --- | --- | --- | --- | --- | --- |
| Matter.js 0.20.0 (2024-06-23) | Pure JS | MIT | None bundled; `@types/matter-js` 0.20.2 (2026-10-04) | `matter.min.js` 83.5 KB raw, 25.9 KB gzip (measured) | No release for 30 months; master still active (commits to 2026-09-30, a compound-inertia fix and pnpm migration) ([repo](https://github.com/liabru/matter-js), [changelog](https://github.com/liabru/matter-js/blob/master/CHANGELOG.md)); 284 open issues | One person: 973 of about 1000 commits ([contributors](https://github.com/liabru/matter-js/graphs/contributors)) |
| Planck.js 1.5.1 on npm (2026-10-12); changelog and a `v1.6.0` commit dated 2026-10-23 not yet on npm | Pure TS/JS rewrite of Box2D (2.x lineage) | MIT | Built in | `planck.min.js` 297 KB raw, 54.9 KB gzip (measured) | Commits to 2026-11-12 ([repo](https://github.com/piqnt/planck.js), [changelog](https://github.com/piqnt/planck.js/blob/master/CHANGELOG.md)); 35 open issues | Mostly one maintainer (615 commits; next 132) |
| Rapier 0.21.0 JS bindings (2026-09-25) over Rapier 0.36.0 (2026-09-24); Rust 0.36.1 on 2026-10-04 | Rust to WASM via wasm-bindgen; three variants: plain, `-simd`, `-deterministic`; each with `-compat` (WASM inlined as base64) | Apache-2.0 | Built in | WASM alone: 2.40 MB plain / 2.42 MB SIMD / 2.44 MB deterministic raw; 0.91 MB gzip, 0.67 MB brotli (measured). Grew about 50 percent since 0.19.3 (soft-body/FEM code is now in every npm build) | Frequent breaking releases (0.20 and 0.21 both have breaking sections); JS repo archived and merged into the main repo ([JS changelog](https://github.com/dimforge/rapier/blob/master/bindings/typescript/CHANGELOG.md), [Rust changelog](https://github.com/dimforge/rapier/blob/master/CHANGELOG.md)); 93 open issues across 2D/3D/JS | Company-backed (Dimforge) but one dominant author (998 commits; next 80) |
| `box2d3-wasm` 6.0.0 (npm 2026-10-26) over Box2D 3.2.0 (2026-10-19) | Box2D C compiled with Emscripten; embind bindings; flavours `compat` (no SIMD, no threads) and `deluxe` (SIMD plus pthreads); double-precision variants | MIT | Generated `.d.ts` shipped (2010 lines of typings) | `compat`: 612 KB WASM + 102 KB glue raw; WASM 212 KB gzip / 162 KB brotli. `deluxe`: 619 KB WASM + 139 KB glue (measured) | Repo pushed 2026-12-10; 0 open issues; tracks upstream within days ([repo](https://github.com/Birch-san/box2d3-wasm)). Builds from a fork branch of Box2D with two small fixes ([README](https://github.com/Birch-san/box2d3-wasm/blob/main/box2d3-wasm/README.md)) | Two real maintainers (242 and 122 commits), 69 stars; upstream Box2D is essentially one author, Erin Catto ([releases](https://github.com/erincatto/box2d/releases): 3.0 Aug 2024, 3.1 Apr 2025, 3.2 Oct 2026) |
| `phaser-box2d` 1.1.0 | Pure JS port of Box2D v3.0 (Dec 2024) | MIT (library); docs and examples "not for commercial use" ([README](https://github.com/phaserjs/phaser-box2d)) | None (JSDoc only) | 269 KB min, 69.6 KB gzip (measured) | Last push 2025-04-03 | Phaser Studio, 47 commits by one person |
| Purpose-built circle solver | Our code | Ours | Ours | A few KB | Ours | Ours |

### Behaviour that matters for Core Clash

| Engine | CCD for small fast shots | Sensors (gates, cups) | Collision layers | Kinematic spinners | Node and Worker | Determinism summary |
| --- | --- | --- | --- | --- | --- | --- |
| Matter.js | None. No sweep, no time of impact ([issue #5](https://github.com/liabru/matter-js/issues/5), open; docs mention neither CCD nor speed limits, [Body docs](https://brm.io/matter-js/docs/classes/Body.html)). My test: 100 percent of shots left the arena when speed was held constant (21 percent when energy decayed) | `isSensor` plus collision events | `collisionFilter` category/mask (32 categories) and group | No kinematic type. Static bodies can be moved by hand, but the prototype already found this "flings marbles weakly" (handoff brief); not re-tested | Runs anywhere (no DOM needed except Render); no WASM | Repeats on one machine with a fixed step. User-reported differences between browsers ([#1174](https://github.com/liabru/matter-js/issues/1174)) |
| Planck.js | Box2D 2.x time of impact, on by default vs static, `bullet` flag for dynamic vs dynamic. Lost no shots. Cost very high (see measurements) | Sensor fixtures plus contact listeners | 16-bit category/mask/group (Box2D 2.x) | Kinematic bodies with angular velocity | Runs anywhere | Repeats on one machine; maintainer says "same JS runtime" ([#271](https://github.com/piqnt/planck.js/issues/271)); open cross-OS report ([#181](https://github.com/piqnt/planck.js/issues/181)) |
| Rapier 0.21 | Fast dynamic bodies are swept against fixed colliders automatically; `ccdEnabled` also sweeps kinematic and dynamic bodies; two CCD bodies can still tunnel ([docs](https://rapier.rs/docs/user_guides/javascript/rigid_bodies)); soft-CCD as a cheaper alternative. Lost no shots | Sensor colliders with intersection events (events must be enabled per collider) ([docs](https://rapier.rs/docs/user_guides/javascript/colliders)) | 16 membership bits plus 16 filter bits packed in a 32-bit value | `kinematicVelocityBased` / `PositionBased`; kinematic vs fixed does not collide by default | Node worked in my tests; Worker not tested but standard wasm-bindgen | Same machine yes; cross-platform only with the `-deterministic` build ([README](https://github.com/dimforge/rapier/blob/master/bindings/typescript/README.md)) |
| Box2D v3.2 WASM | Hybrid speculative plus time-of-impact CCD against static bodies by default; `isBullet` for vs dynamic and kinematic, "bullets do not hit other bullets"; sensors on static bodies are swept in 3.2 ([release notes](https://github.com/erincatto/box2d/releases/tag/v3.2.0), [known limitations](https://github.com/erincatto/box2d/blob/main/docs/known_limitations.md)). Lost no shots | Sensor shapes on any body type; events need `enableSensorEvents` on both shapes; "sensors are not swept" except against fast shapes via CCD ([known limitations](https://github.com/erincatto/box2d/blob/main/docs/known_limitations.md)) | 64-bit category/mask plus group index ([docs](https://box2d.org/documentation/md_simulation.html)) | Kinematic bodies (angular velocity, or `b2Body_SetTargetTransform`); kinematic does not collide with static or kinematic | Node worked (compat and deluxe); Worker not tested; `deluxe` spawns its own pthread workers | Cross-platform and thread-count determinism is documented as default behaviour ([world.md](https://github.com/erincatto/box2d/blob/main/docs/world.md)) |
| `phaser-box2d` | Same design as Box2D v3.0 (CCD plus bullets). 0 of 1000 shots lost at 9 units/step (constant speed); 1 of 1000 at 18 in an uncontrolled first pass | As Box2D v3 | 32-bit category/mask plus group | As Box2D v3 | Node worked | Pure JS doubles; deterministic on one machine; cross-browser unverified |
| Circle solver | Whatever we build; swept circle vs static shapes is straightforward | Trivial (point or circle in region) | Trivial (bit masks) | Moving oriented box with surface velocity | Anything | By construction if restricted to IEEE-exact operations |

## Engine sections

### Matter.js 0.20

- Evidence: no maintainer or independent benchmark at this body count. The 2016 `javascript-physics-library-tests` README rates it "poor" on a stress test but is qualitative and nine years old ([repo](https://github.com/isaac-mason/javascript-physics-library-tests)); ignore it. A third-party article with clean-looking tables ([rozgames](https://rozgames.com/article/physics-engines-browser-games-tested)) reports Matter slowest at 2000 bodies, but gives no versions, no variance, has an arithmetic error and uses Chrome 130 on an iPad; I treat it as untrustworthy. My measurements: 0.63 ms at 500 marbles, 5.0 ms at 1500, 18.1 ms at 3000 (M3 Pro, Node).
- Changelog highlights: 0.18 moved the broadphase into `Matter.Detector`, 0.20 added a fixed-timestep runner and memory/GC optimisations; I found no changelog entry about continuous collision or speed limits ([changelog](https://github.com/liabru/matter-js/blob/master/CHANGELOG.md)).
- Fast-shot handling: none. Mitigation would be our own sub-stepping or a swept check, which multiplies cost.
- Kinematic: none, and spinners were already the prototype's weakest part.
- Determinism: maintainer says it is deterministic with a fixed timestep ([#820](https://github.com/liabru/matter-js/issues/820)); a user reports three distinct outcomes across Chrome, Safari, Firefox and platforms and the maintainer points at engine and array-sort differences ([#1174](https://github.com/liabru/matter-js/issues/1174)). My two runs matched bit for bit.
- Verdict from evidence: plausible at the prototype's caps (260 marbles, 500 shots; unmeasured on the target machine); not credible for hundreds to thousands of fast shots without adding CCD and a real kinematic type.

### Planck.js 1.5

- Evidence: the only independent comparison I found is a bench2d-based table where planck.js was the slowest of six JS or asm.js Box2D ports, 4.2x slower than the fastest on Chrome 86 and 8.2x on Firefox 81 ([`@box2d/benchmark` README](https://github.com/lusito/box2d.ts/blob/master/packages/benchmark/README.md); bench2d-derived box scene, 2020; moderate trust). Own measurements: 6.1 ms at 500 marbles, 97 ms at 1500, 42 ms for 1000 constant-speed bullet shots (55 ms and 224 ms in the first pass at 9 and 18 units per step). A CPU profile at 1500 marbles showed `solveWorldTOI` and contact-pool allocation dominating, with continuous physics switched off still 47 ms (single run, not repeated).
- CCD works (no escapes), but the time-of-impact solver is the cost.
- Determinism: documented as "same input, same runtime" ([#271](https://github.com/piqnt/planck.js/issues/271)). Box2D 2.x calls trig functions internally, so the JS `Math.sin/cos` caveat applies.
- Verdict: not credible at this load. Included mainly because it appears in the brief.

### Rapier 0.21 (WASM)

- Evidence: Rapier's own PR #973 says the new solver is "on-par-to-slightly-slower than Box2D (especially on multi-threaded simulations)" and "50 percent (single-thread) faster than the previous version", on an M4 Max, with a note that the benchmark code "was entirely generated by AI" ([PR #973](https://github.com/dimforge/rapier/pull/973); maintainer source, scenes are pyramids and balls, not our workload, no absolute numbers). Another table lists Rapier2D at 20.0 ms vs Box2D v3.1 21.3 ms on a pyramid and Box2D faster on four of five scenes, but the author runs a Rapier integration and the page labels Box2D's pyramid and joint-grid runs unstable ([Apps in a Cup](https://godot.rapier.rs/blog/v0-35-0/); affiliated, hardware unstated). My measurement: 1.2 / 5.1 / 10.2 ms at 500 / 1500 / 3000 marbles; 2.8-5.1 ms for 1000 constant-speed shots and 14-16 ms for 2500, plus 0.7 ms of JS boundary. That is 2-4x the physics step time of Box2D-WASM in the same harness, but only about 1.9x once Box2D's larger JS boundary is added at 2500 shots.
- Variants: `rapier2d`, `rapier2d-simd` (adds `+simd128`), `rapier2d-deterministic` (adds `enhanced-determinism`), each with `-compat` ([README](https://github.com/dimforge/rapier/blob/master/bindings/typescript/README.md)). SIMD helped only a little: 8.3 vs 10.2 ms at 3000 marbles and 14.0 vs 15.1 ms at 2500 shots, nothing at 500-1500. The deterministic build was 0 to 18 percent slower than plain on marbles and within noise on shots (run-to-run spread was up to 15 percent).
- Fast shots: 0.35 rewrote CCD as sweep-based time of impact; fast dynamic bodies always sweep against fixed colliders, `ccdEnabled` makes a bullet that also sweeps kinematic and dynamic bodies; default speed cap is 400 units per second, and contact defaults were changed to reduce tunnelling through thin walls ([Rust changelog 0.35.0-beta](https://github.com/dimforge/rapier/blob/master/CHANGELOG.md)). Units must be scaled (I used 0.02 m per unit) so shots stay under the cap and bodies are in the tuned size range.
- Relevant bug history: a stale-fixed-collider CCD cache could panic `World.step()` after a fixed collider was removed in a step with no CCD-active body ([issue #985](https://github.com/dimforge/rapier/issues/985), reproduced on JS 0.20.0 with convex polygons; the 0.36.0 changelog lists the fix "CCD no longer sweeps against a stale list of fixed colliders"). Our blocks are destroyed during play, so this is exactly our case. Also open: `restoreSnapshot` leaks about 1.7 KB per call ([#990](https://github.com/dimforge/rapier/issues/990)).
- Determinism: see below. Snapshot API exists (`takeSnapshot`, `World.restoreSnapshot`). Serialised snapshots from older versions cannot be loaded ([changelog 0.36.0](https://github.com/dimforge/rapier/blob/master/CHANGELOG.md)).
- JS readback is cheap: 0.03-0.2 ms for 500-3000 bodies per-body in my harness.
- Verdict: credible, simplest official API and TypeScript, best-documented determinism story for JS, but slower and 4x larger than the Box2D build, with breaking releases every one or two months.

### Box2D v3 WASM (`box2d3-wasm` 6.0.0 on Box2D 3.2)

- Evidence: upstream publishes native single-thread benchmark CSVs ([benchmark/](https://github.com/erincatto/box2d/tree/main/benchmark), September 2026 commits). On a Ryzen 7950X, scalar vs SSE2 vs AVX2 total times: rain 10,667 / 6,774 / 6,111 ms, spinner 7,594 / 3,327 / 2,577 ms, smash 2,270 / 1,011 / 756 ms, so SIMD is worth 1.6-2.3x natively (steps per run: rain 1000, spinner 500, smash 300, from [main.c](https://github.com/erincatto/box2d/blob/main/benchmark/main.c); maintainer data, high trust, not WASM, not our scenes). The 3.2 post says "roughly triple the performance of version 3.1" without scenes or hardware ([post](https://box2d.org/posts/2026/10/box2d-3.2/)); the 3.0 post says "more than twice as fast as v2.4" single-threaded ([post](https://box2d.org/posts/2024/08/releasing-box2d-3.0/)). Treat both as the maintainer's claims.
- My measurement: 0.24-0.40 ms at 500 marbles, 0.73-1.3 ms at 1500, 2.2-4.7 ms at 3000 (all three flavours); 0.7-1.35 ms for 1000 constant-speed shots and 2.6-4.2 ms for 2500, plus 1.1-1.8 ms (1000 shots) or 3.0-3.9 ms (2500 shots) of JS boundary for reading positions and re-setting velocities.
- Flavours: `compat` is scalar and single-threaded; `deluxe` is `-msimd128` plus pthreads and only loads when SIMD exists and the page is cross-origin isolated, otherwise the default entry falls back to `compat` (read from `entry.mjs`). There is no SIMD-only, no-threads build. SIMD alone (`deluxe`, 1 worker) gave 0 to 40 percent over scalar in my runs; two workers on top gave up to 1.8x at 1500 marbles. Native data suggest more from SIMD in heavier scenes.
- Readback is the hidden cost. Per-body `b2Body_GetPosition` through embind costs 0.4 ms for 500 bodies, 0.9-1.3 ms for 1500, 2.2 ms for 3000 on an M3 Pro; `b2World_GetBodyEvents` iteration was slower (3.0 ms for 1500). On a 2015 Air I would expect several times this (unmeasured). Writing velocities per step (to hold shot speed constant) costs a similar amount. A custom C or C++ glue function that writes transforms into a typed array, plus a custom Emscripten build, would remove it (not attempted).
- Fast shots: default CCD vs static; `isBullet` for shots vs kinematic spinners and dynamic parts; bullets are documented as costly and "not a general fix" ([known limitations](https://github.com/erincatto/box2d/blob/main/docs/known_limitations.md)). Max speed default 400 m/s; documented unit scale is metres, "don't use pixels as meters" ([best practices](https://github.com/erincatto/box2d/blob/main/docs/best_practices.md)).
- Other facts verified in the docs: kinematic bodies do not collide with static or kinematic ones; contact events must be enabled per shape; 3.2 has experimental recording and world snapshots, and `b2World_GetStateHash` is exposed by the WASM package ([README](https://github.com/Birch-san/box2d3-wasm/blob/main/box2d3-wasm/README.md)); JS callbacks (custom filter, pre-solve) only work in single-threaded worlds; embind objects need `.delete()`.
- Verdict: fastest in my harness and the strongest determinism design, at the price of a small community wrapper, embind overhead and the COOP/COEP constraint for the SIMD+threads build.

### Older Box2D WASM ports and Box2D JS ports

- `box2d-wasm` 7.0.0 is Box2D 2.4.1 under Zlib, last npm release 2022-04-12 (repo touched 2024-12-29) ([repo](https://github.com/Birch-san/box2d-wasm)); `box2d.js` is asm.js and last pushed 2020 ([repo](https://github.com/kripken/box2d.js)); `@box2d/core` is a TS port of 2.4, last pushed Feb 2025 ([repo](https://github.com/lusito/box2d.ts)). All are Box2D v2 (no soft-step solver, no cross-platform determinism work), superseded by v3 whose maintainer reports more than 2x single-thread speed. I did not benchmark them.
- `phaser-box2d` 1.1.0 (pure JS port of Box2D v3.0) is the interesting no-WASM option, and it is slow here: 5.8 ms at 500 marbles and 21 ms at 1500 (single runs). It lost 0 of 1000 shots at 9 units per step (constant speed) and 1 of 1000 at 18 in an earlier uncontrolled pass; 11.5 ms for 1000 constant-speed shots. See the note under measurements about its restitution default.
- Not evaluated: `nape-js` 3.43.5 (TS port of Nape, vendor benchmark page with no published numbers: [page](https://napejs.org/benchmark.html)), `p2-es` (last release 2023).

### Purpose-built circle solver

- No published library fits (searches turned up none), so evidence is my own prototype only. It is a throwaway: uniform grid for circle pairs, a static-shape grid, swept-circle vs static circles and oriented boxes (box corners not rounded), spinner modelled as a moving oriented box with surface velocity, three position and impulse passes for circle pairs, no friction, no spin. First version: 6.0 ms at 1500 marbles. After a quick fix (segment-versus-bound early reject and per-ball de-duplication): 5.6-8.1 ms (noise between runs) at 1500 marbles, 0.53 ms for 1000 shots, but 40 of 1000 shots escaped, so it is not a correct solver (rounded box corners and the pair pass pushing circles into walls are the likely causes; not investigated). CPU profile: swept tests against static shapes dominate.
- What this says: a naive solver is not automatically faster than Box2D v3 SIMD WASM, and 1500 fast marbles through a dense peg field costs real work. A carefully data-oriented one (struct-of-arrays, flat cell lists, no per-shape objects, a bounded number of bounces per step) might get well below, but that is unproven.
- What it buys: determinism by construction (restrict to `+ - * /`, `Math.sqrt`, comparisons; replace `Math.sin/cos` for spinner angles with an exact rotation recurrence or a table); no engine version drift; no WASM or COOP/COEP constraints; trivial sensors, layers and shot cancellation; exact control over the "shot speed held constant" rule. What it costs: stacking and resting stability (marbles piling in cups, shots against 3-hit blocks), restitution tuning, kinematic coupling, and all of the testing. Dev cost is a minor weight for this project, so the main risk is physical quality, not effort.

## Own measurements

Method (reproducible; scripts are in the appendices):

- Node 24.12.0 on an Apple M3 Pro (arm64). Not the reference machine. A 2015 Air is likely several times slower per core, but I have no measurement to support a specific factor.
- Same scene for every engine: 1200 x 720 unit arena, 160 static circular pegs (radius 5), 20 thin static bars (6 units thick), 12 static blocks, 8 kinematic spinner bars rotating at 3 rad/s, border walls 6 units thick. 0.02 m per unit for the metre-based engines. Fixed 1/60 s step. Seeded layout, identical for all engines.
- Marbles scene: N dynamic circles (radius 6), gravity 1000 units/s squared, restitution 0.3, friction 0.05, respawned at the top when they fall out of the bottom (steady load). 90 warm-up steps discarded, 600 measured.
- Shots scene: N dynamic circles (radius 3) fired in random directions in a closed arena, no gravity, restitution 1, friction 0. "Escaped" means a shot ended up outside the 6-unit border walls after 690 steps. First pass lets energy decay naturally; second pass (below) re-normalises every shot to constant speed each step, which is what the prototype does ("held constant"), so shots stay fast.
- Step time only (a render would add its own cost), plus read-back of all positions per step reported separately. Defaults for each engine; solver settings were not equalised (Box2D 4 sub-steps; Rapier defaults 4 solver iterations, 1 substep; Matter 6/4 iterations; Planck 8/3).
- Each configuration ran as a fresh process, 2 repeats (Planck and Phaser 1). Numbers below are the median of the repeats' means; p95 is the median of the repeats' 95th percentiles.
- Load is not identical between engines. Marble dynamics differ (respawn counts over the run at 1500 marbles: Matter 5122, Planck 4323, Phaser 3877, Rapier 3660, Box2D 3632), meaning Matter's marbles fell through the peg field faster and had fewer collisions per step. Treat per-engine ratios within roughly a factor of 1.5 as inconclusive.

### Marbles (mean ms per step, p95 in brackets; readback ms in the last column at 1500)

| Engine | 500 | 1500 | 3000 | Readback at 1500 |
| --- | --- | --- | --- | --- |
| Matter.js 0.20.0 | 0.63 (1.4) | 5.0 (10.2) | 18.1 (31.8) | 0.01 |
| Planck 1.5.1 | 6.1 (13.1) | 97 (158) | not run | 0.07 |
| phaser-box2d 1.1.0 (pure JS) | 5.8 (11.3) | 21.0 (31.8) | not run | 0.26 |
| Rapier 0.21 plain | 1.18 (2.1) | 5.2 (8.0) | 10.2 (16.7) | 0.10 |
| Rapier 0.21 SIMD | 1.24 (2.1) | 5.1 (8.1) | 8.3 (13.2) | 0.11 |
| Rapier 0.21 deterministic | 1.39 (2.4) | 5.1 (8.5) | 11.9 (19.5) | 0.09 |
| Box2D 3.2 WASM compat (scalar, 1 thread) | 0.40 (0.8) | 1.30 (2.5) | 4.7 (8.4) | 0.87 |
| Box2D 3.2 WASM deluxe, 1 worker (SIMD) | 0.31 (0.6) | 1.29 (2.3) | 2.8 (4.9) | 1.25 |
| Box2D 3.2 WASM deluxe, 2 workers (SIMD) | 0.24 (0.4) | 0.73 (1.2) | 2.2 (3.3) | 0.94 |
| Circle solver prototype (naive) | not run | 5.6 to 8.1 (7.7 to 12) | not run | 0.00 |

Notable: single-step maxima (GC and wasm tier-up spikes) reached 24-59 ms for Matter and 33-49 ms for Rapier at 1500-3000 marbles, versus 4-20 ms for Box2D; Planck reached about 220 ms.

### Shots, speed held constant (mean ms per step for physics, plus ms per step to re-set every shot's velocity)

| Engine | 1000 shots @ 9 u/step: step mean (p95) | + JS boundary | lost | 1000 @ 18: step (p95) | + JS boundary | lost | 2500 @ 9: step (p95) | + JS boundary | lost |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Matter.js 0.20.0 | 0.45 (0.6) | 0.03 | 1000/1000 | 0.53 (1.4) | 0.04 | 1000/1000 | 3.42 (7.7) | 0.20 | 2500/2500 |
| Planck 1.5.1 | 42.14 (75.7) | 0.13 | 0/1000 | not run |  |  | not run |  |  |
| phaser-box2d 1.1.0 (pure JS) | 11.52 (19.0) | 0.19 | 0/1000 | not run |  |  | not run |  |  |
| Rapier 0.21 plain | 3.51 (5.6) | 0.36 | 0/1000 | 3.40 (5.3) | 0.25 | 0/1000 | 15.10 (22.7) | 0.74 | 0/2500 |
| Rapier 0.21 SIMD | 2.80 (5.4) | 0.30 | 0/1000 | 3.75 (6.1) | 0.29 | 0/1000 | 13.96 (21.8) | 0.72 | 0/2500 |
| Rapier 0.21 deterministic | 2.93 (4.8) | 0.29 | 0/1000 | 5.06 (8.2) | 0.37 | 0/1000 | 15.76 (24.0) | 0.74 | 0/2500 |
| Box2D 3.2 WASM compat (scalar, 1 thread) | 1.25 (2.2) | 1.27 | 0/1000 | 1.35 (2.4) | 1.27 | 0/1000 | 4.20 (7.5) | 3.29 | 0/2500 |
| Box2D 3.2 WASM deluxe, 1 worker (SIMD) | 1.11 (1.8) | 1.52 | 0/1000 | 0.97 (1.7) | 1.20 | 0/1000 | 2.69 (4.4) | 2.97 | 0/2500 |
| Box2D 3.2 WASM deluxe, 2 workers (SIMD) | 0.94 (1.3) | 1.75 | 0/1000 | 0.72 (1.1) | 1.12 | 0/1000 | 2.57 (4.0) | 3.86 | 0/2500 |

"JS boundary" is the median per-step cost of reading every shot's position and writing every shot's velocity back from JS (the control needed to hold shot speed constant). "Lost" is shots outside the arena after 690 steps. Matter's low step times are meaningless: its shots left the arena and stopped colliding.

First pass, with no speed control so shots lose or gain energy naturally (1000 shots at 9 units per step, mean step ms / lost of 1000): Matter 1.9 / 213, Planck 54.5 / 0, Rapier 2.3-2.5 / 0, Box2D 1.1-1.2 (two workers 0.53) / 0. At 18 units per step Matter lost 730 of 1000, Planck 224 ms / 0, Rapier 1.7-1.9 ms / 0, Box2D 0.4-0.7 ms / 0. At 2500 shots and 9 units per step Matter lost 352 of 2500.

Caveat on that first pass: average speed at the end of the run was not constant across engines (end-of-run displacement per step, nominal 9: Matter 3.6, Rapier 5.4, Box2D 10.5, Planck 12.7, Phaser 0.28), so "zero escapes" there partly reflects slow shots. Phaser's default restitution threshold is 10 m/s (its `b2DefaultWorldDef`), so its shots lost energy at the first bounce and mostly came to rest; its shot timings are not comparable. The constant-speed pass above fixes the speed for every engine.

### Size of the readback problem

Reading positions through embind for 1500 bodies costs 0.9 ms (compat) to 1.25 ms (deluxe) on the M3 Pro; a standalone microbenchmark gave 0.885 ms for 1500 per-body getters and 3.0 ms for iterating body-move events. Rapier's per-body getters cost about 0.1 ms for the same count. Writing a velocity per shot per step (constant-speed rule) costs Box2D about as much again. These costs scale with body count and with CPU slowness.

## Determinism picture

What can be promised, by engine. "Same machine" means the same Node process image repeated; I ran each configuration twice per scene.

| Engine | Same machine, repeated | Build or thread variants (same machine) | Across machines, OS, CPU architecture | Across browsers |
| --- | --- | --- | --- | --- |
| Matter.js | Identical hashes (2 of 2, both scenes) | n/a | Not guaranteed; no statement | Reported to differ ([#1174](https://github.com/liabru/matter-js/issues/1174)) |
| Planck.js | Identical (2 of 2) | n/a | "Same JS runtime" only ([#271](https://github.com/piqnt/planck.js/issues/271)); open Linux vs Windows report ([#181](https://github.com/piqnt/planck.js/issues/181)) | Not guaranteed |
| Rapier 0.21 | Identical (2 of 2) | plain, SIMD and deterministic builds produced identical position hashes in both scenes | Documented only for `-deterministic` (`enhanced-determinism`, IEEE-754 targets including WASM); needs identical Rapier version, insertion order, and no platform `Math.sin/cos` in inputs ([JS docs](https://rapier.rs/docs/user_guides/javascript/determinism), [Rust docs](https://rapier.rs/docs/user_guides/rust/determinism)). The JS docs page says "fully cross-platform deterministic" without naming the build; the package README is the stricter statement | No published browser test found |
| Box2D 3.2 (native design) | Identical | compat (scalar), deluxe 1 worker, deluxe 2 workers all gave identical position hashes and identical `b2World_GetStateHash` | Designed in since 3.1: custom `sin/cos/atan2`, `-ffp-contract=off`, no fast-math, tested in CI on MSVC, GCC and Clang, x64 and ARM; thread count does not matter; needs same version, same call order, same creation order, same precision ([world.md](https://github.com/erincatto/box2d/blob/main/docs/world.md), [questions.md](https://github.com/erincatto/box2d/blob/main/docs/questions.md), [post](https://box2d.org/posts/2024/08/determinism/)). WASM is not in the maintainers' CI list. | Not tested by me; the same WASM binary should behave identically by the WASM spec, which makes browser differences unlikely, but unverified |
| `phaser-box2d` | Identical | n/a | Pure JS doubles; port of v3.0 which predates the 3.1 determinism work; unverified | Unverified |
| Circle solver | By construction | n/a | By construction if limited to `+ - * /` and `Math.sqrt` | By construction under the same restriction |

Consequences for replays, shared maps and automated tests:

- Every engine says determinism holds only for the same version and the same call sequence. A map plus a seed therefore means "same result under engine version X". A shared map or stored replay must record the engine and rules version, and old versions must be kept (or results regenerated) after upgrades. Rapier explicitly breaks serialised snapshots between versions; Planck's 1.5.1 changelog warns that a contact fix may change bit-exact replays.
- Keep game logic deterministic as well: seeded RNG only, fixed step, create bodies in a fixed order, drive spinners from the step count, and avoid `Math.sin/cos/atan2` for anything that feeds the sim (Box2D and Rapier both call this out).
- Use `b2World_GetStateHash` (Box2D) or a hash of body transforms (any engine) as a regression check run in Chromium, Firefox, WebKit (Playwright) and Node in CI. Box2D's own docs recommend exactly this ([questions.md](https://github.com/erincatto/box2d/blob/main/docs/questions.md)).
- Snapshots: Box2D 3.2 snapshots are experimental and "cover the whole world"; rollback is deterministic only if game code is ([known limitations](https://github.com/erincatto/box2d/blob/main/docs/known_limitations.md)). For replays, storing map, seed and version is simpler and smaller than storing snapshots.

## Shortlist (to benchmark on the reference machine; no winner chosen)

1. `box2d3-wasm` 6.0.0 (Box2D 3.2), flavours `compat` and `deluxe`.
   - Prove: p95 step time at the target load (1500 marbles plus shots) on the Air in Chrome 150, rendering at the same time; whether SIMD alone or SIMD plus threads helps on two cores; whether a custom build (SIMD without threads, typed-array transform export, no embind per body) removes the 1-3 ms readback and the cross-origin-isolation requirement; that `isBullet` shots do not tunnel through spinners and blocks in the real map; state hash identical across Chrome, Firefox, Safari and Node; that the two-maintainer wrapper is acceptable or that we can build and pin our own.
2. Rapier 0.21 (`rapier2d-simd-compat`, `rapier2d-deterministic-compat`).
   - Prove: p95 step time on the Air at the same load; the cost of the deterministic build there; 2.4 MB WASM load time on the target; CCD behaviour with blocks removed during play (issue #985 class) on 0.21; restoreSnapshot leak (#990) irrelevant if we never restore; cross-browser identical hashes for the `-deterministic` build; unit scaling against the 400 units/s default cap.
3. Purpose-built circle solver (struct-of-arrays, grid, swept circle).
   - Prove: it beats the Box2D and Rapier numbers on the Air at the same load, is stable for marbles settling in cups and shots against blocks, flings marbles properly from spinners, and is bit-identical across engines (Chrome, Firefox, Safari, Node) while using only IEEE-exact operations.
4. Matter.js 0.20, as the control only.
   - Prove: whether it already meets the frame budget at the real caps (260 marbles, 500 shots) on the Air, and what adding a swept check for shots and moving-spinner velocity costs. If it passes at the target counts and with those fixes, the extra engines are not needed; the data above say it will not hold at thousands.

Not shortlisted: Planck.js (97 ms at 1500 marbles; 42-224 ms for 1000 shots in my scene), `phaser-box2d` (21 ms at 1500 marbles and 11.5 ms for 1000 shots, JS, no types, docs not licensed for commercial use), older Box2D ports (superseded by v3).

## Open gaps

- Nothing here was measured on a 2015 Intel Air, in a browser, or in a Web Worker. Numbers are Node on Apple Silicon. Browser WASM tier-up, memory, GC pauses and thermal throttling on a fanless dual-core are unknown. Render cost on HD Graphics 6000 is unmeasured and may dominate.
- Only one machine, so cross-machine and cross-browser determinism is documented, not verified, for every engine.
- Scene fidelity: no sensors or gate/cup events, no team layers, no block destruction, no shot-versus-shot cancelling, no 180 s soak (10,800 steps; mine ran 690). Solver settings were not equalised. Marble dynamics differ between engines, so loads differ.
- Rapier and Box2D tuning was not explored (substeps, soft-CCD, restitution threshold, speed caps, contact recycling). Results at defaults can move.
- Box2D readback: a custom glue build was not tried. A SIMD-only WASM build was not built.
- The circle solver prototype is naive and partly incorrect (40 of 1000 shots escaped).
- Chromebooks, tablets and phones are untested; the brief names them as targets.
- Published performance evidence is thin: no independent benchmark at this body count for any engine. `rozgames` and the nape-js benchmark page should not be relied on.
- Maintenance claims are from GitHub and npm metadata on 2026-12-10 and can move: Planck 1.6.0 is in the repo changelog but not on npm; Rapier's next release will likely be breaking again.
- Unverified: V8's minimum CPU feature requirement for WASM SIMD on Broadwell (I expect it is met, but did not check); the exact base Box2D version Planck follows (README says only "rewrite of Box2D"); whether Chrome 150 on macOS 12 behaves identically to current Chrome for WASM features (it should, features landed in 74/91).

## Sources

Primary:

- Box2D: [repo](https://github.com/erincatto/box2d), [v3.2.0 release notes](https://github.com/erincatto/box2d/releases/tag/v3.2.0), [3.2 post](https://box2d.org/posts/2026/10/box2d-3.2/), [3.0 post](https://box2d.org/posts/2024/08/releasing-box2d-3.0/), [determinism post](https://box2d.org/posts/2024/08/determinism/), [docs/world.md](https://github.com/erincatto/box2d/blob/main/docs/world.md), [docs/questions.md](https://github.com/erincatto/box2d/blob/main/docs/questions.md), [docs/known_limitations.md](https://github.com/erincatto/box2d/blob/main/docs/known_limitations.md), [docs/best_practices.md](https://github.com/erincatto/box2d/blob/main/docs/best_practices.md), [simulation docs](https://box2d.org/documentation/md_simulation.html), [benchmark CSVs](https://github.com/erincatto/box2d/tree/main/benchmark), [CMakeLists](https://github.com/erincatto/box2d/blob/main/CMakeLists.txt).
- Box2D WASM: [box2d3-wasm](https://github.com/Birch-san/box2d3-wasm) and its [README](https://github.com/Birch-san/box2d3-wasm/blob/main/box2d3-wasm/README.md); [box2d-wasm (2.4)](https://github.com/Birch-san/box2d-wasm); [phaser-box2d](https://github.com/phaserjs/phaser-box2d); [box2d.js](https://github.com/kripken/box2d.js); [box2d.ts](https://github.com/lusito/box2d.ts).
- Rapier: [repo](https://github.com/dimforge/rapier), [Rust changelog](https://github.com/dimforge/rapier/blob/master/CHANGELOG.md), [JS changelog](https://github.com/dimforge/rapier/blob/master/bindings/typescript/CHANGELOG.md), [JS README](https://github.com/dimforge/rapier/blob/master/bindings/typescript/README.md), [build script](https://github.com/dimforge/rapier/blob/master/bindings/typescript/builds/prepare_builds/src/main.rs), [JS determinism docs](https://rapier.rs/docs/user_guides/javascript/determinism), [Rust determinism docs](https://rapier.rs/docs/user_guides/rust/determinism), [rigid bodies](https://rapier.rs/docs/user_guides/javascript/rigid_bodies), [colliders](https://rapier.rs/docs/user_guides/javascript/colliders), [PR 973](https://github.com/dimforge/rapier/pull/973), [issue 985](https://github.com/dimforge/rapier/issues/985), [issue 990](https://github.com/dimforge/rapier/issues/990).
- Matter.js: [repo](https://github.com/liabru/matter-js), [changelog](https://github.com/liabru/matter-js/blob/master/CHANGELOG.md), [Body docs](https://brm.io/matter-js/docs/classes/Body.html), issues [#5](https://github.com/liabru/matter-js/issues/5), [#820](https://github.com/liabru/matter-js/issues/820), [#1174](https://github.com/liabru/matter-js/issues/1174).
- Planck.js: [repo](https://github.com/piqnt/planck.js), [changelog](https://github.com/piqnt/planck.js/blob/master/CHANGELOG.md), issues [#181](https://github.com/piqnt/planck.js/issues/181), [#271](https://github.com/piqnt/planck.js/issues/271), [#282](https://github.com/piqnt/planck.js/issues/282).
- Platform: [WebAssembly features data](https://github.com/WebAssembly/website/blob/main/features.json), [WebAssembly Nondeterminism](https://github.com/WebAssembly/design/blob/main/Nondeterminism.md), [MDN SharedArrayBuffer](https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer), [ECMAScript spec](https://tc39.es/ecma262/), [Apple MacBook Air Early 2015 specs](https://support.apple.com/111956/), [Chrome system requirements](https://support.google.com/chrome/answer/95346).
- npm registry metadata (versions, dates, sizes) queried 2026-12-10 for `matter-js`, `planck`, `@dimforge/rapier2d*`, `box2d3-wasm`, `box2d-wasm`, `phaser-box2d`.

Secondary (lower trust):

- [MacRumors on Chrome 150 and macOS 12](https://www.macrumors.com/2026/01/12/google-chrome-150-last-version-support-macos-12/); [Apple community thread on latest macOS for the 2015 Air](https://discussions.apple.com/thread/255159916).
- [godot-rapier v0.35 comparison](https://godot.rapier.rs/blog/v0-35-0/) (affiliated with the Rapier integration, unstated hardware).
- [`@box2d/benchmark` README](https://github.com/lusito/box2d.ts/blob/master/packages/benchmark/README.md) (old bench2d numbers, 2020).
- [rozgames article](https://rozgames.com/article/physics-engines-browser-games-tested) (clean-looking tables, no versions or variance, arithmetic error; do not rely on it).
- [nape-js benchmark page](https://napejs.org/benchmark.html) (vendor, empty results table, runs on the visitor's machine).
- [javascript-physics-library-tests](https://github.com/isaac-mason/javascript-physics-library-tests) (2016, qualitative).

## Appendix A: harness (`bench3.mjs`)

Run `npm i matter-js planck @dimforge/rapier2d-compat @dimforge/rapier2d-simd-compat @dimforge/rapier2d-deterministic-compat box2d3-wasm phaser-box2d` in an empty directory, save as `bench3.mjs`, then for example `node bench3.mjs box2d-compat marbles 9 1500` or `node bench3.mjs rapier-simd shots 9 1000`. Engines: `matter planck phaser rapier rapier-simd rapier-det box2d-compat box2d-deluxe1 box2d-deluxe2`. Prints one JSON line.

<details>
<summary>bench3.mjs</summary>

```js
// usage: node bench.mjs <engine> <mode> [shotSpeedPerStep] [count]
// engines: matter planck rapier rapier-simd rapier-det box2d-compat box2d-deluxe1 box2d-deluxe2
// modes: marbles | shots
import { performance } from 'node:perf_hooks';

const [engineName, mode = 'marbles', speedArg = '9', countArg] = process.argv.slice(2);
const W = 1200, H = 720, S = 0.02, DT = 1 / 60; // S = metres per unit
const SHOT_SPEED = Number(speedArg) * 60; // units per second
const COUNT = Number(countArg ?? (mode === 'marbles' ? 1500 : 1000));
const WARM = 90, STEPS = 600;

function rng(seed) { let a = seed >>> 0; return () => { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }
const rand = rng(12345);

// ---- scene description (y up, units) ----
const statics = []; // {kind:'circle'|'box', x,y,r|hx,hy,a}
const spinners = [];
const placed = [];
function place(rad, xmin, xmax, ymin, ymax) {
  for (let i = 0; i < 50000; i++) {
    const x = xmin + rand() * (xmax - xmin), y = ymin + rand() * (ymax - ymin);
    if (placed.every(p => Math.hypot(p.x - x, p.y - y) > p.rad + rad)) { placed.push({ x, y, rad }); return { x, y }; }
  }
  throw new Error('place failed');
}
for (let i = 0; i < 8; i++) { const p = place(60, 70, 1130, 110, 630); spinners.push({ x: p.x, y: p.y, hx: 60, hy: 4, w: (i % 2 ? 1 : -1) * 3 }); }
for (let i = 0; i < 20; i++) { const p = place(30, 40, 1160, 90, 650); statics.push({ kind: 'box', x: p.x, y: p.y, hx: 30, hy: 3, a: rand() * Math.PI }); }
for (let i = 0; i < 12; i++) { const p = place(28, 40, 1160, 90, 650); statics.push({ kind: 'box', x: p.x, y: p.y, hx: 20, hy: 20, a: 0 }); }
for (let i = 0; i < 160; i++) { const p = place(13, 40, 1160, 90, 650); statics.push({ kind: 'circle', x: p.x, y: p.y, r: 5 }); }
// border: thin (6 unit) walls
if (mode === 'shots') {
  statics.push({ kind: 'box', x: W / 2, y: -3, hx: W / 2 + 6, hy: 3, a: 0 }, { kind: 'box', x: W / 2, y: H + 3, hx: W / 2 + 6, hy: 3, a: 0 });
}
statics.push({ kind: 'box', x: -3, y: H / 2, hx: 3, hy: mode === 'shots' ? H / 2 + 6 : 800, a: 0 }, { kind: 'box', x: W + 3, y: H / 2, hx: 3, hy: mode === 'shots' ? H / 2 + 6 : 800, a: 0 });
const R = mode === 'marbles' ? 6 : 3;
const balls = []; // {x,y,vx,vy}
if (mode === 'marbles') {
  const perRow = 85;
  for (let i = 0; i < COUNT; i++) balls.push({ x: 20 + (i % perRow) * 13.5 + (Math.floor(i / perRow) % 2) * 6, y: 670 + Math.floor(i / perRow) * 13, vx: 0, vy: 0 });
} else {
  const occupied = [...statics.filter(s => s.kind === 'circle'), ...statics.filter(s => s.kind === 'box').map(s => ({ x: s.x, y: s.y })), ...spinners];
  while (balls.length < COUNT) {
    const x = 15 + rand() * (W - 30), y = 15 + rand() * (H - 30);
    if (occupied.some(o => Math.hypot(o.x - x, o.y - y) < 50)) continue;
    const a = rand() * Math.PI * 2;
    balls.push({ x, y, vx: Math.cos(a) * SHOT_SPEED, vy: Math.sin(a) * SHOT_SPEED });
  }
}
const GRAV = mode === 'marbles' ? 1000 : 0; // units/s^2 downward
const REST = mode === 'marbles' ? 0.3 : 1.0;

// ---- adapters: each returns {step(), pos(i)->[x,y] via readAll(out), respawn(i,x,y)} ----
async function makeMatter() {
  const Matter = (await import('matter-js')).default;
  const { Engine, Bodies, Body, Composite } = Matter;
  const engine = Engine.create({ gravity: { x: 0, y: GRAV ? 1 : 0, scale: 0.001 } });
  const world = engine.world;
  const Y = y => -y; // mirror to y-down
  for (const s of statics) {
    if (s.kind === 'circle') Composite.add(world, Bodies.circle(s.x, Y(s.y), s.r, { isStatic: true }));
    else Composite.add(world, Bodies.rectangle(s.x, Y(s.y), s.hx * 2, s.hy * 2, { isStatic: true, angle: -s.a }));
  }
  const spin = spinners.map(sp => { const b = Bodies.rectangle(sp.x, Y(sp.y), sp.hx * 2, sp.hy * 2, { isStatic: true }); Composite.add(world, b); return { b, w: -sp.w }; });
  const bodies = balls.map(b => {
    const body = Bodies.circle(b.x, Y(b.y), R, { restitution: REST, friction: mode === 'marbles' ? 0.05 : 0, frictionAir: 0, frictionStatic: 0, slop: 0.05 });
    Body.setVelocity(body, { x: b.vx * DT, y: -b.vy * DT });
    Composite.add(world, body); return body;
  });
  return {
    stats() { return { pairs: engine.pairs.list.length, bodies: Composite.allBodies(world).length }; },
    step() { for (const s of spin) { Body.setAngle(s.b, s.b.angle + s.w * DT); Body.setAngularVelocity(s.b, s.w * DT); } Engine.update(engine, 1000 / 60); },
    read(out) { for (let i = 0; i < bodies.length; i++) { out[2 * i] = bodies[i].position.x; out[2 * i + 1] = -bodies[i].position.y; } },
    respawn(i, x, y) { Body.setPosition(bodies[i], { x, y: Y(y) }); Body.setVelocity(bodies[i], { x: 0, y: 0 }); },
    setVel(i, vx, vy) { Body.setVelocity(bodies[i], { x: vx * DT, y: -vy * DT }); },
    info: 'matter-js ' + Matter.version,
  };
}
async function makePlanck() {
  const planck = await import('planck');
  const { World, Vec2, Circle, Box, Edge } = planck;
  const world = new World({ gravity: new Vec2(0, -GRAV * S) });
  if (process.env.NOCCD) world.setContinuousPhysics(false);
  for (const s of statics) {
    const b = world.createBody({ position: new Vec2(s.x * S, s.y * S), angle: s.a ?? 0 });
    if (s.kind === 'circle') b.createFixture(new Circle(s.r * S), { friction: 0.1, restitution: REST });
    else b.createFixture(new Box(s.hx * S, s.hy * S), { friction: 0.1, restitution: REST });
  }
  for (const sp of spinners) { const b = world.createBody({ type: 'kinematic', position: new Vec2(sp.x * S, sp.y * S), angularVelocity: sp.w }); b.createFixture(new Box(sp.hx * S, sp.hy * S), { restitution: REST }); }
  const bodies = balls.map(b => {
    const body = world.createBody({ type: 'dynamic', position: new Vec2(b.x * S, b.y * S), linearVelocity: new Vec2(b.vx * S, b.vy * S), bullet: mode === 'shots' });
    body.createFixture(new Circle(R * S), { density: 1, friction: mode === 'marbles' ? 0.05 : 0, restitution: REST }); return body;
  });
  return {
    step() { world.step(DT, 8, 3); },
    stats() { return { contacts: world.getContactCount(), bodies: world.getBodyCount() }; },
    read(out) { for (let i = 0; i < bodies.length; i++) { const p = bodies[i].getPosition(); out[2 * i] = p.x / S; out[2 * i + 1] = p.y / S; } },
    setVel(i, vx, vy) { bodies[i].setLinearVelocity(new Vec2(vx * S, vy * S)); },
    respawn(i, x, y) { bodies[i].setPosition(new Vec2(x * S, y * S)); bodies[i].setLinearVelocity(new Vec2(0, 0)); bodies[i].setAwake(true); },
    info: 'planck 1.5.1',
  };
}
async function makeRapier(pkg) {
  const RAPIER = (await import(pkg)).default;
  await RAPIER.init();
  const world = new RAPIER.World({ x: 0, y: -GRAV * S });
  world.timestep = DT;
  for (const s of statics) {
    const d = s.kind === 'circle' ? RAPIER.ColliderDesc.ball(s.r * S) : RAPIER.ColliderDesc.cuboid(s.hx * S, s.hy * S).setRotation(s.a ?? 0);
    d.setTranslation(s.x * S, s.y * S).setRestitution(REST).setFriction(0.1);
    world.createCollider(d);
  }
  for (const sp of spinners) {
    const rb = world.createRigidBody(RAPIER.RigidBodyDesc.kinematicVelocityBased().setTranslation(sp.x * S, sp.y * S).setAngvel(sp.w));
    world.createCollider(RAPIER.ColliderDesc.cuboid(sp.hx * S, sp.hy * S).setRestitution(REST), rb);
  }
  const bodies = balls.map(b => {
    const rb = world.createRigidBody(RAPIER.RigidBodyDesc.dynamic().setTranslation(b.x * S, b.y * S).setLinvel(b.vx * S, b.vy * S).setCcdEnabled(mode === 'shots'));
    world.createCollider(RAPIER.ColliderDesc.ball(R * S).setDensity(1).setRestitution(REST).setFriction(mode === 'marbles' ? 0.05 : 0), rb);
    return rb;
  });
  return {
    step() { world.step(); },
    read(out) { for (let i = 0; i < bodies.length; i++) { const p = bodies[i].translation(); out[2 * i] = p.x / S; out[2 * i + 1] = p.y / S; } },
    setVel(i, vx, vy) { bodies[i].setLinvel({ x: vx * S, y: vy * S }, false); },
    respawn(i, x, y) { bodies[i].setTranslation({ x: x * S, y: y * S }, true); bodies[i].setLinvel({ x: 0, y: 0 }, true); },
    info: pkg,
  };
}
async function makeBox2D(flavour, workers) {
  const Box2DFactory = (await import(`box2d3-wasm/${flavour}`)).default;
  const b2 = await Box2DFactory(flavour === 'deluxe' ? { pthreadCount: workers } : {});
  const wd = b2.b2DefaultWorldDef();
  wd.gravity = new b2.b2Vec2(0, -GRAV * S);
  if (flavour === 'deluxe') wd.workerCount = workers;
  const worldId = b2.b2CreateWorld(wd);
  const sd = b2.b2DefaultShapeDef(); sd.density = 1; sd.material.friction = 0.1; sd.material.restitution = REST;
  for (const s of statics) {
    const bd = b2.b2DefaultBodyDef(); bd.position = new b2.b2Vec2(s.x * S, s.y * S);
    const id = b2.b2CreateBody(worldId, bd);
    if (s.kind === 'circle') { const c = new b2.b2Circle(); c.center = new b2.b2Vec2(0, 0); c.radius = s.r * S; b2.b2CreateCircleShape(id, sd, c); }
    else { b2.b2CreatePolygonShape(id, sd, b2.b2MakeOffsetBox(s.hx * S, s.hy * S, new b2.b2Vec2(0, 0), b2.b2MakeRot(s.a ?? 0))); }
  }
  for (const sp of spinners) {
    const bd = b2.b2DefaultBodyDef(); bd.type = b2.b2BodyType.b2_kinematicBody; bd.position = new b2.b2Vec2(sp.x * S, sp.y * S); bd.angularVelocity = sp.w;
    const id = b2.b2CreateBody(worldId, bd); b2.b2CreatePolygonShape(id, sd, b2.b2MakeBox(sp.hx * S, sp.hy * S));
  }
  const ids = balls.map(b => {
    const bd = b2.b2DefaultBodyDef(); bd.type = b2.b2BodyType.b2_dynamicBody; bd.position = new b2.b2Vec2(b.x * S, b.y * S);
    bd.linearVelocity = new b2.b2Vec2(b.vx * S, b.vy * S); bd.isBullet = mode === 'shots';
    const id = b2.b2CreateBody(worldId, bd);
    const sdd = b2.b2DefaultShapeDef(); sdd.density = 1; sdd.material.friction = mode === 'marbles' ? 0.05 : 0; sdd.material.restitution = REST;
    const c = new b2.b2Circle(); c.center = new b2.b2Vec2(0, 0); c.radius = R * S; b2.b2CreateCircleShape(id, sdd, c);
    return id;
  });
  return {
    step() { b2.b2World_Step(worldId, DT, 4); },
    read(out) { for (let i = 0; i < ids.length; i++) { const p = b2.b2Body_GetPosition(ids[i]); out[2 * i] = p.x / S; out[2 * i + 1] = p.y / S; p.delete?.(); } },
    setVel(i, vx, vy) { const v = new b2.b2Vec2(vx * S, vy * S); b2.b2Body_SetLinearVelocity(ids[i], v); v.delete(); },
    respawn(i, x, y) { b2.b2Body_SetTransform(ids[i], new b2.b2Vec2(x * S, y * S), b2.b2MakeRot(0)); b2.b2Body_SetLinearVelocity(ids[i], new b2.b2Vec2(0, 0)); },
    info: `box2d3-wasm ${flavour}${flavour === 'deluxe' ? ' workers=' + workers : ''}`,
    hash: () => b2.b2World_GetStateHash(worldId),
  };
}


async function makePhaser() {
  const P = await import('phaser-box2d/dist/PhaserBox2D.js');
  P.b2CreateWorldArray(); const wd = P.b2DefaultWorldDef(); wd.gravity = new P.b2Vec2(0, -GRAV * S);
  const worldId = P.b2CreateWorld(wd);
  const mk = () => { const d = P.b2DefaultShapeDef(); d.density = 1; d.friction = 0.1; d.restitution = REST; return d; };
  for (const s of statics) {
    const bd = P.b2DefaultBodyDef(); bd.position = new P.b2Vec2(s.x * S, s.y * S);
    const id = P.b2CreateBody(worldId, bd);
    if (s.kind === 'circle') P.b2CreateCircleShape(id, mk(), new P.b2Circle(new P.b2Vec2(0, 0), s.r * S));
    else P.b2CreatePolygonShape(id, mk(), P.b2MakeOffsetBox(s.hx * S, s.hy * S, new P.b2Vec2(0, 0), s.a ?? 0));
  }
  for (const sp of spinners) {
    const bd = P.b2DefaultBodyDef(); bd.type = P.b2BodyType.b2_kinematicBody; bd.position = new P.b2Vec2(sp.x * S, sp.y * S); bd.angularVelocity = sp.w;
    const id = P.b2CreateBody(worldId, bd); P.b2CreatePolygonShape(id, mk(), P.b2MakeBox(sp.hx * S, sp.hy * S));
  }
  const ids = balls.map(b => {
    const bd = P.b2DefaultBodyDef(); bd.type = P.b2BodyType.b2_dynamicBody; bd.position = new P.b2Vec2(b.x * S, b.y * S);
    bd.linearVelocity = new P.b2Vec2(b.vx * S, b.vy * S); bd.isBullet = mode === 'shots';
    const id = P.b2CreateBody(worldId, bd);
    const d = mk(); d.friction = mode === 'marbles' ? 0.05 : 0;
    P.b2CreateCircleShape(id, d, new P.b2Circle(new P.b2Vec2(0, 0), R * S)); return id;
  });
  return {
    step() { P.b2World_Step(worldId, DT, 4); },
    read(out) { for (let i = 0; i < ids.length; i++) { const p = P.b2Body_GetPosition(ids[i]); out[2 * i] = p.x / S; out[2 * i + 1] = p.y / S; } },
    setVel(i, vx, vy) { P.b2Body_SetLinearVelocity(ids[i], new P.b2Vec2(vx * S, vy * S)); },
    respawn(i, x, y) { P.b2Body_SetTransform(ids[i], new P.b2Vec2(x * S, y * S), P.b2MakeRot(0)); P.b2Body_SetLinearVelocity(ids[i], new P.b2Vec2(0, 0)); },
    info: 'phaser-box2d 1.1.0 (pure JS, Box2D v3.0 port)',
  };
}

const makers = {
  phaser: makePhaser,
  matter: makeMatter, planck: makePlanck,
  rapier: () => makeRapier('@dimforge/rapier2d-compat'),
  'rapier-simd': () => makeRapier('@dimforge/rapier2d-simd-compat'),
  'rapier-det': () => makeRapier('@dimforge/rapier2d-deterministic-compat'),
  'box2d-compat': () => makeBox2D('compat', 0),
  'box2d-deluxe1': () => makeBox2D('deluxe', 1),
  'box2d-deluxe2': () => makeBox2D('deluxe', 2),
};
const sim = await makers[engineName]();
const pos = new Float64Array(balls.length * 2);
const stepTimes = [], readTimes = [], ctrlTimes = []; let respawnCount = 0; const prev = new Float64Array(balls.length * 2); balls.forEach((b, i) => { prev[2*i] = b.x; prev[2*i+1] = b.y; }); let meanSpeed = 0;
for (let s = 0; s < WARM + STEPS; s++) {
  const t0 = performance.now();
  sim.step();
  const t1 = performance.now();
  sim.read(pos);
  const t2 = performance.now();
  let t3 = t2;
  if (mode === 'shots') {
    for (let i = 0; i < balls.length; i++) { const dx = pos[2*i] - prev[2*i], dy = pos[2*i+1] - prev[2*i+1]; const n = Math.hypot(dx, dy); if (n > 1e-9) sim.setVel(i, dx / n * SHOT_SPEED, dy / n * SHOT_SPEED); }
    t3 = performance.now();
  }
  if (s === WARM + STEPS - 1) { let a = 0; for (let i = 0; i < balls.length; i++) a += Math.hypot(pos[2*i]-prev[2*i], pos[2*i+1]-prev[2*i+1]); meanSpeed = a / balls.length; }
  prev.set(pos);
  if (s >= WARM) { stepTimes.push(t1 - t0); readTimes.push(t2 - t1); ctrlTimes.push(t3 - t2); }
  if (mode === 'marbles') for (let i = 0; i < balls.length; i++) if (pos[2 * i + 1] < -20) { respawnCount++; sim.respawn(i, 30 + rand() * 1140, 740 + rand() * 160); }
}
let escaped = 0, bad = 0, inArena = 0, respawns = 0;
if (mode === 'shots') for (let i = 0; i < balls.length; i++) { const x = pos[2 * i], y = pos[2 * i + 1]; if (!(x === x) || !(y === y)) bad++; else if (x < -2 || x > W + 2 || y < -2 || y > H + 2) escaped++; }
for (let i = 0; i < balls.length; i++) if (pos[2*i+1] > 0 && pos[2*i+1] < H) inArena++;
const q = (a, p) => a.slice().sort((x, y) => x - y)[Math.floor(a.length * p)];
const mean = a => a.reduce((x, y) => x + y, 0) / a.length;
console.log(JSON.stringify({ stats: sim.stats?.(), engine: sim.info, mode, count: COUNT, shotUnitsPerStep: mode === 'shots' ? Number(speedArg) : undefined, stepMean: +mean(stepTimes).toFixed(3), stepP50: +q(stepTimes, 0.5).toFixed(3), stepP95: +q(stepTimes, 0.95).toFixed(3), stepMax: +Math.max(...stepTimes).toFixed(2), readMean: +mean(readTimes).toFixed(3), ctrlMean: +mean(ctrlTimes).toFixed(3), meanSpeedUnitsPerStep: +meanSpeed.toFixed(2), inArena, respawnCount, escaped: mode === 'shots' ? escaped : undefined, nan: bad || undefined }));
process.exit(0);
```

</details>

## Appendix B: circle-solver prototype (adapter for the same harness)

Replace the `makers` table and `const sim = await makers[engineName]();` with `const sim = makeCustom();` and paste the function below after the scene code. It is a throwaway and has known defects (see "Purpose-built circle solver").

<details>
<summary>makeCustom</summary>

```js
// ---- purpose-built circle solver (throwaway): uniform grid, swept circle vs static shapes, impulse+position pass for circle pairs ----
function makeCustom() {
  const N = balls.length;
  const x = new Float64Array(N), y = new Float64Array(N), vx = new Float64Array(N), vy = new Float64Array(N);
  balls.forEach((b, i) => { x[i] = b.x; y[i] = b.y; vx[i] = b.vx * DT; vy[i] = b.vy * DT; }); // per-step velocities
  const g = GRAV * DT * DT;
  // static shapes: type 0 circle, 1 obb (spinner flag)
  const shp = [];
  for (const s of statics) {
    if (s.kind === 'circle') shp.push({ t: 0, x: s.x, y: s.y, r: s.r, bound: s.r });
    else shp.push({ t: 1, x: s.x, y: s.y, hx: s.hx, hy: s.hy, c: Math.cos(s.a ?? 0), s: Math.sin(s.a ?? 0), w: 0, bound: Math.hypot(s.hx, s.hy) });
  }
  const spin = [];
  for (const sp of spinners) { const o = { t: 1, x: sp.x, y: sp.y, hx: sp.hx, hy: sp.hy, c: 1, s: 0, a: 0, w: sp.w * DT, bound: Math.hypot(sp.hx, sp.hy), spin: true }; shp.push(o); spin.push(o); }
  const CELL = 48, GW = Math.ceil((W + 100) / CELL), GH = Math.ceil((H + 400) / CELL), OFFX = 50, OFFY = 50;
  const cellOf = (px, py) => { const cx = Math.min(GW - 1, Math.max(0, Math.floor((px + OFFX) / CELL))), cy = Math.min(GH - 1, Math.max(0, Math.floor((py + OFFY) / CELL))); return cy * GW + cx; };
  const sgrid = Array.from({ length: GW * GH }, () => []);
  shp.forEach((o, id) => { const r = o.bound + R + 12; for (let cy = Math.floor((o.y - r + OFFY) / CELL); cy <= Math.floor((o.y + r + OFFY) / CELL); cy++) for (let cx = Math.floor((o.x - r + OFFX) / CELL); cx <= Math.floor((o.x + r + OFFX) / CELL); cx++) if (cx >= 0 && cy >= 0 && cx < GW && cy < GH) sgrid[cy * GW + cx].push(id); });
  const head = new Int32Array(GW * GH), next = new Int32Array(N);
  const rest = REST;
  // first hit of segment p->p+d (circle radius R) against shape o; returns t in [0,1] and normal via out
  const hit = { t: 0, nx: 0, ny: 0, ox: 0, oy: 0 };
  function sweep(o, px, py, dx, dy) {
    if (o.t === 0) {
      const rr = o.r + R, fx = px - o.x, fy = py - o.y;
      const a = dx * dx + dy * dy, b = fx * dx + fy * dy, c = fx * fx + fy * fy - rr * rr;
      if (c <= 0) { if (b >= 0) return false; hit.t = 0; const d = Math.sqrt(fx * fx + fy * fy) || 1; hit.nx = fx / d; hit.ny = fy / d; hit.ox = 0; hit.oy = 0; return true; }
      if (a === 0) return false;
      const disc = b * b - a * c; if (disc < 0 || b >= 0) return false;
      const t = (-b - Math.sqrt(disc)) / a; if (t > 1) return false;
      hit.t = t; const qx = fx + dx * t, qy = fy + dy * t; hit.nx = qx / rr; hit.ny = qy / rr; hit.ox = 0; hit.oy = 0; return true;
    }
    // obb: transform to local frame, expanded box slab test (corner rounding ignored)
    let lx = (px - o.x) * o.c + (py - o.y) * o.s, ly = -(px - o.x) * o.s + (py - o.y) * o.c;
    const ldx = dx * o.c + dy * o.s, ldy = -dx * o.s + dy * o.c;
    const ex = o.hx + R, ey = o.hy + R;
    let t0 = 0, t1 = 1, nlx = 0, nly = 0;
    for (let ax = 0; ax < 2; ax++) {
      const p = ax ? ly : lx, d = ax ? ldy : ldx, e = ax ? ey : ex;
      if (d === 0) { if (p < -e || p > e) return false; continue; }
      let ta = (-e - p) / d, tb = (e - p) / d, sg = -1; if (ta > tb) { const tmp = ta; ta = tb; tb = tmp; sg = 1; }
      if (ta > t0) { t0 = ta; nlx = ax ? 0 : sg * -1 * -1; nly = ax ? sg * -1 * -1 : 0; if (ax) { nly = d > 0 ? -1 : 1; nlx = 0; } else { nlx = d > 0 ? -1 : 1; nly = 0; } }
      if (tb < t1) t1 = tb; if (t0 > t1) return false;
    }
    if (t0 <= 0 && !(Math.abs(lx) < ex && Math.abs(ly) < ey)) return false;
    if (t0 <= 0) { // already overlapping: push along smallest penetration axis
      const px2 = ex - Math.abs(lx), py2 = ey - Math.abs(ly);
      if (px2 < py2) { nlx = lx < 0 ? -1 : 1; nly = 0; } else { nlx = 0; nly = ly < 0 ? -1 : 1; }
      hit.t = 0;
    } else hit.t = t0;
    hit.nx = nlx * o.c - nly * o.s; hit.ny = nlx * o.s + nly * o.c;
    if (o.spin) { const rx = px + dx * hit.t - o.x, ry = py + dy * hit.t - o.y; hit.ox = -o.w * ry; hit.oy = o.w * rx; } else { hit.ox = 0; hit.oy = 0; }
    return true;
  }
  const stamp = new Int32Array(shp.length); let stampId = 0;
  function moveBall(i) {
    let rem = 1;
    for (let bounce = 0; bounce < 4 && rem > 1e-6; bounce++) {
      const dx = vx[i] * rem, dy = vy[i] * rem;
      stampId++;
      let best = 2, bnx = 0, bny = 0, box = 0, boy = 0, found = false;
            // cells along the path (coarse: bounding box cells)
      const cx0 = Math.floor((Math.min(x[i], x[i] + dx) + OFFX) / CELL), cx1 = Math.floor((Math.max(x[i], x[i] + dx) + OFFX) / CELL);
      const cy0 = Math.floor((Math.min(y[i], y[i] + dy) + OFFY) / CELL), cy1 = Math.floor((Math.max(y[i], y[i] + dy) + OFFY) / CELL);
      for (let cy = Math.max(0, cy0); cy <= Math.min(GH - 1, cy1); cy++) for (let cx = Math.max(0, cx0); cx <= Math.min(GW - 1, cx1); cx++) {
        const lst = sgrid[cy * GW + cx];
        for (let k = 0; k < lst.length; k++) {
          const sid = lst[k]; if (stamp[sid] === stampId) continue; stamp[sid] = stampId;
          const o = shp[sid];
          const fx = x[i] - o.x, fy = y[i] - o.y, dd = dx * dx + dy * dy;
          let tc = dd > 0 ? -(fx * dx + fy * dy) / dd : 0; tc = tc < 0 ? 0 : tc > 1 ? 1 : tc;
          const qx = fx + dx * tc, qy = fy + dy * tc, rb = o.bound + R + 0.01;
          if (qx * qx + qy * qy > rb * rb) continue;
          if (sweep(o, x[i], y[i], dx, dy) && hit.t < best) { best = hit.t; bnx = hit.nx; bny = hit.ny; box = hit.ox; boy = hit.oy; found = true; }
        }
      }
      if (!found) { x[i] += dx; y[i] += dy; return; }
      x[i] += dx * best + bnx * 1e-4; y[i] += dy * best + bny * 1e-4;
      const rvx = vx[i] - box, rvy = vy[i] - boy, vn = rvx * bnx + rvy * bny;
      if (vn < 0) { vx[i] -= (1 + rest) * vn * bnx; vy[i] -= (1 + rest) * vn * bny; }
      rem *= 1 - best;
    }
  }
  const D2 = (2 * R) * (2 * R);
  const PC = 16, PW = Math.ceil((W + 100) / PC), PH = Math.ceil((H + 400) / PC);
  const phead = new Int32Array(PW * PH);
  return {
    step() {
      for (const o of spin) { o.a += o.w; o.c = Math.cos(o.a); o.s = Math.sin(o.a); }
      for (let i = 0; i < N; i++) { vy[i] -= g; moveBall(i); }
      // circle-circle via grid
      phead.fill(-1);
      for (let i = 0; i < N; i++) { const cx = Math.min(PW - 1, Math.max(0, Math.floor((x[i] + OFFX) / PC))), cy = Math.min(PH - 1, Math.max(0, Math.floor((y[i] + OFFY) / PC))); const c = cy * PW + cx; next[i] = phead[c]; phead[c] = i; }
      for (let it = 0; it < 3; it++) for (let i = 0; i < N; i++) {
        const cx = Math.floor((x[i] + OFFX) / PC), cy = Math.floor((y[i] + OFFY) / PC);
        for (let yy = Math.max(0, cy - 1); yy <= Math.min(PH - 1, cy + 1); yy++) for (let xx = Math.max(0, cx - 1); xx <= Math.min(PW - 1, cx + 1); xx++) {
          for (let j = phead[yy * PW + xx]; j !== -1; j = next[j]) {
            if (j <= i) continue;
            const dx = x[j] - x[i], dy = y[j] - y[i], d2 = dx * dx + dy * dy;
            if (d2 >= D2 || d2 === 0) continue;
            const d = Math.sqrt(d2), nx = dx / d, ny = dy / d, pen = (2 * R - d) * 0.5;
            x[i] -= nx * pen; y[i] -= ny * pen; x[j] += nx * pen; y[j] += ny * pen;
            const rv = (vx[j] - vx[i]) * nx + (vy[j] - vy[i]) * ny;
            if (rv < 0) { const imp = -(1 + rest) * rv * 0.5; vx[i] -= imp * nx; vy[i] -= imp * ny; vx[j] += imp * nx; vy[j] += imp * ny; }
          }
        }
      }
    },
    read(out) { for (let i = 0; i < N; i++) { out[2 * i] = x[i]; out[2 * i + 1] = y[i]; } },
    respawn(i, px, py) { x[i] = px; y[i] = py; vx[i] = 0; vy[i] = 0; },
    info: 'custom-circle-solver (throwaway: grid + swept circle vs statics + 3 iters pair pass; no friction/spin)',
  };
}
```

</details>
