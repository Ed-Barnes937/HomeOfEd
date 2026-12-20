# 01 - A collector feeds its own side

Status: ready-for-agent
Type: task

Today `Engine.#collect` (`apps/boing/src/engine/engine.ts`) adds a marble's value to the
marble's side's pool, so a marble that rolls over the centre line into the other side's
collector still pays its own side. The kids read that as a bug.

## Wanted

- A collector adds the marble's value to the pool of the collector's side (the half the
  collector sits in), whichever side the marble belongs to.
- The "marble collected" moment names the side whose pool rose, so sound and effects follow
  the pool. Check what themes and the sound layer do with that moment's side and keep them right.
- The doubler is unchanged.
- Reproduce first: a headless test with a dropper on one half whose marble is led by a wall
  into a collector on the other half (`runner/headless/collectAndDouble.test.ts` has the
  map already, asserting the old rule).
- Anything pinned to the old rule is updated on purpose, not blindly: balance of the three
  starters (`pnpm --filter boing run balance:check`), the cross-browser fixture match, the
  stress tripwire figure if it moves. Say in the report what moved and why.
- ADR `docs/adr/0147-boing-collector-feeds-its-own-side.md` (MADR-lite, short), superseding
  the old line. Update the "Collector" entry in `apps/boing/CONTEXT.md` so it cannot be read
  two ways.
