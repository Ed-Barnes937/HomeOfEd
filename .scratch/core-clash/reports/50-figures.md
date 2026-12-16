# 50 - tripwire figures (laptop, Apple M3 Pro, 12 cores, 2026-12-16)

All figures were re-measured in this session, one measurement at a time; earlier scratchpad
files were not used. Each run is one `pnpm --filter boing run tripwire`, which times Chromium
then WebKit. "Stress step" and "calibration step" are the medians the run prints; "ratio" is
the median of the window ratios (ADR 0142). The machine was shared with another session, so
"quiet" means no contention added by me; the load averages show the background.

## Commands

- One run: `pnpm --filter boing run tripwire` from the worktree root (corepack pnpm), output
  grepped for the `stress chromium:` / `stress webkit:` lines.
- Contended run: start the contention driver, wait for its ready line, do one run, then
  SIGTERM the driver (it closes every browser), SIGKILL after 20 s if still alive.
- Order of the trials: five times (20 s pause, quiet run, contended run).
- Still-trips proof: apply the temporary patch below, two times (20 s pause, quiet run,
  contended run), then `git restore apps/boing/src/engine/engine.ts`.

## Contention method

- Used: 16 headless pages (8 Chromium, 8 WebKit, launched with `@playwright/test`), each
  running `page.evaluate(() => { for (;;) {} })`. One probe used 24 pages.
- Rejected: 24 plain busy processes (`node -e 'for(;;){}'`). They did not slow the browsers
  at all (probe below: Chromium 4.513 ms, WebKit 3.040 ms, the same as quiet); macOS keeps the
  browsers' main threads ahead of them. Spinning pages compete at the same priority.
- Every busy process was killed after each run; `pgrep` for the driver, `headless_shell`,
  `Playwright.app` and the `for(;;)` node loops found none afterwards.

## Temporary slow-down (never committed)

At the end of `MarbleEngine.step()` in `apps/boing/src/engine/engine.ts`: time the step from
its start, then spin until 2.5 times that time has passed, so each engine step takes about
2.5x as long.

## Summary

| Browser  | Quiet stress ms (median) | Contended stress ms (median) | Slow-down | Ratio band, all 10 runs | Quiet median ratio | Contended median ratio |
| -------- | ------------------------ | ---------------------------- | --------- | ----------------------- | ------------------ | ---------------------- |
| Chromium | 4.565                    | 9.929                        | 2.17x     | 6.878 to 7.710 (12%)    | 7.568              | 7.308                  |
| WebKit   | 3.150                    | 6.706                        | 2.13x     | 4.153 to 5.008 (21%)    | 4.550              | 4.422                  |

The 24-page probe slowed the stress step 3.4x (Chromium 15.513 ms) and 3.1x (WebKit
9.688 ms) with ratios 7.509 and 4.198, inside the same bands.

Recorded ratios set from the quiet medians: Chromium 7.57, WebKit 4.55 (PROVISIONAL; trip
lines 15.14 and 9.10). The earlier commit's 7.7 and 4.6 came from runs whose record I could
not trace; these replace them and are slightly lower, not a raise.

Still trips: with the slow-down, every run failed in both browsers. Chromium ratios 19.510,
19.598 quiet and 19.267, 19.916 contended; WebKit 10.123, 11.469 quiet and 12.196, 13.945
contended. WebKit's weakest run clears its 9.10 line by 11%: a 2.5x engine step raised
WebKit's measured step only about 2.2x quiet.

Local tripwire duration: 23 to 28 s a run quiet (both browsers), about 2 minutes under the
16-page contention. Calibration adds six bursts of 480 steps, about 2 s a browser.

## Every run

### Trials, product unchanged, alternating quiet and contended

