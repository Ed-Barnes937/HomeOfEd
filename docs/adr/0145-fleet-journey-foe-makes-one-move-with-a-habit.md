# 0145 - fleet: the journey's foe makes one move per cycle, with a habit

- **Status:** Accepted
- **Date:** 2026-12-19

## Context

Fleet's foe sent from every one of its planets on each think, so its pace grew
with every planet it took, while a child still needs three taps per send. Fleet
is a momentum game, and Ed's children were overrun by level 3. The decisions
are in `.scratch/fleet-difficulty/spec.md`: one move per cycle, a fixed habit
per level, nothing random, the same level on every try.

## Decision

`FoeSettings` gains three fields:

- `moves`: `'every-planet'` (the old foe) or `'one'`. A one-move foe makes a
  single send per think. A reinforcement comes first and uses the move. Failing
  that, it attacks from its planet with the most ships that has a send, ties
  going to the lowest id.
- `reach`: map units, or `null` for anywhere. Targets further than this from the
  sending planet are ignored (the homebody).
- `fullness`: the share of its own capacity a planet must hold before it sends,
  0 for any (the hoarder). It is a share because planets differ in size.

A new targeting rule, `biggest`, picks the planet with the most ships that its
send would take, the nearer of two equal ones first (the greedy foe). It filters
like `takeable` because an unfiltered version stalls. A just-enough greedy foe
whose biggest candidate is a full home it cannot beat never moves. A half-send
greedy foe on level 4 cannot beat any neutral there (all hold 30 or more).

The habits are plain settings, so the foe has no label. The journey ladder:

| Level | Habit                               | Cycle |
| ----- | ----------------------------------- | ----- |
| 2     | homebody, reach 350, nearest        | 9 s   |
| 3     | homebody, reach 350, weakest        | 7 s   |
| 4     | greedy, sends 3/4                   | 7 s   |
| 5     | greedy (thirds: sends 2/3)          | 6 s   |
| 6     | hoarder, at 90% full, sends 3/4     | 6 s   |
| 7     | hoarder, at 90% full, keeps a slice | 5 s   |
| 8     | greedy, just enough, reinforces     | 5 s   |
| 9     | takeable, just enough, reinforces   | 4 s   |

The old foes for levels 2 to 9 stay as data (`toughFoes` in `levels.ts`), with
every field as before and `moves: 'every-planet'`, for the tough levels. The
sandbox presets keep `'every-planet'`, so the sandbox plays as before. The
scripted-player tests that described the old difficulty now run against
`toughFoes`. That way they pin that the old foes still play as they did. No new
scripted-player or win-rate tests were added (the spec rejects them).

## Considered options

- **Cap the sends per think at a number other than one.** Rejected: the pace
  would still grow with the foe's planets, just later.
- **A habit label (`habit: 'greedy'`) that switches code paths.** Rejected: the
  three habits are three independent knobs, and the tough levels and sandbox
  need none of them.
- **Greedy aims at the biggest planet whether or not it can take it** ("arrives
  spent" taken literally). Rejected for the stall above.

## Consequences

- Against a throwaway naive player (every 4 s, half of its biggest planet at the
  nearest planet it can take, 20 seeds), the new ladder was won at least 12 of
  20 times on levels 2 to 5. The old foes were won 4 and 3 of 20 times on levels
  3 and 5, so no cycle needed lengthening.
- A one-move foe cannot always finish off a player who never sends. On level 2,
  the homebody's only planets in reach of a full home regrow more slowly than
  that home does. The old sharp and toughest foes already stalled the same way.
- Cycle length is now the journey's main difficulty dial, tuned per level.
