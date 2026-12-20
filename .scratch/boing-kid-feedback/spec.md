# boing: first feedback from the kids (2026-12-20)

Ed's kids played boing (Ed called it "fleet" in the report; every item is boing's). Nine
notes, grouped into four build tickets and one exploration. Vocabulary: `apps/boing/CONTEXT.md`.

| # | Ed's note | Ticket |
|---|-----------|--------|
| 1 | we can't rotate walls 90 deg to form an arena | 04 |
| 2 | the opponent's ball collector works for your own balls | 01 |
| 3 | the menu opens outside the game when you click an item on the edge of the game area | 04 |
| 4 | menu buttons might need labels - explore before committing | 05 |
| 5 | the wall rotate button also seemed to shrink the wall | 04 |
| 6 | we aren't respecting the logged in child - we show all save files | 03 |
| 7 | we don't show who's logged in, a home button or a way to change who's logged in | 03 |
| 8 | the action buttons on a save in the saves list overlap each other | 02 |
| 9 | headers in the shelf for "premade maps" and "saves" | 02 |
| 10 | (follow-up) allow naming a save file | 06 |
| 11 | (follow-up) grey out tray parts at their build limit | 07 |

## Decisions (orchestrator's, for Ed to overrule)

- A collector feeds the pool of the side whose half it sits in, whichever side's marble it
  eats. This reverses "a collected marble raises the marble's own side's pool" (core-clash
  ticket 26). ADR 0147.
- The ring's buttons do not move while the ring stays open on a part that has not moved.
  Confirmed by Ed. ADR 0148.
- A map carries an optional name in its saved shape, so it travels with the file. ADR 0150.
- A used-up tray part is greyed but still tappable, so the shake still answers.
- Build order: 01, 02, 07, 03, 06, 04, 05. Ed approved the plan on 2026-12-20, including the
  collector rule and existing saves being copied to each child.
- boing's maps and device state are kept per signed-in profile through `profileStorage`
  (ADR 0094), like every other gated app. ADR 0149.
- ADR numbers 0145 and 0146 are taken by an unmerged branch; do not use them.

## Rules for every ticket

- Bugs: reproduce first, as a child would meet it (a failing `.iwft` through real taps, or
  for an engine rule a failing headless test), then fix.
- No prose comments in code. Rationale goes in the ADR.
- Never use the em dash; use "-".
- Tests where pragmatic: iwft for state moved through the real UI, unit tests for the layer
  below; do not assert one fact at both layers.
- Commit messages carry no agent co-author line.
- Verify: `pnpm --filter boing run lint`, `pnpm --filter boing run typecheck`,
  `pnpm --filter boing run test`. Update `apps/boing/CONTEXT.md` / `CLAUDE.md` where a
  term or the layout changes.
