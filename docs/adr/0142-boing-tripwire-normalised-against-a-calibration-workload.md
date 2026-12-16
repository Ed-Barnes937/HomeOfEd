# 0142 - boing: the stress tripwire is normalised against a calibration workload

- **Status:** Accepted
- **Date:** 2026-12-16
- **Related:** [ADR 0133](0133-boing-stack-box2d-own-shots-webgl2-main-thread.md)

## Context

The stress tripwire (ADR 0133) timed the headless runner on the stress map and failed above
twice an absolute mean step time recorded per browser: **4.3 ms in Chromium and 2.5 ms in
WebKit**, both provisional, measured on a developer laptop. Running it alone in its own CI step
did not make CI's figures steady. Three lone runs of the same code gave Chromium 4.99, 8.03 and
6.13 ms and WebKit 3.47, 5.31 (a fail) and 4.04 ms, and the balance check's time moved with
them (4m25s, 7m31s, 5m49s). The runner was slow, not boing. Ed chose on 2026-12-16 to
normalise the tripwire against a calibration workload.

## Decision

- **A calibration workload is timed in the same page and run as the stress map**
  (`apps/boing/src/crossBrowser/calibration.ts`). It imports only `box2d3-wasm/compat` and
  loads its own Box2D instance, so no change to boing's code can change its speed. A lint rule
  in `eslint.boundaries.js` (tested in `boundaries.test.ts`) bars any other import and any
  dynamic `import()` from `src/crossBrowser/calibration*.ts`.
- **What it does.** Each burst builds the same world from nothing and times 480 steps of it:
  a Box2D world (500 static pegs, 500 balls, sleep off, 4 substeps at 1/60 s) plus a plain-JS
  pass sweeping 6000 movers against a grid of the same pegs. Box2D alone measured about 0.23 ms
  a step against the stress step's 4.4 ms, so most of the stress step is JS; the JS pass makes
  the calibration load the machine with the same mix of WASM and JS object work.
- **Interleaved.** One burst runs before the first 250-step stress window and one after each
  window, through the headless runner's existing `afterStep` hook, outside the stress steps'
  own timing; one discarded burst warms it first. Each window's mean step time is divided by the
  quicker of the two bursts either side of it, and the run's ratio is the median of those
  window ratios, so one noisy moment cannot decide it. Noise only slows a burst, so the quicker
  one is the truer; dividing by their mean let one slow inner burst pull two of the four window
  ratios down, moving the median about 17% towards hiding a regression. The cost is six bursts, about 2 s a browser.
- **The trip.** It fails when the ratio is above twice the recorded ratio for the browser in
  `tripwireFigure.json` (`stepToCalibrationRatio`). The factor stays 2x. Every run prints, per
  browser, pass or FAIL, the stress step time, the calibration step time, the ratio, the
  recorded ratio and the trip line, then the per-window detail.
- **Recorded ratios** (see "Recorded from CI" below): Chromium 5.88 and WebKit 4.58. They were
  first laptop stand-ins (Chromium 7.79 and WebKit 4.87, Apple M3 Pro, below), replaced from CI
  runs; that first CI recording is not a raise.
- **Unchanged:** the `tripwire` script (`pnpm --filter boing run tripwire`), the CI step
  "Boing stress tripwire" that runs it alone after turbo, and the two tests running one after
  the other without stopping, so WebKit still reports when Chromium fails.

## Evidence (laptop, 2026-12-16)

The first figures below were taken when each window was divided by the mean of the bursts
either side of it.

Full run tables, commands and method: `.scratch/core-clash/reports/50-figures.md` (a local,
untracked report). Runs alternated, one measurement at a time. The machine was shared with another session throughout
(load average 90 to 160 before any added contention), so "quiet" means no contention added.

Contention was 16 headless pages (8 Chromium, 8 WebKit) each spinning a JS loop. 24 plain busy
processes (`node -e 'for(;;){}'`) did not slow the browsers at all (Chromium 4.513 ms, WebKit
3.040 ms), because macOS keeps the browsers' main threads ahead of them; spinning pages compete
at the same priority.

| Browser  | Condition | Stress step ms (5 runs)             | Ratio (5 runs)                    |
| -------- | --------- | ----------------------------------- | --------------------------------- |
| Chromium | quiet     | 4.565, 4.594, 4.486, 4.701, 4.342   | 7.710, 7.568, 7.460, 7.654, 7.341 |
| Chromium | contended | 10.308, 10.607, 9.929, 9.681, 9.878 | 7.549, 7.504, 6.878, 7.308, 7.209 |
| WebKit   | quiet     | 3.162, 3.370, 3.112, 3.150, 3.072   | 4.505, 5.008, 4.550, 4.394, 4.760 |
| WebKit   | contended | 6.638, 6.962, 6.616, 7.134, 6.706   | 4.398, 4.674, 4.153, 4.671, 4.422 |

