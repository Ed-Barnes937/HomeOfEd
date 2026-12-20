# 0148 - boing: the ring holds its places while it stays open

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** `.scratch/boing-kid-feedback/` ticket 04; spec decision "the ring's buttons do not
  move while the ring stays open on a part that has not moved" (confirmed by Ed)

## Context

The kids could not turn a wall to 90 degrees, saw the turn button "shrink the wall", and saw the
ring open "outside the game" at the edge.

Reproduced by tapping one screen spot six times, as a child does (the old iwft pressed by name,
which finds the button again each time). The ring was laid out afresh around the part on every
change, so once the wall turned 15 degrees the buttons moved round it and the next tap landed on
the neighbour. A default wall mid-arena at 1440x900 went turn/size 1/16, 1/12, 1/8, 1/4, 1/4, 1/4
under six taps on "Turn right": one turn, then "Shorter" four times. Elsewhere later taps hit "Bin",
"Longer", "Stops shots" or the bare arena. Of 40 cases (walls of 16 and 28 mid-arena and at each
edge, both turn buttons, 1440x900 and 844x390), two reached 90 degrees.

Measuring every ring button against the arena canvas (each part kind at each edge and corner, long
walls along each edge at several turns, at 1440x900, 1024x768 and 844x390) found one escape: the
layout's last resort. A wall in a corner had no fan or packed spots tried, so every button was
clamped flat against the arena's edge (out by 0.02 to 0.03 px after rounding), on top of the wall
and on top of each other, with the button's drop shadow over the arena's border. A property test
over `ringLayout` also found buttons from two open arcs crowding each other (3.4 units apart for a
6.5 unit button).

## Decision

- **The hold.** The page keeps the part as it stood when its ring opened (`ringed` is that part, not
  its id) and lays the ring out around that. Turn, resize and setting changes do not move the
  buttons. Opening the ring again (tapping the part) or moving the part lays it out afresh; a drag
  already closes the ring.
- **A shifted part.** When `keepInside` pushes a turning or growing part away from an edge, the ring
  stays where it was on screen: the child's finger is the fixed point. A wall that turns or grows
  may pass under the held buttons; they stay on top and tappable.
- **The last resort.** `ringLayout` tries the packed layout before the clamp, and once past the
  packing reach takes the packed layout as soon as it is closer than the current ring radius,
  rather than only after a fan fits. The clamp keeps the same edge clearance as every other spot.
- **Crowding.** A spread whose buttons from different arcs sit closer than the button spacing is
  refused, and the next reach is tried.

## Consequences

- Six taps on one spot of either turn button bring a wall to exactly 90 degrees at the same length,
  mid-arena and at every edge, at 1440x900 and 844x390.
- The ring can sit over its own part after a turn or a resize until it is reopened. Reopened, it
  stands clear of the part again.
- A wall turned near an edge keeps the shift `keepInside` gave it; turning back does not return it
  to the edge.
- Every ring button is inside the arena with the edge clearance, apart from the others and off its
  part, for every part kind across the property test's grid of positions, turns, sizes and button
  sizes (6.5 to 10 arena units, the 1440x900 to 844x390 range).
- A ring button can still sit over the mirror link button when the part is near the top of the
  centre line (it did before this change too). The ring is drawn on top, so its buttons stay
  tappable; the link button is hidden under them until the ring closes.
