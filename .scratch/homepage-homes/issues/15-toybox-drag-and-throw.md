# 15 - Toy box: drag and throw with inertia

Status: done (PR #278, merged into homepage-homes)
Blocked by: 14
Model: Opus
Gate: tests green; a short screen recording or frame strip of a throw
Prototype: shelf-b.html (grab, drop, tick)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The prototype's hands-on feel.

- A toy can be picked up, dragged and thrown; it slides with inertia, slows, and stays inside the scene. It rotates a little as the prototype's does.
- A tap is still a tap: a press that moves less than a small distance opens the card, a drag never does.
- The physics step is a pure function, unit-tested. One rAF loop that sleeps when everything is at rest.
- Touch and mouse both work; a drag does not scroll the page; a toy's label and link move with it.
- Reduced motion: dragging still moves a toy, but release stops it where it is, with no glide.

## Acceptance

- [ ] Unit tests: a thrown toy decelerates to rest; it stops at the bounds; the loop reports idle at rest.
- [ ] iwft: drag moves a toy and opens no card; a tap opens the card; a throw leaves the toy further on than where it was released.
- [ ] iwft: under reduced motion a released toy does not move after release and nothing is scheduled.
- [ ] A frame strip of one throw in the report.
