# 04: Count-up picking and portrait

**What to build:** On phones the child picks by tapping the selected planet once per slice, and the map turns for portrait.

Count-up picking: first tap on your planet selects it and picks 1 slice; further taps add a slice clockwise from the top; a tap past the whole empties the pick (still selected); tapping another planet sends a non-empty pick, otherwise switches (own) or does nothing; empty space deselects. The mode is count-up when the viewport's short side is under 600 CSS px, toggle otherwise, rechecked on resize and rotate. Maps are authored landscape and turned a quarter turn in portrait (as in the prototype). A tablet in portrait keeps toggle picking.

**Blocked by:** 02

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Unit: the count-up pick controller as a tap table, including wrap to an empty pick
- [ ] Unit: mode choice by viewport short side
- [ ] iwft (phone viewport, touch taps): select, count up, send, capture
- [ ] iwft: rotating or resizing across 600 px switches the mode
- [ ] iwft: a tablet portrait viewport keeps toggle picking
- [ ] Portrait maps are turned, fit the screen with room for the readout, and never scroll
