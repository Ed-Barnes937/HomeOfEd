# 0143 - boing: the cannon swing pauses at its ends, and the starters aim their ends at the cores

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

## Decision

- **The swing is an even sweep that pauses at each end for a fifth of the period**
  (`sweepWithPauses` in `apps/boing/src/engine/cannons.ts`): with the rules' 20 degrees and 4 s,
  1.2 s from one end to the other, then 0.8 s still. It is plain arithmetic on the step, so ADR
  0134's promise holds; the barrel's sine for the rotation is still the fixed series. The sine
  helper ticket 51 added for the old shape is gone.
- **Each starter's cannon points straight across (turn 0, its mirror turn 12) and sits at y 57**, so
  the end of its upward swing, 20 degrees up, passes about 0.4 units from the enemy core. Cores,
  blocks, droppers, pegs, collectors and doublers are where they were; each starter keeps its idea.
- The swing's size and period stay at 20 degrees and 4 s; no other rule or mark changed.

## Consequences

- During a pause every shot flies along one line, so a core on a cannon's end line is in reach
  for about a fifth of all shots plus the sweep's share. A still barrel aimed at the core reaches
  it with every shot; a centre-aimed swinging barrel with about one in twenty.
- A child's own cannon pointed straight at the enemy core hits it rarely; one whose swing ends at
  the core hits it often. That is a lesson the starters now show, not one they explain.
- Figures, 60 seeds each way from FIRST_SEED (to be replaced by CI's 200-seed run):

  | Starter | A / B / tie / stall (both seatings) | Middle as built / swapped | Today's middle |
  | --- | --- | --- | --- |
  | Plain | 65 / 55 / 0 / 0 | 65.1 / 65.2 s | 68 s |
  | Doubler loop | 56 / 64 / 0 / 0 | 163.4 / 166.3 s | 148 s |
  | Fortress | 57 / 63 / 0 / 0 | 167.6 / 167.3 s | 152 s |

- The sine with the same starters was measured too: its best cannon height (y 56) gave a middle
  of about 105 s on plain and about 320 s on the doubler loop and 307 s on the fortress, above
  twice today's. The full log is `.scratch/core-clash/reports/52-retune-log.md`.
