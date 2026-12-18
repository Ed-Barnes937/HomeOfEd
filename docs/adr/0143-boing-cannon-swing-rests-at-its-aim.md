# 0143 - boing: the cannon swing rests at its aim and at its ends

- **Status:** Accepted
- **Date:** 2026-12-18
- **Related:** [ADR 0134](0134-boing-determinism-promise.md); tickets 51 and 52 in `.scratch/core-clash/issues/`

## Context

Ticket 51 made every cannon swing 20 degrees each way around its builder-set aim, as a sine with a
4 second period. On the starters as they were, every swing wider than 5 degrees stalled matches
(`.scratch/core-clash/reports/51-swing-sweep.md`). The geometry says why. Shots fly straight and
nothing in the starters turns them. A core is hit only by a shot passing within 1.9 units of its
centre (core 1.5 plus shot 0.4), about 1 degree each way at the starters' range of about 104 units.
A sine spends only about 3% of its time within 1 degree of its centre, but it lingers at its ends.
So a shot reliably hits only along a line where the barrel holds still, and a child expects the
line it holds on to be the one they aimed along.

## Decision

- **The swing rests at the builder's aim, sweeps evenly, and rests at each end**
  (`sweepWithRests` in `apps/boing/src/engine/cannons.ts`). Each 4 s period: 0.6 s still at the
  aim, 0.5 s out to one end, 0.4 s still there, 0.5 s back, 0.6 s still at the aim, then the same
  to the other end. So 30% of the time at the aim, 10% at each end, 50% sweeping. At step 0 the
  barrel is at the aim. It is plain arithmetic on the step, so ADR 0134's promise holds; the
  barrel's sine for the rotation is still the fixed series. The sine helper ticket 51 added for
  the old shape is gone.
- **The starters' cannons stay where they were before ticket 51**, at (10,48) turn 23 and the
  mirror (110,48) turn 13, aimed straight at the enemy core. No starter part moved.
- The swing's size and period stay at 20 degrees and 4 s; no other rule or mark changed.
- For builders: point the cannon at what you want to hit; it also sprays to both sides.

## Consequences

- During a rest every shot flies along one line. A core on the aim line is in reach for about
  a third of all shots plus the sweep's share; a core on an end line for about a tenth. Aim means
  where the shots mostly go, so a child's cannon pointed at the enemy core hits it.
- An even sweep with rests only at its ends was tried first (commits 6cadf646 and 51df96a5): it
  met the targets only with each cannon moved so the end of its swing met the core, which made a
  cannon aimed at a core miss it most of the time.
- Figures, 60 seeds each way from FIRST_SEED (to be replaced by CI's 200-seed run):

  | Starter | A / B / tie / stall (both seatings) | Middle as built / swapped | Today's middle |
  | --- | --- | --- | --- |
  | Plain | 56 / 64 / 0 / 0 | 58.7 / 59.6 s | 68 s |
  | Doubler loop | 59 / 61 / 0 / 0 | 130.4 / 124.7 s | 148 s |
  | Fortress | 56 / 64 / 0 / 0 | 139.4 / 140.5 s | 152 s |

- A sine of the same size was measured too: with the starters re-laid for it, its best middles
  were about 105 s on plain, 320 s on the doubler loop and 307 s on the fortress, above twice
  today's. The full log is `.scratch/core-clash/reports/52-retune-log.md`.
