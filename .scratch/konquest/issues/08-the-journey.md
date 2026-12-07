# 08: The journey

**What to build:** Fleet opens on the journey: a single path of levels. Winning a level lights it and unlocks the next; finished levels can be replayed. The result screen offers next level and back to the journey on a win, retry and back on a loss. Progress lives in browser storage, keyed by the signed-in player (one shared key when signed out) and following a player change while open (espy's and silt's pattern). Storage that fails never stops play.

Uses levels 1 and 2; the sandbox stop is shown locked at the end of the path.

**Blocked by:** 03

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] iwft: a fresh player sees level 1 open and the rest locked
- [ ] iwft: winning a level lights it and unlocks the next; replay of a finished level works
- [ ] iwft: result screen actions go to the next level, retry, or the journey
- [ ] iwft: progress survives a reload and is separate per player; a player change while open switches progress
- [ ] iwft: with storage refused, the game still plays from the journey
- [ ] No text a child must read to use the journey
