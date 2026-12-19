# 01: The one-move foe and its habits

**Status:** built on `fleet-difficulty`, uncommitted (2026-12-19)

**What to build:** The journey's foe makes one move per cycle and has a fixed
habit per level (spec decisions 1 to 3). ADR number: **0145**.

- `FoeSettings` gains a way to say "one move per think" against "every planet
  sends" (today's behaviour). With one move, the foe picks a single send: a
  reinforcement if `reinforce` is on and a planet is threatened, otherwise one
  attack from the foe planet with the most ships that has a valid send (ties by
  lowest id).
- Habits are settings, not a label. Add what is missing to express them:
  - homebody: a reach in map units; targets further than that from the sending
    planet are ignored.
  - greedy: a targeting rule that prefers the biggest garrison or ship count
    among the candidates.
  - hoarder: acts only when the planet is close to full (a share of capacity,
    since planets differ in size).
- Levels 2 to 9 in `levels.ts` get one-move foes. Maps, cuts and readouts stay
  untouched. Starting ladder (tune cycle lengths only, and only longer):
  L2 homebody 9 s, L3 homebody 7 s, L4 greedy 7 s, L5 greedy 6 s, L6 hoarder 6 s,
  L7 hoarder 5 s, L8 greedy with reinforce 5 s, L9 takeable, just enough and
  reinforce 4 s.
- Today's foe settings for levels 2 to 9 are kept as exported data for ticket 04
  (the tough levels) and must play exactly as they do now. `foePresets` and the
  sandbox play exactly as they do now.

**Sanity check (throwaway, outside the repo):** in the session scratchpad, script
a naive player (every 4 s, sends half of its biggest planet at the nearest planet
it can take) over 20 seeds per level and report wins per level for the new foes
and for today's. Do not add scripted players to the repo or its tests (rejected
in the spec). If the naive player wins fewer than half its games on levels 2 to
5, lengthen that level's cycle and say so.

- [ ] Unit tests: one move per think however many planets the foe holds; a
      reinforcement uses the move; each habit's rule; every-planet foes unchanged
- [ ] `levels.test.ts` updated for the new ladder
- [ ] ADR 0145; `CONTEXT.md` gains the new terms; `CLAUDE.md`/README current
- [ ] lint, typecheck, `pnpm --filter fleet run test` green