| Run | Browser | Result | Stress step ms | Calibration step ms | Ratio | Recorded at run | Trip line at run | Run s | Load avg 1 min at start |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| baseline quiet 1 | chromium | pass | 4.565 | 0.606 | 7.710 | 7.7 | 15.400 | 26 | 138.93 |
| baseline quiet 1 | webkit | pass | 3.162 | 0.710 | 4.505 | 4.6 | 9.200 | 26 | 138.93 |
| baseline contended 1 pages=16 | chromium | pass | 10.308 | 1.357 | 7.549 | 7.7 | 15.400 | 133 | 128.85 |
| baseline contended 1 pages=16 | webkit | pass | 6.638 | 1.579 | 4.398 | 4.6 | 9.200 | 133 | 128.85 |
| baseline quiet 2 | chromium | pass | 4.594 | 0.595 | 7.568 | 7.7 | 15.400 | 28 | 106.63 |
| baseline quiet 2 | webkit | pass | 3.370 | 0.656 | 5.008 | 4.6 | 9.200 | 28 | 106.63 |
| baseline contended 2 pages=16 | chromium | pass | 10.607 | 1.424 | 7.504 | 7.7 | 15.400 | 120 | 122.34 |
| baseline contended 2 pages=16 | webkit | pass | 6.962 | 1.448 | 4.674 | 4.6 | 9.200 | 120 | 122.34 |
| baseline quiet 3 | chromium | pass | 4.486 | 0.601 | 7.460 | 7.7 | 15.400 | 27 | 125.67 |
| baseline quiet 3 | webkit | pass | 3.112 | 0.679 | 4.550 | 4.6 | 9.200 | 27 | 125.67 |
| baseline contended 3 pages=16 | chromium | pass | 9.929 | 1.383 | 6.878 | 7.7 | 15.400 | 124 | 126.03 |
| baseline contended 3 pages=16 | webkit | pass | 6.616 | 1.671 | 4.153 | 4.6 | 9.200 | 124 | 126.03 |
| baseline quiet 4 | chromium | pass | 4.701 | 0.598 | 7.654 | 7.7 | 15.400 | 26 | 114.71 |
| baseline quiet 4 | webkit | pass | 3.150 | 0.688 | 4.394 | 4.6 | 9.200 | 26 | 114.71 |
| baseline contended 4 pages=16 | chromium | pass | 9.681 | 1.312 | 7.308 | 7.7 | 15.400 | 119 | 132.89 |
| baseline contended 4 pages=16 | webkit | pass | 7.134 | 1.554 | 4.671 | 4.6 | 9.200 | 119 | 132.89 |
| baseline quiet 5 | chromium | pass | 4.342 | 0.587 | 7.341 | 7.7 | 15.400 | 25 | 109.85 |
| baseline quiet 5 | webkit | pass | 3.072 | 0.635 | 4.760 | 4.6 | 9.200 | 25 | 109.85 |
| baseline contended 5 pages=16 | chromium | pass | 9.878 | 1.372 | 7.209 | 7.7 | 15.400 | 124 | 104.59 |
| baseline contended 5 pages=16 | webkit | pass | 6.706 | 1.529 | 4.422 | 4.6 | 9.200 | 124 | 104.59 |

### Probes, product unchanged (contention method checks)

| Run | Browser | Result | Stress step ms | Calibration step ms | Ratio | Recorded at run | Trip line at run | Run s | Load avg 1 min at start |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| quiet-probe | chromium | pass | 4.623 | 0.606 | 7.689 | 7.7 | 15.400 | 27 | 10.92 |
| quiet-probe | webkit | pass | 3.150 | 0.710 | 4.462 | 4.6 | 9.200 | 27 | 10.92 |
| procs24-probe | chromium | pass | 4.513 | 0.602 | 7.515 | 7.7 | 15.400 | 30 | 14.86 |
| procs24-probe | webkit | pass | 3.040 | 0.650 | 4.654 | 4.6 | 9.200 | 30 | 14.86 |
| contended-probe pages=24 | chromium | pass | 15.513 | 2.042 | 7.509 | 7.7 | 15.400 | 213 | 238.52 |
| contended-probe pages=24 | webkit | pass | 9.688 | 2.267 | 4.198 | 4.6 | 9.200 | 213 | 238.52 |

### Still-trips proof, temporary 2.5x spin in Engine.step(), reverted

| Run | Browser | Result | Stress step ms | Calibration step ms | Ratio | Recorded at run | Trip line at run | Run s | Load avg 1 min at start |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| slowed quiet 1 | chromium | FAIL | 12.181 | 0.636 | 19.510 | 7.7 | 15.400 | 53 | 92.92 |
| slowed quiet 1 | webkit | FAIL | 6.990 | 0.679 | 10.123 | 4.6 | 9.200 | 53 | 92.92 |
| slowed contended 1 pages=16 | chromium | FAIL | 27.296 | 1.392 | 19.267 | 7.7 | 15.400 | 215 | 101.38 |
| slowed contended 1 pages=16 | webkit | FAIL | 18.590 | 1.554 | 12.196 | 4.6 | 9.200 | 215 | 101.38 |
| slowed quiet 2 | chromium | FAIL | 11.877 | 0.594 | 19.598 | 7.7 | 15.400 | 54 | 109.18 |
| slowed quiet 2 | webkit | FAIL | 7.402 | 0.637 | 11.469 | 4.6 | 9.200 | 54 | 109.18 |
| slowed contended 2 pages=16 | chromium | FAIL | 27.603 | 1.391 | 19.916 | 7.7 | 15.400 | 228 | 110.35 |
| slowed contended 2 pages=16 | webkit | FAIL | 20.826 | 1.523 | 13.945 | 4.6 | 9.200 | 228 | 110.35 |

### Green three in a row, final recorded ratios

| Run | Browser | Result | Stress step ms | Calibration step ms | Ratio | Recorded at run | Trip line at run | Run s | Load avg 1 min at start |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| green 1 | chromium | pass | 4.488 | 0.596 | 7.529 | 7.57 | 15.140 | 24 | 45.10 |
| green 1 | webkit | pass | 2.968 | 0.640 | 4.615 | 4.55 | 9.100 | 24 | 45.10 |
| green 2 | chromium | pass | 4.520 | 0.597 | 7.623 | 7.57 | 15.140 | 25 | 31.47 |
| green 2 | webkit | pass | 2.954 | 0.633 | 4.683 | 4.55 | 9.100 | 25 | 31.47 |
| green 3 | chromium | pass | 4.434 | 0.591 | 7.483 | 7.57 | 15.140 | 24 | 22.96 |
| green 3 | webkit | pass | 2.982 | 0.627 | 4.749 | 4.55 | 9.100 | 24 | 22.96 |

