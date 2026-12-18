# 52 - The starter maps are retuned so cannons can swing wide

**Status:** ready-for-agent
**Blocked by:** 51 (engine half, on `boing-51`)
**Branch:** `boing-52` off `boing-51`; goes into `boing` (PR #252) with 51, before launch

## Why

Ed, 2026-12-18: kids expect the cannons to swing wide, like the videos the game is modelled on,
and he wants it in before release. On today's starters a smooth swing wider than 5 degrees each
way stalls matches (reports/51-swing-sweep.md): cores sit on the cannons' centre line and wide
shots fly past them.

## What to build

- Cannons swing between 15 and 20 degrees each way (as wide as the retune allows in that range).
- The three starter maps (plain, doubler loop, fortress) are re-laid so that swing hits things:
  targets spread across the arc, cannons nearer their targets, or whatever the measurements show
  works. Each keeps its character (plain is the simple one, doubler loop shows the doubler,
  fortress has cores behind blocks) and stays mirror-fair for the two sides.
- As built (ADR 0143): the swing keeps 20 degrees and 4 s, and rests on the builder's aim for
  30% of the period, sweeps evenly, and rests at each end for 10%. The starters' cannons stay
  aimed straight at the enemy core, where they were before ticket 51. For builders: point the
  cannon at what you want to hit; it also sprays to both sides.
- The swing's shape may change (for example an even sweep instead of a sine that lingers at the
  ends) and its period may change, if measurement shows it helps. Both stay driven by sim steps.
- Not allowed without parking for Ed: any balance mark, the stall cap, any other rules number
  (shot speed, cannon beat, damage, limits), the map format, the part list.

## Targets

- Balance marks as they are: no side above 60%, stalls at most 5%, over 200 seeds in both seatings.
- Middle match length within about 1.5 times today's (plain 68 s, doubler loop 148 s,
  fortress 152 s) and never beyond 2 times. Orchestrator's figure; Ed may change it.

## Acceptance

- [ ] A table of the layouts and swing settings tried, with stalls, side shares and match
      lengths, in the report.
- [ ] `balance:check` green on CI (the orchestrator runs it by pushing; it is not run locally).
- [ ] Recorded balance figures and any text that states them (README, tests, ADR) updated from
      measurement.
- [ ] Shelf pictures and screenshots of the starters regenerated where tests hold them; the
      three starters shown in a contact sheet for Ed's eye.
- [ ] typecheck, lint, unit and component suites green.
