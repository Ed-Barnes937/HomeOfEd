# Kid-friendly physics builder prior art

Type: research
Status: resolved
Blocked by: none

## Question

What do existing build-then-watch physics toys and editors teach about an editor a six-year-old can use on both a laptop and a touch screen? Look at marble run builders, Algodoo, Toca-style toys, Scratch Jr, Marbles on Stream style map editors and similar. Capture patterns for placing, moving, turning, resizing and deleting without text, mirror or symmetry tools, touch-without-hover placement, undo, starter templates and guided first builds, and how they tell a child that a build cannot work.

## Answer

Full findings: `.scratch/core-clash/research/04-kid-physics-builders-prior-art.md` (local, not committed).

No existing product combines build-then-watch physics, a six-year-old audience,
linked-twin mirror editing and a pre-run "cannot work" check, so the editor
prototype is breaking some new ground. Patterns the editor ticket should start
from:

- Two ways to place: tap a tray item then tap the arena, and drag. A missed
  tap-tap costs one tap; WCAG 2.5.7 also requires a non-drag alternative.
- Mario Maker's loop: icon-only undo, an eraser mode, a long-press clear-all,
  and a one-touch trial run that returns to editing by itself.
- ScratchJr: large icon-labelled targets, every action visibly does something;
  it had to simplify deletion because children kept asking for help.
- Marbles on Stream: an on-canvas selection strip (copy, move, rotate, reset,
  delete), and a run gated on the map having the pieces it needs.
- Mirror tools exist only as a mode (Tux Paint symmetry); linked twins that
  follow later edits have no precedent found.
- Guidance: about 2 cm targets for young children; register on touch down;
  large, isolated hotspots; no pinch or double-tap; confirm destructive
  actions; never rely on text; show problems with pulses and arrows, not error
  text.

To test in the prototype: a bottom tray may clash with young children resting
wrists on the bottom edge of a tablet (preschool evidence only). Gaps: no
child-tested touch placement preview; little data for exactly ages 5 to 8;
nothing on how six-year-olds manage trackpad click-and-hold dragging on a
laptop, which is our main device.
