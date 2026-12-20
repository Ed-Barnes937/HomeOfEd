# 0147 - boing: a collector feeds its own side

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** supersedes the collected-marble line in [ADR 0136](0136-boing-engine-and-mode-seam.md); `.scratch/boing-kid-feedback/`

## Context

A collected marble used to raise the pool of the marble's own side, wherever it rolled. A marble
led by a wall over the centre line into the other half's collector therefore paid the half it came
from. The kids read that as a bug: the collector they watched eat the marble was not the one that
got paid.

## Decision

- A collector adds the marble's value to the pool of the collector's side, the half it sits in,
  whichever side the marble belongs to (`Engine.#collect`, using the placed part's side).
- The "marble collected" moment carries that same side, so sound and effects follow the pool that
  rose. Other moments of a marble (released, doubled, lost, faded) keep the marble's own side.
- The doubler is unchanged: it still sends the marble back to its own dropper.

## Consequences

- A builder can feed their pool only with a collector in their own half; a marble steered into the
  enemy half now feeds the enemy.
- Themes and the sound layer read the moment's side and needed no change.
- The balance of the starters and the pinned fingerprints are re-checked in the ticket report.
