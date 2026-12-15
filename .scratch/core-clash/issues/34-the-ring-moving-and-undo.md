# 34 - The ring, moving and undo

**What to build:** A placed part can be changed. Tap it and a ring of step buttons opens around it and stays
open between presses: turn left and right, longer and shorter, its setting as an on/off icon,
and a bin. Drag a part to move it. Undo is always on screen, and clear-all asks first.

**Blocked by:** 33 (Tray, arm and stamp)

**Status:** ready-for-agent

- [ ] The ring holds only what that part can do, read from the part kind
- [ ] Turning and resizing go in steps; three turns are three taps
- [ ] Tapping anywhere else closes the ring
- [ ] Dragging a placed part moves it, snapping to the grid; it is the only drag in the editor, with no pinch, double tap or long press
- [ ] Stops shots and spinner direction can be toggled from the ring and the part's drawing changes
- [ ] The bin removes the part and frees its limit dot
- [ ] Undo reverses every editor action, one at a time
- [ ] Clear-all asks with a tick and a cross and can itself be undone
- [ ] Tested as iwft

**Notes:** Open risk from the spec: a six-year-old may not manage press, hold and drag on a trackpad. Keep moving cheap to extend with a tap-then-tap way; do not build it now.
