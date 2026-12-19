# 04: Tough levels

**Status:** built on `fleet-difficulty`, uncommitted (2026-12-19)
**Blocked by:** 01

**What to build:** Finishing a level opens its tough level: the same map against
the foe kept from before ticket 01 (spec decision 4). ADR number: **0146**.

- Levels 2 to 9 each have a tough level; level 1 has none.
- The journey shows a tough stop beside each finished level's stop: tappable once
  the level is finished, lit once the tough level is won. Drawn by the theme, no
  words, in every built theme and the fixture themes. Portrait and phone layouts
  keep every stop tappable.
- Progress remembers finished tough levels per player in `fleet:progress`
  alongside `finished`; old saved progress still reads.
- A tough level shows no hints, and its result screen offers retry and journey
  (no next).
- Themes: a new unlock rule met when every tough level is finished, and one new
  unbuilt registry entry using it (id `aurora`, a placeholder Ed may rename).
- The test seam that swaps the levels list also swaps the tough levels.

- [ ] Unit: tough stop states from progress; progress round-trips and reads old saves;
      the unlock rule
- [ ] iwft: finish a level, its tough stop opens, win it, it lights and stays lit
      after reload; a locked tough stop does nothing
- [ ] ADR 0146; `CONTEXT.md` gains "Tough level"; `CLAUDE.md`/README current
- [ ] lint, typecheck, tests green
