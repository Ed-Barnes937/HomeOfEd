# 20: Picked slices fill in, with stronger contrast

**What to build:** Ed's hands-on look (decisions.md, "Hands-on look, 2026-12-08"). Picked slices no longer lift out of the pie: they stay in place and fill in. The three things a child reads on a selected planet of their own - the picked (filled) slices, the planet's own colour, and the blue "you" ring - must be clearly different from each other at a glance, on Deep space (the only built theme). Count-up picking and the toggle mode both use the new look; reduced motion is unaffected (nothing moves now).

**Blocked by:** 05, 08

**Status:** done (merged into konquest-clone, 2026-12-08)

- [ ] Picked slices are drawn in place (no offset, no lift animation); unpicked slices unchanged
- [ ] Unit: colour contrast ratio of at least 3:1 between the pick fill and the planet fill, the "you" ring and the planet fill, and the "you" ring and the pick fill (and the ring against the board background); the foe's dashed ring keeps the same bar against its planet fill
- [ ] Slice lines and the ship count still read on both picked and unpicked slices
- [ ] Checked by eye from real-GPU screenshots (a selected planet with 1, half and all slices picked, in landscape and phone portrait) by a fresh reviewer
