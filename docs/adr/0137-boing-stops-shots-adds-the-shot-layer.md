# 0137 - boing: "stops shots" adds the shot layer to a part

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [ADR 0136](0136-boing-engine-and-mode-seam.md) (the seam),
  `.scratch/core-clash/issues/28-spinner-bumper-and-part-settings.md`

## Context

The spec says a part that stops shots is "on the shot layer", and the first wording of the
glossary gave each part one layer. A wall, peg, bumper or cannon that bounces shots must still
stop marbles; moving it to the shot layer would let marbles fall through it.

## Decision

- The two layers may overlap. A part has a home layer, and the "stops shots" setting adds the
  shot layer to a marble-layer part. Its marble body is unchanged; the shot grid gains an
  obstacle of the same shape that bounces any shot and takes no damage.
- A part kind declares its settings with defaults (`settings` on the part kind). The map
  stores only whole numbers or on and off, a missing setting means the kind's default, and a
  name the kind does not declare is ignored. The spinner declares only `direction`, so it
  cannot stop shots.
- The engine resolves the settings once, at setup, and reads `stopsShots` from the resolved
  setting; no part kind answers a "do you stop shots" question.
- The cannon's firing style stays on the part kind. It is a name rather than a whole number or
  an on and off, so it does not fit the saved setting shape yet.

## Consequences

- Turning the setting on or off is an engine behaviour only; the map format already allows it.
- The spinner turns on a kinematic body, so it could not join the shot grid without the grid
  learning to move; the spinner not offering the setting avoids that for now.
