# 0146 - fleet: tough levels, a small stop beside each finished level

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

ADR 0145 gave the journey a gentler foe that makes one move per cycle, and kept
the old every-planet foes as `toughFoes` in `levels.ts`. Spec decision 4
(`.scratch/fleet-difficulty/spec.md`) turns them into tough levels: finishing a
level opens a second version of it, the same map, cut and readout against the
foe as it played before. Level 1 has no foe and so no tough level. Finishing
every tough level earns a theme that is not built yet.

## Decision

- **Which levels.** A level has a tough level when it has a tough foe. Nothing
  hard-codes "levels 2 to 9"; that follows from `toughFoes[0]` being empty.
  `journeyLevels()` returns `{ levels, tough }`, where `tough[i]` is
  `{ ...levels[i], foe: toughFoes[i] }` or nothing.
- **One test seam.** `window.__fleetTestLevels` now holds
  `{ levels, toughFoes? }`, and `setTestLevels(page, levels, toughFoes?)` sets
  both. Without `toughFoes`, swapped levels have no tough levels. The GPU-shot
  scripts were moved to the new shape.
- **Stop state.** A level stop with a tough level carries
  `tough: 'locked' | 'open' | 'done'`: locked until the level is finished, open
  once it is, done once the tough level is won. A locked tough stop is neither
  drawn nor tappable; it exists in the state (and the journey test hook) so a
  test can tap where it would be and see nothing happen. The level stop's own
  state never depends on its tough level.
- **Layout.** `toughLayout` puts each tough stop across the path from its stop,
  2.1 stop radii away, on the outside of the path's bend (away from the mean of
  its neighbours), at 0.55 of the stop's radius. The outside of the bend keeps
  it off the line to either neighbour. Hit testing reuses `stopAt` and its reach
  rule unchanged: shown tough discs are appended to the stop discs. At these
  proportions the halfway point between a stop and its tough stop lies outside
  the stop's disc, so a tap inside any level or sandbox disc never goes to a
  tough stop. The smallest tough stop (radius about 10 px) still reaches 26 px.
  Unit tests check this on six screens from 320x568 to 1180x820, in both
  orientations.
- **Theme look.** `JourneyStopLook` gains an optional
  `tough: { x, y, radius, state: 'open' | 'done' }`, present only when the tough
  stop is shown. Each built theme draws its tough stops after all level stops,
  in its own style and without words: Deep space a four-point sparkle (white
  outline open, your colour with a glow when done); Solar system a small cratered
  moon (white ring open, your rim tint and ring when done); Pencil a wobbly
  graphite star (empty open, filled in your blue when done); Chalkboard a chalk
  star (white outline open, filled yellow chalk when done). The fixture themes
  inherit Deep space's drawing. A theme rule test over every built theme checks
  that a tough stop draws on top of the level stop without changing it, stays
  within twice its radius, writes no text, differs between open and done, and
  differs from a level stop drawn at the same place and size.
- **Progress.** `fleet:progress` is `{ finished, tough }`; a save without
  `tough` reads as no tough level finished. `Progress` gains `toughFinished` and
  `finishTough(level)`. Refused storage keeps both in memory, as before.
- **Playing a tough level.** `HomePage` plays `{ level, tough }`. A tough level
  gets no hints and `hasNext` false, so its result screen offers retry (after a
  loss) and the journey. Winning records the tough level, not the level. The
  pause screen's restart and journey work as in any level.
- **Unlock.** A new rule, `{ kind: 'tough' }`, is met when every level that has
  a tough level has its tough level finished; with no tough levels at all it is
  never met. `PlayerProgress` gains `tough: { levels, finished }`, built in
  `HomePage` from the journey levels and progress. The registry gains
  `{ id: 'aurora', unlock: { kind: 'tough' }, theme: null }`; `aurora` is a
  placeholder name Ed may change. Unbuilt entries never reach the picker, and
  the picker would show a `tough` rule with the same crown mark as the challenge.

## Considered options

- **Tough stops as their own entries in the stop list.** Rejected: every theme's
  path joins consecutive stops, so each would need to skip them.
- **Hit testing by nearest disc edge** rather than nearest centre. Not needed:
  with the tough stop 2.1 radii out, nearest centre already keeps level taps on
  the level.
- **A separate test seam for tough foes.** Rejected: one seam that swaps the
  whole journey keeps tests from mixing a swapped list with real tough foes.

## Consequences

- Nine levels, eight tough levels; whether tough levels 7 to 9 are beatable is
  still open (the spec's open question).
- A future theme only needs to draw `tough` on its stops to pass the theme rules.
