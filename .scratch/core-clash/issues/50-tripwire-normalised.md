# 50 - The stress tripwire is normalised against a calibration workload

Status: ready-for-agent
Blocked by: none
Branch: `boing` (goes into PR #252)

## Why

The stress tripwire compares an absolute step time with twice a recorded figure. GitHub's
runners vary too much for that: the same code gave Chromium 4.99, 8.03 and 6.13 ms and WebKit
3.47, 5.31 (a fail) and 4.04 ms in three runs where it ran alone, and the balance check's time
moved with it (4m25s, 7m31s, 5m49s). The runner was slow, not boing. Ed chose on 2026-12-16 to
normalise the tripwire against a calibration workload.

## What to build

- In the same browser page and the same run as the stress measurement, time a fixed
  calibration workload that does not depend on boing's game code, so that a change to boing
  cannot move it. It should load the machine the way the stress step does (Box2D v3 in WASM
  is the obvious candidate) so that a slow runner slows both by the same factor.
- The tripwire trips on the ratio of the stress step time to the calibration time, against a
  recorded ratio per browser. The factor stays 2x.
- The run prints the stress time, the calibration time, the ratio, the recorded ratio and the
  trip line for each browser, pass or fail.
- Calibration and stress are interleaved or repeated enough that one noisy moment does not
  decide the result. Total tripwire time on CI stays under about 2 minutes.
- The recorded ratios are set from this laptop for now and marked provisional. The
  orchestrator replaces them from CI runs after the merge; do not guess CI's.
- ADR 0142 records the decision, the evidence below, and what the old absolute figures were.
  ADR 0133's tripwire text gets a short addendum pointing at it.

## Acceptance

- [ ] On this laptop, with and without heavy CPU contention (for example several busy
      processes during the run), the absolute stress time moves by a large factor while the
      ratio stays within a band that is well inside 2x. The figures are in the report, for
      both Chromium and WebKit, at least five runs each way.
- [ ] The tripwire still trips: with the product deliberately made about 2.5 times slower in
      the stress path (a temporary change, reverted), it fails in both browsers, with and
      without contention.
- [ ] A change to the calibration workload's own speed is not possible from boing's game
      code: the report names what it imports.
- [ ] `tripwire` script, CI step and README or ADR text agree with what was built. The CI step
      still runs alone, and WebKit still reports when Chromium fails.
- [ ] typecheck, lint, unit tests green; the tripwire green three times in a row locally.

## Out of scope

Changing the 2x factor. Changing the stress workload itself. The `verify` job's total time.
