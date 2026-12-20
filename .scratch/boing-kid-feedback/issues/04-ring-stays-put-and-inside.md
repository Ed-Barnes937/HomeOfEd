# 04 - The ring: turning a wall to 90 degrees, no surprise shrink, never outside the arena

Status: ready-for-agent
Type: task
Blocked by: 06

Three notes from the kids, probably one cause plus one more:

1. "We can't rotate walls 90 degrees to form an arena."
2. "The wall rotate button also seemed to shrink the wall."
3. "The menu opens outside the game when you click an item on the edge of the game area."

Files: `apps/boing/src/pages/editor/Ring.tsx`, `ringLayout.ts`, `build.ts`, `ring.iwft.tsx`.

Ed confirmed the fix on 2026-12-20: "let's just make the menu not rotate with the item". The
hold below is decided; the reproduction is still the failing test you start from.

## Reproduce first

A turn is 15 degrees (`TURNS_PER_CIRCLE = 24`), so 90 degrees is six taps. `Ring` re-runs
`ringLayout` on every change to the part, so as the wall turns the buttons re-flow around
it; a child tapping the same spot six times lands a later tap on "Shorter" (the neighbour
slot), and never reaches 90. Reproduce as a child would: place a default wall, open its
ring, read where "Turn right" is on screen, then click that same screen point six times
(not `pressRing`, which re-finds the button). Record the wall's turn and size after each
tap. Try both turn buttons, a few wall lengths, mid-arena and near each edge, and phone and
laptop viewports. Existing iwft use `pressRing`, which is why they never caught it.

For note 3: with real browser boxes, place each part kind at each edge and corner (and a
long wall along each edge, at several turns), open the ring and compare every ring button's
bounding box with the arena canvas's. Include the smallest supported viewport, where the
button's 40px floor makes it large in arena units, and the `ringLayout` fallback path.
Find which case escapes before changing anything.

## Wanted

- Tapping one screen spot repeatedly on a turn button turns the wall each time and never
  hits another button: the ring's buttons hold their places while the ring stays open on a
  part that has not moved (turn, resize and setting changes do not re-flow it; reopening
  the ring or moving the part lays it out afresh). If the reproduction shows a second
  cause as well, fix it too and say so.
- A wall can be brought to exactly 90 degrees from its stamped angle by the turn buttons
  alone, wherever it stands, and stays the same length. If a wall near an edge is pushed
  by `keepInside` when it turns, the ring follows the part and the tap spot still works,
  or report why it cannot.
- Every ring button lies wholly inside the arena box for every part kind, position, turn,
  size and supported viewport.
- Turn and resize tests in iwft tap fixed screen points where that is the behaviour under
  test. A unit property test over `ringLayout` covers the inside-the-arena rule across a
  grid of positions, turns and button sizes.
- ADR `docs/adr/0148-boing-ring-holds-its-places.md`.
