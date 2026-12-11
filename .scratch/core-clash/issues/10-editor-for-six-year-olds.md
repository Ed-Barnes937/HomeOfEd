# The editor for six-year-olds

Type: prototype
Status: claimed
Blocked by: 04, 08

## Question

How should the editor look and behave for a six-year-old on a laptop and on touch? Prototype the tray, placing, on-canvas handles for move, turn, resize and delete, mirror mode, placement preview without hover, and the build-to-run switch, and react to it with Ed and the kids.

## Working notes (ticket still open, 2026-12-11)

A throwaway prototype is published as a private artifact:
[Core Clash editor prototype](https://claude.ai/artifact/1mfHU9aa32P9F9wHCB5sFa).
The artifact is the copy of record. The source also sits at
`.scratch/core-clash/editor-prototype/index.html` (local, git-ignored, one
file, no build step), but it was written in a cloud session whose disk does
not last.

Three variants, switched from the pill at the top or by `#stamp`, `#carry`,
`#flower`. They disagree on purpose:

| | A · Stamp tray | B · Pick up and carry | C · Tap the spot |
| --- | --- | --- | --- |
| Tray | Left side, two columns | Bottom row | None; a ring of parts opens where you tap |
| Placing | Tap a part to arm it, tap the arena to stamp, repeatedly | Drag out of the tray (a tap drops one in the middle) | Tap the spot first, then pick the part |
| Preview without hover | Press and slide: a ghost rides above the finger, lands on lift | Ghost rides above the finger while carrying | Not needed: the spot is chosen first |
| Turn, resize, settings, delete | Strip of step buttons beside the part | Drag knobs on the part, a badge for the setting, drag to the bin | Ring of step buttons around the part |
| Mirror | A switch; linked twins | Two arrows on the centre line copy a whole side once; no link | Link on from the start; a chain on the centre line breaks it |
| Build to run | One Run button | A short marble try-out that returns by itself, plus Battle | Marbles always run while building, plus Battle |

Shared by all three: dots under a tray part show how many each side has left
(the part limit); the "stops shots" setting shows as a pale blue outline;
undo; clear-all that asks with a tick and a cross; a match that ends returns
to the editor by itself. A notes panel (the "i" on the pill) explains the
variants, lists what to watch for, and gives a results block of counts per
variant (parts placed, moves, undos, missed taps, time to first part) to
paste back here. The eye on the pill hides it for testing with the kids
(press and hold the small bar at the top to bring it back).

Departures from the prototype skill's defaults, with reasons:

- The variant lives in the URL hash, not `?variant=`: an artifact page passes
  only a hash through.
- The switcher sits at the top, not the bottom: variant B's tray is at the
  bottom, and the wrist-on-the-bottom-edge question is one of the things
  under test.

What the prototype is not:

- The run is a rough stand-in written for this page (no engine from the
  bake-off), there only so build-then-run can be felt. It says nothing about
  performance or balance.
- Colours, shapes and the two sides' look are placeholders (see the name and
  look ticket).
- No starter choice, guided first build or "this cannot work" hints (that is
  the kid-proofing fog), no saving, no sound, no painting blocks by dragging.

Checked so far: a scripted pass in headless Chromium at laptop size with a
mouse and at phone size with touch, all three variants, no script errors. Not
yet tried on a real iPhone, on the Air, on a trackpad, or by a child.

Waiting on Ed:

1. Try all three on the iPhone now, and with the kids on the Air once back
   (around 2026-12-14). Paste the results block from the notes panel.
2. Say which pieces to keep from which variant: tray place, placing, handles,
   mirror, build-to-run.
3. From watching the kids: could they drag on the trackpad, did they read a
   mirrored twin as the same part, could they find and use the settings?
