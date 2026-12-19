# Fleet difficulty

Ed's kids are overrun by level 3: the foe sends from every planet at once, so its
pace grows with its planets while a child still needs three taps per send. Fleet
is a momentum game, so falling behind on pace is final. Decided with Ed on
2026-12-18/19 (how-might-we session).

## Decisions

1. **The journey foe makes one move per cycle.** Each think, it makes a single
   send from a single planet (a reinforcement counts as the move). Cycle length
   is the main difficulty dial along the journey. A move leaves that planet thin
   until the next cycle, and that is the opening a child can punish: the price of
   moving, never a random mistake.
2. **A fixed habit per level.** The foe on each level has one consistent way of
   spending its move, with a gap a child finds by replaying. Nothing random, no
   label, no art. Habits: homebody (never reaches far from its own planets),
   greedy (goes for the biggest garrison, so it arrives spent), hoarder (waits
   until a planet is nearly full, then sends big).
3. **A level stays the same on every try.** No easing after losses, no hidden
   handicaps. Maps, cuts and readouts of the nine levels do not change.
4. **Tough levels.** Finishing a level opens a second version of the same stop:
   the same map against the foe as it plays today (every planet sends each
   think). Level 1 has no foe and no tough version. Finishing every tough level
   unlocks a new theme (unbuilt for now, like `islands` and `crayon`).
5. **Restart lives on the pause screen**, as a third icon. Never one tap from play.
6. **A full planet of yours flashes** as a nudge to use it. Capacity and growth
   stay as they are. Reduced motion gets a still form.
7. **The sandbox keeps its four strengths**, playing as they do today, and its
   challenge is unchanged.

## Rejected (do not re-propose)

Telegraphed sends, random foe mistakes, calling a lost game early (the flood at
the end is funny), rewind, easing after losses, picking a foe character, picking
a head start, a calm or turn-based mode, settling time on captures, regrowing
neutrals, the clock stopping while picking, a slower game overall, scripted
players or win-rate targets in tests, a foe that spares you while neutrals
remain, stars (not this iteration).

## Open

- Whether today's tough levels 7 to 9 are beatable is unknown; Ed has not tried.
  If not, their think interval and starting ships get loosened later.
- Whether level 2's foe should move only when the player does.
- The name and world of the theme earned by the tough levels.

## Tickets

01 the one-move foe and its habits, 02 restart on the pause screen, 03 a full
planet flashes, 04 tough levels. Built in that order on branch `fleet-difficulty`.
