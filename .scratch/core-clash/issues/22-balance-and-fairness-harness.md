# Balance and fairness harness

Type: grilling
Status: resolved
Blocked by: none

## Question

Does the first release ship a harness that plays many seeded matches headless, and if so what does it measure (win share per side on mirrored maps and on the starters, match length, matches that never end), what counts as fair, and where does it run (CI on every change, or by hand before a retune)?

## Notes carried in

- From [Determinism](17-determinism.md): same map, seed and release give the same match on any device, checked in CI; the headless runner takes a map and a seed and returns a ranking.
- From [Core destruction rules, anew](08-core-destruction-rules.md): no clock and no overtime, so a harness is also the cheapest way to learn how often matches stall (see "Overtime and stalled matches" on the map).
- Tuning numbers live in the mode's rules object, not in maps, so one retune changes every map.

## Answer

Resolved by grilling with Ed, 2026-12-15. Nothing here was measured: no match
has been played yet, so every number below is a starting mark.

**A harness ships in the first release.** It is a thin loop over the headless
runner: play one map over a list of seeds, collect each ranking.

**Three jobs.**

- Catch side bias. On a mirrored map one side winning more than chance is a
  bug. This is the only pass or fail job.
- Check the three starters end.
- Report on any map as a tool for retuning.

**In CI, on every change.** The three starters, 200 fixed seeds each. The
build fails if:

- either side wins more than 60% on any starter, or
- more than 5% of a starter's matches stall.

Fixed seeds give the same result every run, so the check cannot flake; it only
changes when the engine, rules or a starter changes. On a failure, look for a
left/right bug first. Swap the seed list only if none is found.

**By hand, before a retune.** A command that takes any map (a starter or a
saved map file) and a seed count in the hundreds, and prints:

- outcomes in four columns: side A, side B, tie, stall. A tie (both last cores
  broken on the same step) is never split between the sides.
- match length: shortest, middle and longest. Shown, not judged.
- the same again with the two builds swapped across the arena, to separate
  "this side of the arena is favoured" (an engine bug) from "this build is
  stronger" (the game).

The report is printed, not logged: the same release, map and seeds regenerate
it. A retune's before and after numbers go in that change's description.

**A stall** is a match that reaches the step cap: the steps equal to 10
minutes at 1x. The cap lives in the harness only; real play stays uncapped.

**Lopsided maps are never judged.** A child's unmirrored map is the child's
choice. The by-hand command will run one, but nothing passes or fails it and
nothing in the app shows a fairness figure.

**Feeds the fog.** The stall counts and match lengths are the evidence the
"Overtime and stalled matches" patch on the map is waiting for.
