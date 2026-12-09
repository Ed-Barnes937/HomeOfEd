# 19: Leave a level from the pause screen

**What to build:** A child partway through a level can go back to the journey: the pause screen gets a journey icon, the same one the result screen uses (no words). Leaving abandons the level (nothing is recorded as won). Ed's call after his hands-on look (decisions.md, "Leaving a level"); ticket 12 treats it as the quit that resets a toughest-foe streak.

Also fixes the epic branch's typecheck: tickets 09 and 10 merged side by side, and `apps/fleet/src/sound.iwft.tsx`'s foe settings fixture lacks 09's new `keepsASlice`. Fix that first, in its own commit.

**Blocked by:** 06, 08

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Fleet typecheck green on the epic branch again
- [ ] iwft: pause mid-level, tap the journey icon, land on the journey; the level is not lit and progress is unchanged
- [ ] The icon is the result screen's journey icon, themed through tokens
