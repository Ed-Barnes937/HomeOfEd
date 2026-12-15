# Balance and fairness harness

Type: grilling
Status: open
Blocked by: none

## Question

Does the first release ship a harness that plays many seeded matches headless, and if so what does it measure (win share per side on mirrored maps and on the starters, match length, matches that never end), what counts as fair, and where does it run (CI on every change, or by hand before a retune)?

## Notes carried in

- From [Determinism](17-determinism.md): same map, seed and release give the same match on any device, checked in CI; the headless runner takes a map and a seed and returns a ranking.
- From [Core destruction rules, anew](08-core-destruction-rules.md): no clock and no overtime, so a harness is also the cheapest way to learn how often matches stall (see "Overtime and stalled matches" on the map).
- Tuning numbers live in the mode's rules object, not in maps, so one retune changes every map.
