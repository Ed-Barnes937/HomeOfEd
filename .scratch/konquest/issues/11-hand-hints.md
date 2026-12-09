# 11: Hand hints

**What to build:** An animated hand teaches the gesture without words: in level 1 (select, pick, send) and in the first level the child plays with count-up picking (select and count up, send). Each step's hint stops once that step is done and is remembered so it never returns.

**Blocked by:** 04, 08

**Status:** done (merged into konquest-clone, 2026-12-08)

- [ ] iwft: level 1 shows the select hint, then the pick hint after selecting, then the send hint after picking, then none
- [ ] iwft: hints don't return on replay or after a reload
- [ ] iwft: on a phone viewport, the first level played shows the count-up hints even if level 1 was finished on a tablet
- [ ] The hand respects reduced motion (a still hand that moves between steps)
