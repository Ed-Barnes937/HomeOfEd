# Performance guard: keeping the bar after launch

Type: grilling
Status: resolved
Blocked by: 09

## Question

How is the performance bar kept from slipping once boing is built? What is measured (step time on the stress scene, frame times, sim time lost), where (CI, which is not the Air, or a run on the Air itself), against what pass marks, and how often does someone run the Air check?

## Notes carried in

- The bar and the Air figures are on [Engine bake-off on the Air](06-engine-bake-off.md): 30 frames a second in Safari in Low Power Mode, 60 plugged in; Box2D with our own shots took 2 to 4 ms a step there.
- The bake-off harness (branch `prototype/core-clash-bake-off`) has the stress scene, a headless driver, and a way to collect results from another device.
- Step times on the Air varied a lot between runs, and Safari's clock is 1 ms; a guard needs margins, not exact figures.
- From [The engine and mode seam](09-engine-and-mode-seam.md): engine plus mode must run headless, as fast as the processor allows. The engine enforces the caps for every mode. The step budget lives in the on-screen runner.
- From [Determinism](17-determinism.md): a match is counted in steps, so a slow device stretches it in wall time without changing it; CI already runs the headless runner in Chromium and WebKit for the fingerprint checks.

## Answer

Grilled with Ed over two rounds, 2026-12-15. Ed agreed every recommendation
but one: a failed Air check has no hard line, it is his call each time.

**Two guards: a tripwire in CI and a check on the Air.** CI is not the Air, so
it only catches a big slip. The Air stays the real check.

**The stress map**

- One fixed map file plus a seed, kept in the repo: a real boing map built
  from real parts, at the caps (300 marbles, 1,500 shots, 500 parts). It
  replaces the bake-off's stress scene, which used prototype parts.
- The same file feeds the tripwire and the bench.

**The tripwire (CI)**

- Times the headless runner on the stress map, in Chromium and in WebKit,
  beside the fingerprint checks.
- Fails when the mean step time passes about 2x a figure recorded for the CI
  machine. Wide on purpose: CI timings are noisy.
- A required check; a red tripwire blocks the merge. The recorded figure may
  be raised, but only in the same PR and with a stated reason.

**The bench**

- A hidden page inside boing (for example `/bench`): the real engine, the
  real renderer, the heaviest theme, sound on. It measures what ships.
- Runs the stress map and prints a copyable results block, as the bake-off
  harness did. It also reports Play to first moving frame on the stress map.

**The Air check**

- Ed runs the bench on the Air in Safari, about 10 minutes:
  - on battery in Low Power Mode: 60 seconds each at 1x, 2x and 4x;
  - on battery in Low Power Mode: a 5-minute soak at 1x (also answers the
    bake-off's open question about rare very long steps);
  - plugged in: 60 seconds at 1x.
- While there, Ed judges dragging on the stress map and cold load by feel.
  Neither has an automated mark.
- When: once before launch, then on a trigger. Triggers: the tripwire's
  figure moves noticeably, or a new part kind, a new theme or an engine
  change lands. No calendar schedule.

**Pass marks on the Air** (margins, not exact figures)

| | Mark |
| --- | --- |
| Low Power Mode, frames | 99% within 40 ms |
| Low Power Mode, sim time lost | none at 1x and 2x; under 3% at 4x |
| Plugged in, frames | 99% within 20 ms |
| Step time, mean | under 5 ms (the bake-off measured 2 to 4) |
| Play to first moving frame | under 300 ms (from the performance bar) |

**A missed mark is Ed's call.** Nothing on the Air check blocks a release by
rule. Ed decides from the numbers each time; do not record any mark as a hard
line.

**The log.** Every Air run is a dated entry in a committed log file beside
the bench in `apps/boing`: the pasted results block and the commit it ran on.

**Not doing**

- No reporting of frame or sim figures from real play. boing is a kids' app
  on one known laptop and the bench covers it.
- The iPhone is not part of the check and has no marks. Ed runs the bench
  there once before launch, for the record.

**Terms** (for the app's `CONTEXT.md` once the app exists): **stress map**,
**tripwire**, **bench**, **Air check**.
