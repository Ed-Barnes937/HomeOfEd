# Rendering and threading options on old hardware

Type: research
Status: resolved
Blocked by: none

## Question

How should thousands of small moving sprites be drawn, and where should the sim run, for a steady frame rate on a 2015 Intel MacBook Air (integrated graphics) in Chrome? Compare Canvas 2D, WebGL (raw or PixiJS) and WebGPU (availability on that hardware); sim on the main thread versus a Web Worker with OffscreenCanvas or transferred buffers; fixed-step sim with interpolated rendering. Include this repo's own prior art and lessons: silt (docs/adr on its perf and 120fps work, .scratch/silt-120fps, .scratch/silt-perf-improvements), fleet, boids and karesansui rendering choices.

## Answer

Full findings: `.scratch/core-clash/research/03-rendering-and-threading.md` (local, not committed).

Three architectures go to the bake-off, with renderer and thread as separate axes
over one snapshot of previous and current positions:

- A: main-thread fixed step with interpolation, Canvas 2D with cached sprites
  (the boids pattern), DPR capped.
- B: sim in a worker publishing snapshots, instanced WebGL2 renderer on the main
  thread (silt's host seam and live fallback apply).
- C: sim and renderer in one worker over OffscreenCanvas; no SharedArrayBuffer,
  so no COOP/COEP.

WebGPU is only a quick probe on the Air, not a candidate. Facts later tickets
lean on:

- A 2015 Air stops at macOS 12, so its Chrome is frozen at 150 or older. The
  13-inch Air is 1440x900 non-retina (DPR 1).
- No trustworthy public sprite-count figures exist for Intel integrated
  graphics; nothing in this repo was measured on it either. The bake-off is the
  only source of truth.
- Repo lessons: boids went from about 333 ms to 8.3 ms a frame by replacing
  per-sprite shadowBlur with pre-rendered sprites; silt's WebGL swap saved
  almost nothing; about half of silt's perf audit predictions were wrong, so
  measure before believing.
- Fixed step plus interpolation has no repo precedent beyond silt's
  FixedTimestep.

Open gaps: dual-core worker benefit is unproven; COOP/COEP against the estate
gate is unchecked (C avoids it); the repo's only record of an old Air shows
Safari, so the model year and browser want confirming with Ed.
