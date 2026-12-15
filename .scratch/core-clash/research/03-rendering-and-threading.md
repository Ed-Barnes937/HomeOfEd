# 03 - Rendering and threading options on old hardware

Ticket: `.scratch/core-clash/issues/03-rendering-and-threading.md`
Researched: 2026-12-10. Primary sources are marked; anything secondary or inferred is labelled.

## Summary

- **No source gives a trustworthy "N sprites at 60 fps on Intel integrated graphics" number.** Public figures for Canvas 2D (roughly 500 to 3,000 draws a frame) and instanced WebGL (tens of thousands) are blog and forum claims with no stated hardware. The only hard numbers for this kind of workload are this repo's own, and none were taken on an Intel Air. The sprite-count question can only be settled by the bake-off (ticket 06).
- **WebGPU is the weakest candidate for this machine.** Chrome ships it on macOS with no published hardware gate, and Dawn's Metal backend has explicit workarounds for Intel Gen7 and Gen8 (a 2015 Air is Gen8). But there is no primary evidence that a Broadwell HD 6000 gets a working adapter, and PixiJS's maintainers say WebGPU is not automatically faster and recommend WebGL for production. Probe it, do not build on it.
- **The reference machine's Chrome is frozen.** A 2015 MacBook Air tops out at macOS 12 Monterey, and Chrome 150 is the last Chrome that supports Monterey (Chrome 151 needs macOS 13). So the real browser on that Air is Chrome 150 or older, with no updates since mid-2026.
- **Thread split.** The cost that matters is the sim step (hundreds of circles, 1x to 4x steps per frame), not drawing. A worker is the only way to keep the frame rate when the step is slow. On a dual-core 15 W chip it also competes with the compositor and GPU process, which nobody has measured.
- **This repo already built the worker pattern** (silt, ADR 0036): shared memory, a live main-thread fallback, COOP/COEP served by app code. Its lessons carry over, with one gap: silt renders the latest state with no interpolation, and Core Clash needs interpolation.
- **Biggest repo lesson.** Silt's audit was wrong about half its predictions, and nobody has run silt on the reference Air (the worker was approved with that measurement waived). Treat every number below as "fast Mac, or unmeasured".

## 1. The reference machine