Contention made the stress step about 2.2x slower in both browsers (one probe with 24 pages:
3.4x and 3.1x, ratios 7.509 and 4.198). Across all ten runs Chromium's ratio stayed within
6.88 to 7.71 (12%) and WebKit's within 4.15 to 5.01 (21%); the contended medians sit 3% below
the quiet ones. Both bands are well inside 2x.

With the product made about 2.5x slower in the stress path (a temporary spin at the end of
`Engine.step()`, reverted), the tripwire failed in both browsers in every run: Chromium ratio
19.51 and 19.60 quiet, 19.27 and 19.92 contended; WebKit 10.12 and 11.47 quiet, 12.20 and
13.95 contended. Against the ratios recorded from these runs the lines were 15.14 and 9.10.

**Re-recorded after the change of denominator.** Dividing by the quicker burst rather than the
mean of the two raises every window ratio a little, which is why the recorded ratios moved from
7.57 and 4.55 to 7.79 and 4.87; nothing else changed. Five runs of
`corepack pnpm --filter boing run tripwire`, one at a time with a 20 s pause, no contention
added (load average about 7). Another measurement job was using one or two of the laptop's
cores throughout; these are stand-ins until CI figures replace them.

| Browser  | Stress step ms (5 runs)           | Ratio (5 runs)                    | Median |
| -------- | --------------------------------- | --------------------------------- | ------ |
| Chromium | 4.678, 4.630, 4.584, 4.626, 4.624 | 7.831, 7.839, 7.731, 7.791, 7.725 | 7.791  |
| WebKit   | 3.156, 3.166, 3.142, 3.174, 3.096 | 4.549, 4.941, 4.865, 4.939, 4.825 | 4.865  |

The new WebKit line (9.74) sat too close to the earlier still-trips figures to rely on them, so
the slow-down was run again, twice, quiet: both browsers failed both times, Chromium 19.83 and
20.07 against 15.58, WebKit 11.49 and 11.16 against 9.74.

## Recorded from CI (2026-12-16)

Three CI runs of commit 70177eca (GitHub Actions run 49880696299, attempts 1 to 3), each on a
different runner CPU. The recorded ratios are the medians: Chromium 5.88 and WebKit 4.58, so the
trip lines are 11.76 and 9.16 (the 2x factor is unchanged).

| Attempt | CPU           | Chromium stress / calibration / ratio | WebKit stress / calibration / ratio | Balance check time |
| ------- | ------------- | ------------------------------------- | ----------------------------------- | ------------------ |
| 1       | AMD EPYC 7763 | 8.296 / 1.330 / 6.223                 | 6.696 / 1.438 / 4.685               | 7m44s              |
| 2       | AMD EPYC 9V45 | 5.113 / 0.878 / 5.880                 | 4.062 / 0.948 / 4.323               | 4m24s              |
| 3       | AMD EPYC 9V74 | 6.575 / 1.130 / 5.825                 | 5.490 / 1.210 / 4.583               | 5m54s              |

- Stress time varied 1.6x across the three runners while the ratio varied 7% (Chromium) and 8%
  (WebKit).
- Under the old absolute limits (8.6 and 5.0 ms, twice 4.3 and 2.5), attempt 1 would have failed
  WebKit (6.696 ms) and attempt 3 would have failed WebKit too (5.490 ms).
- The laptop (Apple M3 Pro) ratios were 7.79 and 4.87. The recorded ratios are lower, so the
  check is stricter. On the laptop Chromium now sits about 1.33x above the recorded ratio (7.79
  against 5.88), still well inside the 2x line, so a local run shows a ratio above the recorded
  one and still passes.

## Consequences

- A slow or contended runner no longer fails the tripwire by itself; a boing regression of
  about 2x or more still does.
- WebKit has the thinner margin: a 2.5x slower engine step raised its measured step only about
  2.2x when quiet (part of the step is not the engine), which cleared its line by 15%, and its
  ratio spreads wider than Chromium's.
- The recorded ratios come from CI, so a laptop run reads higher than them. The tripwire line
  names the CPU model, so a ratio shift on CI can be traced to a runner type.
- The calibration is about 40% Box2D, so a `box2d3-wasm` version change moves both the stress
  step and the calibration and can move the ratio. Re-record the ratios from CI runs before and
  after such a bump; that re-recording is not a raise.