- MacBook Air (13-inch, Early 2015): Intel HD Graphics 6000 listed on Apple's spec page; 1.6 GHz dual-core Core i5 (primary: https://support.apple.com/111956/). The 1440x900 panel and the i5-5250U part name come from reviews (secondary: https://www.laptopmag.com/uk/reviews/laptops/apple-macbook-air-13-early-2015). The 13-inch Air had no Retina panel until 2018, so DPR is 1 on it. A Retina 13-inch laptop is a different machine (DPR 2, about 3x the pixels), so test both DPRs.
- Apple lists macOS Ventura as supporting Air models from 2018 onward (primary: https://support.apple.com/en-us/102861), so the Early 2015 Air stops at Monterey. Apple's archived Monterey list (HT212551, https://support.apple.com/HT212551) includes it.
- Chrome 150 is the last release for macOS 12, and Chrome 151 needs macOS 13. Sourced to chromestatus via MacRumors (secondary: https://www.macrumors.com/2026/01/12/google-chrome-150-last-version-support-macos-12/). 9to5Google dates Chrome 151 as tentatively 2026-07-28 (secondary: https://9to5google.com/2026/01/23/google-chrome-ending-support-for-macos-monterey-in-july-2026/). Monterey Macs keep running Chrome 150 with a warning bar and no updates.
  - Consequence: any Chrome feature added after 150 is unavailable on that Air. The WebGPU "Intel Gen12+" entry (Chrome 144, Linux) is irrelevant to it.
- Possible mismatch, flagged in Open gaps: the household's "old Intel MacBook Air" in `.scratch/wotd-speech-support/issues/01-say-it-silent-on-old-mac-safari.md` runs Safari 26.5, not Chrome. I did not verify which macOS versions Safari 26 supports; it may mean that Air is newer than 2015. Either way it is a Safari target.

## 2. External comparison

### 2.1 Canvas 2D

- MDN's optimisation list (primary: https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas) says:
  - Pre-render repeated primitives to an offscreen canvas.
  - Use integer coordinates.
  - Do not scale images inside `drawImage`.
  - Layer several canvases by change rate.
  - Scale with CSS transforms, or use a smaller canvas scaled up.
  - Pass `alpha: false`.
  - Batch calls and avoid state changes.
  - Avoid `shadowBlur`.
  - Avoid text.
  - Be careful with heavy physics libraries.
- Each `drawImage` or `arc` costs a CPU-side call. The page says nothing about a per-frame ceiling.
- There is no batch-draw API. The 2014 WHATWG `drawImageBatch` proposal (https://wiki.whatwg.org/wiki/Canvas_Batch_drawImage) was last edited 2014-08-04, and the page does not say whether it was ever implemented. Treat it as not available.
- Chrome is moving 2D canvas rasterisation to Skia Graphite, but the Google announcement covers only Apple Silicon Macs (primary: https://blog.google/chromium/introducing-skia-graphite-chromes/, 2025-07-08). Intel Macs are not mentioned. I found no source saying Graphite or ANGLE-Metal is the default on Intel Macs, so the Air is presumably on the older Ganesh path. This is an inference, not verified.
- Public claims are weak. A forum report had 1,000 sprites at 60 fps in WebGL against 30 fps in Canvas (secondary, old, and the thread blamed GPU selection on a dual-GPU laptop: https://www.html5gamedevs.com/topic/26175-game-works-better-in-canvas-than-in-webgl/). A blog says "about 500 to 1,500 draw calls a frame on a mid-range CPU" (secondary: https://wildgames.io/blog/webgl-vs-canvas2d). None name hardware.

### 2.2 WebGL (raw instanced, or PixiJS)

- MDN's WebGL best practices (primary: https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices) says:
  - "If you have 1000 sprites to paint, try to do it as a single `drawArrays()` or `drawElements()` call", and use an atlas to avoid batch breaks.
  - Avoid `getError`, `get*Parameter` and `readPixels` in hot paths, because each forces a round trip to the GPU process.
  - Avoid `alpha: false` (can be emulated and slow).
  - To trade quality for speed, shrink `canvas.width` and `canvas.height` and keep the CSS size fixed. This is the cheap dynamic-resolution lever.
- Chromium's GPU driver bug list has "8x MSAA is slow for alpha:false WebGL contexts on Mac Intel" (primary: https://chromium.googlesource.com/chromium/src/+/refs/heads/main/gpu/config/gpu_driver_bug_list.json, id 259, capped to 4x). So avoid context-level antialiasing on Intel Macs. Use drawn circle edges (SDF or a pre-antialiased sprite) instead.
- PixiJS v8 (primary, but the figures are the vendor's own and come from unspecified, probably fast, hardware):
  - `ParticleContainer` claims "hundreds of thousands or millions of particles at high FPS" (https://pixijs.com/8.x/guides/components/scene-objects/particle-container). Position is the only dynamic property uploaded each frame by default, and rotation and colour are opt-in.
  - The v8 launch post reports a 100k-bunny Bunnymark at about 15 ms CPU and 2 ms GPU per frame with all sprites moving (https://pixijs.com/blog/pixi-v8-launches). It also says WebGPU "does not automatically guarantee improved performance" and that Pixi is often CPU-bound.
  - The renderers doc marks WebGL "Recommended" and WebGPU "Experimental ... Use the WebGL renderer for production applications" (https://pixijs.com/8.x/guides/components/renderers).
- Reading the above: for a few thousand circles the GPU is not the limit, and the limit is the CPU cost per sprite. Raw instancing with a typed array uploaded once per frame and one draw call is the lowest-CPU path; Pixi is a heavier dependency that adds batching and text support.
- Text in WebGL needs a glyph or SDF atlas. The game is meant to be icon-first, so text can live in DOM over the canvas and stay out of this decision.

### 2.3 WebGPU

- Chrome 113 enabled it on ChromeOS (Vulkan), Windows (D3D12) and macOS, with no published GPU or macOS-version list (primary: https://developer.chrome.com/blog/webgpu-release). The GPU Web implementation wiki lists Mac as shipped in 113 and only notes "Intel Gen12+: 144" for Linux (https://github.com/gpuweb/gpuweb/wiki/Implementation-Status).
- Dawn needs macOS 11 and Metal 2.3 since Chrome 134 (primary: https://developer.chrome.com/blog/new-in-webgpu-134). The Air on macOS 12 meets that on paper.
- Dawn's Metal backend contains explicit Intel Gen7 and Gen8 workarounds (primary, source: https://dawn.googlesource.com/dawn/+/refs/heads/main/src/dawn/native/metal/PhysicalDeviceMTL.mm, the `IsIntelGen7`/`IsIntelGen8` toggles near lines 570 and 700, read 2026-12-10). So Gen8 Macs are a case the code expects. It also applies a series of Intel-on-Mac workarounds (blit fallbacks for depth/stencil copies, bool-vector polyfills), which suggests the Intel Mac path is the least polished.
- Not verified: whether Chrome 150 on a Broadwell HD 6000 hands out a hardware adapter. I found no `webgpureport` result for that GPU. This is a 30-second check on the real Air (`chrome://gpu`, `webgpureport.org`).
- Even if it works, WebGPU only helps if the workload is CPU-bound on draw submission or needs compute. For sprites it offers instancing, as WebGL does. Its extra tools (render bundles, compute) buy little at this scale, and a WebGL path is still needed as a fallback for other browsers. Safari's status on old Intel Macs is unchecked.

### 2.4 Fill rate, DPR, canvas size, shadows, blur, text

- Pixel count is the lever: 1440x900 at DPR 1 is 1.3 MP; a 2560x1600 backing store (Retina 13-inch at DPR 2) is 4.1 MP. Arithmetic is mine.
- Blended area, not sprite count, was the dominant cost where the GPU was weak. The boids renderer used 62 px glow quads and the commit message says blended quad area was about 85% of frame cost on CPU raster (`git show 62077b3b`). At 1000 boids and DPR 2 that is about 15 M blended pixels a frame (1000 x 62 x 62 x 4, my arithmetic). A plain 12 px marble sprite is about 144 px and is negligible by comparison.
- Shadows, blur and glow: MDN says avoid `shadowBlur`. The repo measured why (section 3.2): per-sprite `shadowBlur` took 1000 boids from 8.3 ms to about 333 ms a frame on a GPU canvas. Pre-render glow to a sprite, once per colour.
- A resize or DPR change reallocates the backing store, so the renderer must rebuild its caches (boids and silt both key caches on dpr).
- Canvas 2D `fillText` per frame is expensive (MDN). Keep text in DOM, or draw it once to a cached layer.

### 2.5 Threads: main thread, worker with OffscreenCanvas, worker with buffers

- OffscreenCanvas is baseline "Widely available" since March 2023, and `requestAnimationFrame` is available in workers (primary: https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas). Chrome has it since 69 (primary: https://web.dev/articles/offscreen-canvas). Rendering moves with `canvas.transferControlToOffscreen()` plus `postMessage(..., [offscreen])`. `commit()` is deprecated; use worker `requestAnimationFrame`. Workers have no DOM, so images, fonts and textures need `ImageBitmap` or `fetch`. Input events must be forwarded from the main thread.
- Transferring an `ArrayBuffer` is a zero-copy move that detaches it on the sender (primary: https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects). A snapshot of 2,000 circles at 4 floats each is 32 KB, so even a structured-clone copy is likely cheap. Inference, not measured: a ping-pong of transferred buffers is enough, and shared memory is not required for this data volume.
- `SharedArrayBuffer` needs a secure, cross-origin-isolated document (primary: https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer). Headers are `Cross-Origin-Opener-Policy: same-origin` and `Cross-Origin-Embedder-Policy: require-corp` (or `credentialless`, Chrome 96+). `require-corp` blocks any cross-origin image, script, iframe or font that lacks CORP or CORS headers, and COOP isolates popups from the opener (primary: https://web.dev/articles/coop-coep). Chrome has enforced it on desktop since 92.
- Dual core: nothing authoritative found on "worker versus main on a dual-core laptop". Inference to test: with sim worker, main thread, compositor and GPU process all runnable, on 2 physical cores (4 hardware threads) the worker's gain may be much smaller than on a quad-core, and the integrated GPU's CPU-side driver work competes too. Silt's author reached the same unmeasured stance (section 3.1).
- A worker moves the sim off the main thread but adds two things: a latency of one message hop, and the need to timestamp snapshots so the renderer can interpolate.

### 2.6 Fixed step, interpolation, 2x and 4x

- Standard pattern (secondary but canonical: https://gafferongames.com/post/fix_your_timestep/): accumulate real time, run whole fixed steps, clamp the frame time (0.25 s in the article) so a slow machine slows the game instead of spiralling, keep previous and current state, and render `current * alpha + previous * (1 - alpha)` with `alpha = accumulator / dt`.
- At 2x and 4x the loop runs 2 or 4 steps per 60 Hz frame. Inference:
  - Interpolate only across the final step pair; the earlier steps in the frame are never drawn.
  - 4x means 240 steps/s. At 9 units per step a shot moves 36 units between frames (3% of the 1200-unit arena width), so smooth interpolation matters less than keeping the step cheap.
  - The step budget at 4x is about 4 ms if the sim shares a thread with drawing.
  - A fixed step plus a seeded generator means falling behind only makes the match slower in wall-clock time, not different. So degrade by dropping the debt, as silt does, and show a "slow" indicator.
- Fast-forward for tests (the prototype's `ff`) is the same loop without rendering.

## 3. This repo's prior art

### 3.1 silt (falling-sand grid): Canvas 2D to WebGL2 to worker

- **Premise and plan.** Goal: 60 fps on a 2018 Air (Core i5-8210Y, UHD 617) and 120 fps on high-refresh displays (`.scratch/silt-perf-improvements/spec.md`, `.scratch/silt-120fps/spec.md`). Note this is a different machine from the Core Clash reference.
- **What was chosen and why** (`docs/adr/0036-silt-sim-in-a-worker.md`, `.scratch/silt-120fps/issues/02-sim-in-a-worker.md`):
  - The grid lives in a `SharedArrayBuffer`. The worker's `Sim` runs over it and the main thread renders the same bytes every rAF.
  - Transfer per frame was rejected: it detaches the buffer on each side, has to be choreographed around paint and save, and breaks the synchronous `.iwft` test seam.
  - COOP and COEP are served by app code in all three environments: `apps/silt/src/server/headers.ts`, `vite.config.ts` and `playwright-ct.config.ts` (`crossOriginIsolated: true`). It was not an infrastructure change, so nothing was human-gated. A prior asset audit found silt loads no cross-origin assets.
  - The fallback is live, not dead code: `LocalSimHost` runs the same core on the main thread when isolation or `Worker` is missing, chosen once at mount by `selectSimHostKind` (`apps/silt/src/features/sim/simHost.ts:224`) and covered by a dedicated `.iwft`.
  - The worker ticks on a `setInterval` (`simWorker.ts:19`) feeding `FixedTimestep` (`apps/silt/src/sim/loop.ts`: caps at 8 steps per advance and drops the debt rather than repaying it). Hidden tabs pause.
  - Tearing is accepted on screen and not in saves. The revision counter is published with `Atomics`, and saves read through a write seqlock.
  - Paint input is batched into one message per pointer event; the shared memory is itself the echo.
- **Renderer.** `WebGLSimRenderer` uploads the 4-byte cell array as an `RGBA8UI` texture and draws one quad (`apps/silt/src/features/render/webglRenderer.ts`). Canvas 2D stays as the fallback. It skips frames when the world revision is unchanged (line 218).
- **Measured** (`.scratch/silt-120fps/issues/01-webgl-renderer.md`, 2026-08-26, Apple silicon, 1240x800, DPR 1):

  | Path | Real GPU | Headless SwiftShader (software) |
  | --- | --- | --- |
  | Canvas 2D (rasterise + `putImageData` + `drawImage`) | 0.15 ms/frame | 0.63 ms/frame |
  | WebGL2 (`texSubImage2D` + draw) | 0.07 to 0.12 ms/frame | 0.03 ms/frame |

  On the machine reachable, "the 2D blit was never the problem". The ticket's own caveats: the software row hints that 2D costs about 4x more where the GPU is weak, and that 2D cost scales with canvas size while WebGL's does not. Those numbers do not cover the Air.
- **Sim measurements.** 1.0 to 1.8 ms per tick on a fast Mac in a busy world. The 2018-Air figure is a hand-applied 3 to 4x guess.
- **Premises refuted by measurement** (`.scratch/silt-perf-improvements/spec.md` "How the predictions held up", and `map.md`):
  - Registry `Map` lookups as "the largest single win": overstated, -12% / -7% / -2%.
  - Neighbour-loop iterator allocation: wrong, null (V8 elided it). Ticket closed `wontfix`.
  - React as "very plausibly the single largest frontend cost": wrong, 0.060 ms per pointer move, about 20x smaller than one tick. `wontfix`.
  - Deferred-move allocation for GC: unproven, null on throughput.
  - Index arithmetic: understated, -16% / -20% / -6%, the biggest win. Packed palette gave 3.3x on the rasterise loop (held).
  - Pattern: V8 allocation and lookup theory came in near null, and the wins were memory-access shape and arithmetic.
  - Also from the same series: a claimed total order over deferred moves was false (132 duplicate pairs). Determinism had been resting on a stable sort. That is a correctness lesson for any seeded-replay design (ticket 02/09 territory).
  - The 120 fps spec's open question: 120 Hz rendering versus 120 Hz sim. Rendering faster than the tick is "each state drawn twice", so interpolation is what makes high refresh worth anything. Silt did not need it.
- **What was never measured.** Nobody profiled silt on the Air. The perf spec says "measure on the reference machine before spending anything on the worker", and ADR 0036 records the owner waiving that precondition on 2026-08-26. So the repo has no evidence on whether the worker helps a dual-core Intel machine.
- **Bench tooling to reuse.** `apps/silt/bench/sim.bench.ts` prints ms per tick next to `scannedLastTick` so a "win" from the sim doing less work is visible. Run under Node with erasable TS, outside `pnpm test` so timings do not flake CI.
- **Lessons for Core Clash**
  1. Keep the sim DOM-free and behind a host interface with a live main-thread fallback. The engine and test seam survive a thread move.
  2. A worker plus shared memory needs COOP/COEP on every response, which is app-server code here, and it blocks cross-origin assets (fonts, CDN). Check the `family` estate gate redirect and any external art host before committing (see Open gaps).
  3. Add the measurement to the ticket, not after it.

### 3.2 boids (up to 1000 sprites, Canvas 2D)

- The closest analogue to Core Clash's sprite count: `count` max 1000 (`apps/boids/src/features/sim/engine/params.ts:25`), a full-viewport Canvas 2D with per-boid `setTransform` plus `drawImage` of a cached sprite (`apps/boids/src/features/sim/render/renderer.ts`, `CanvasRenderer`, glow sprites around lines 126 to 160, draw loop around 196). Neighbour queries use a spatial hash (`engine/spatialHash.ts`).
- **Measured, with commit messages as the record** (`git show 62329179`, `git show 62077b3b`; no `.scratch` ticket):
  - Per-boid `shadowBlur` at count 1000, GPU-rasterised Chromium (`--use-angle=metal`), 1512x982 at DPR 2: about 333 ms per frame (about 3 fps).
  - Pre-rendered per-colour glow sprites plus cached trail gradients: about 8.3 ms per frame (pinned at the 120 Hz vsync ceiling), CPU issue time 1.67 to 0.65 ms.
  - Ed's reported lag did not reproduce on a GPU canvas (zero of 1200 frames over 12 ms, even at DPR 4). It reproduced only on software raster (SwiftShader): 108 ms per frame at 1000 boids, 42 ms at 400. The glow quads' blended area was about 85% of frame cost. Trimming the quad pad from 2x to 1.5x glow (76 px to 62 px, 33% less blended area) cut CPU-raster frame time from 108 to 83 ms.
  - Engine re-profiled: 1.31 ms per step at 1000 boids with 40 mean neighbours, "not the bottleneck".
- **Refuted premise**: the reported lag looked like an engine or sprite-count problem, but it was blended area on a software path, speed-independent.
- **Loop choice.** Variable timestep: `sim.step(dt)` with `dt` clamped to 33 ms (`engine/simulation.ts:20`, `useSimulationLoop.ts:176-180`). No fixed step, no interpolation. That is fine for a toy and does not fit a seeded, replayable match.
- Renders to a canvas resized to `clientWidth x dpr` with no DPR cap. Pre-rendered caches are keyed on theme, shape and dpr. Static starfield is a cached canvas blitted once per frame.
- **Lessons**: pre-rendered sprites per colour make 1000 rotated draws cheap on a real GPU; keep blended quads tight; use SwiftShader as a proxy for a weak GPU only for the fill-rate trend, because a real HD 6000 is neither Apple silicon nor software.

### 3.3 fleet (Canvas 2D, small entity counts)

- `apps/fleet/src/board/BoardCanvas.tsx`: one full-window canvas, rAF loop, `game.step(Math.min(0.1, dt))` (`LONGEST_FRAME_SECONDS = 0.1`, line 21; frame at lines 156-167). Variable timestep with a clamp, no interpolation. Auto-pauses when the page hides.
- Canvas sized to `clientWidth * window.devicePixelRatio` with no cap (lines 105-106).
- Draws through a Theme interface (`apps/fleet/src/themes/`), including `ctx.fillText` per frame in `deepSpace.ts`. Entity counts are tens, not thousands.
- No performance measurements recorded: `grep` over `.scratch/konquest` for fps, performance and dpr finds nothing. The only real-GPU tooling is `apps/fleet/scripts/gpu-shots*.mjs` for screenshots.
- Lesson: nothing quantitative. It shows the repo's default (Canvas 2D, variable step) which Core Clash's counts will outgrow.

### 3.4 karesansui (two stacked canvases, bounded cost)

- `apps/karesansui/src/features/garden/useRakeLoop.ts` owns the rAF loop; `SandRenderer` and `MechRenderer` own separate canvases: a sand bed that accumulates, and a mechanism layer redrawn each frame.
- DPR is capped: `Math.min(window.devicePixelRatio || 1, 2)` (line 100, and again in `SandRenderer.resize`). It is the only app in the repo with a DPR cap.
- A "rotation-rate floor" caps the fastest rotation at 2 rev/s so nothing flashes in the photosensitive band (`docs/adr/0045-karesansui-rotation-rate-floor.md`). That is a speed-ceiling decision relevant to a 4x run speed: fast fine motion can be a safety issue as well as a performance one (compare the a11y pass in `.scratch`, which this ticket does not re-open).
- Lesson: layer by change rate (a static or slow layer and a per-frame layer), and cap DPR.

### 3.5 Cross-cutting repo facts

- Each app keeps the engine DOM-free and pure TS, with the renderer behind a narrow interface (silt `RenderableSim = { width, height, cells }`; boids and karesansui engine/render split; `apps/boids/CLAUDE.md`, `apps/karesansui/CLAUDE.md`). That is what makes a thread or renderer swap cheap, and it matches the brief's "simulation runs without a DOM".
- Playwright CT tests read state through a test seam on the canvas element, never pixels (`TEST_SEAM_KEY` in boids and silt, `TEST_HOOK_KEY` in fleet). A worker needs a synchronous-read story for these (silt's was shared memory; with transferred snapshots the seam must be async or read from a main-side mirror).
- Headless Playwright defaults to SwiftShader. A real-GPU run needs `channel: 'chromium'` with `--use-angle=metal` (Ed's note in `headless-gpu-screenshots.md` memory; `apps/silt/src/blit.iwft.tsx` has the headed-versus-headless measurement harness).
- No app has an Intel-GPU measurement. Every real-GPU number here is Apple silicon.

## 4. Architectures worth benchmarking on the Air

All three share one design requirement: the renderer reads a snapshot (previous and current positions as typed arrays plus part transforms), so the renderer and the thread can be swapped independently. The bake-off can then test renderer and thread as two axes instead of three monoliths.

### A. Main thread: fixed step plus interpolation, Canvas 2D with sprite cache

- Shape: one rAF loop, `FixedTimestep` accumulator (as silt's `loop.ts`), static parts on a cached layer canvas, marbles and shots drawn as pre-rendered per-colour sprites (boids pattern) or batched single-path `arc` fills, DPR capped at 1 or 2, optional render-scale knob.
- Must prove: at the stress scene (ticket 05), step plus draw fits 16.7 ms at 1x, 2x and 4x on the Air at DPR 1 and at a Retina-size canvas; Chrome 150 reports GPU-accelerated canvas in `chrome://gpu`; no GC pauses over a long match; editor input latency stays fine while a match runs.
- Why include it: lowest risk, matches every other app, and the synchronous test seam and `ff` hook stay trivial. It is the baseline the others must beat.

### B. Sim in a worker, renderer on main (WebGL2 instanced, raw or Pixi)

- Shape: worker runs the fixed-step sim and publishes snapshots (transferred buffer ping-pong or a shared buffer with a sequence counter). Main thread interpolates by timestamp and draws all circles in one instanced call from a single typed-array upload. Silt's host seam (live fallback to a main-thread host) applies.
- Must prove:
  - Whether a worker actually helps on 2 cores or is eaten by compositor and GPU-process contention: measure frame-time p95 and p99 with the sim worker busy at 4x.
  - Snapshot latency and interpolation smoothness.
  - Whether instanced WebGL beats cached-sprite Canvas 2D on HD 6000 at the stress scene, including MSAA off and its circle edges looking right.
  - Whether transfer, or `SharedArrayBuffer` with COOP/COEP, is the right channel, and that COEP breaks nothing the app loads.
  - That the editor can run with the worker idle, since the brief says the editor never touches physics objects.

### C. Sim and renderer both in one worker over OffscreenCanvas

- Shape: main thread handles DOM, UI and input only, forwarding pointer events. The worker owns sim, interpolation and drawing (2D or WebGL2) on an OffscreenCanvas with its own rAF. No per-frame data crosses threads, and no `SharedArrayBuffer`, so no COOP/COEP.
- Must prove:
  - Per-frame cost on 2 cores when UI work and drawing are decoupled.
  - Input latency for placing and dragging parts through `postMessage`, and touch.
  - Immunity of the frame rate to main-thread jank (the one thing it does better than B).
  - The renderer works without DOM (fonts, images as `ImageBitmap`), and is debuggable and testable.
  - A fallback path exists for browsers without OffscreenCanvas 2D/WebGL in workers.

### Not a candidate to build, but a 30-second probe

- WebGPU: run `webgpureport.org` and `chrome://gpu` on the Air under Chrome 150. If no hardware adapter appears, close the question for good. If it does, only revisit it after A and B are measured.

## 5. Open gaps

1. **Which machine and browser is the reference?** The brief says 2015-ish Air with Chrome. The only old Air in the repo's records runs Safari 26.5 (`.scratch/wotd-speech-support/issues/01-say-it-silent-on-old-mac-safari.md`), which may mean it is not a Monterey-limited 2015 model (Safari 26's macOS floor not verified). Ask Ed for the model year, macOS version and browser before the bake-off, and decide whether Safari is a target (OffscreenCanvas arrived in Safari 16.4; I did not verify Safari's SAB, WebGL2 or WebGPU behaviour on Intel Macs).
2. **No measurement of any kind on Intel integrated graphics** in this repo or in the sources found. Needs `chrome://gpu` output (GPU raster, canvas acceleration, WebGL2 backend, WebGPU adapter) and the Air's frame times.
3. **Dual-core worker benefit is unproven.** No primary source found. The bake-off must run with the sim worker, main thread and GPU process all busy, and watch for thermal throttling over a 3-minute match (the Air's chip is a low-power part; the TDP figure was not verified).
4. **COOP/COEP versus this app's needs.** Confirm what the family estate gate (`docs/adr/0093-estate-gate.md`) does at the document level, whether any popup or cross-origin asset (fonts, art, analytics) is planned, and that `credentialless` (Chrome 96+) is an acceptable escape hatch. Candidate C avoids the question entirely.
5. **Sprite-count claims need a controlled benchmark.** Same sprite size, same overdraw, same arena, on the Air. Use the silt method: print what was actually simulated and drawn beside every timing so a "fast" result that did less work is visible (`apps/silt/bench/sim.bench.ts`).
6. **Physics step cost** at the stress scene (ticket 02 and 06) decides how much of the 16.7 ms is left for drawing; the renderer question cannot be closed without it.
7. **Determinism across threads and machines** (ticket 09 and the brief's seeded replays): silt's sort-stability finding is a warning for any ordered-event design.
8. **Interpolation for rotating parts** (spinners): interpolate angle, not position; not covered by any source here.

## Sources

Primary
- https://developer.mozilla.org/en-US/docs/Web/API/Canvas_API/Tutorial/Optimizing_canvas
- https://developer.mozilla.org/en-US/docs/Web/API/WebGL_API/WebGL_best_practices
- https://developer.mozilla.org/en-US/docs/Web/API/OffscreenCanvas
- https://developer.mozilla.org/en-US/docs/Web/API/Web_Workers_API/Transferable_objects
- https://developer.mozilla.org/en-US/docs/Web/JavaScript/Reference/Global_Objects/SharedArrayBuffer
- https://web.dev/articles/coop-coep
- https://web.dev/articles/offscreen-canvas
- https://developer.chrome.com/blog/webgpu-release
- https://developer.chrome.com/blog/new-in-webgpu-134
- https://developer.chrome.com/docs/web-platform/webgpu/overview
- https://github.com/gpuweb/gpuweb/wiki/Implementation-Status
- https://dawn.googlesource.com/dawn/+/refs/heads/main/src/dawn/native/metal/PhysicalDeviceMTL.mm
- https://chromium.googlesource.com/chromium/src/+/refs/heads/main/gpu/config/gpu_driver_bug_list.json
- https://blog.google/chromium/introducing-skia-graphite-chromes/
- https://pixijs.com/8.x/guides/components/renderers
- https://pixijs.com/8.x/guides/components/scene-objects/particle-container
- https://pixijs.com/blog/pixi-v8-launches (vendor benchmark, hardware unstated)
- https://support.apple.com/111956/ and https://support.apple.com/en-us/102861
- Repo: `docs/adr/0036-silt-sim-in-a-worker.md`, `.scratch/silt-120fps/`, `.scratch/silt-perf-improvements/`, `apps/silt`, `apps/boids`, `apps/fleet`, `apps/karesansui`, commits `62329179` and `62077b3b`

Secondary
- https://www.macrumors.com/2026/01/12/google-chrome-150-last-version-support-macos-12/
- https://9to5google.com/2026/01/23/google-chrome-ending-support-for-macos-monterey-in-july-2026/
- https://support.apple.com/HT212551 (archived Apple page, via search result)
- https://www.laptopmag.com/uk/reviews/laptops/apple-macbook-air-13-early-2015
- https://gafferongames.com/post/fix_your_timestep/
- https://wiki.whatwg.org/wiki/Canvas_Batch_drawImage
- https://www.html5gamedevs.com/topic/26175-game-works-better-in-canvas-than-in-webgl/ and https://wildgames.io/blog/webgl-vs-canvas2d (unreliable, no stated hardware)
