# 0151 - boing: the ring's pictures, and a word for the button in use

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** [ADR 0148](0148-boing-ring-holds-its-places.md) (the ring holds its places);
  `.scratch/boing-kid-feedback/` tickets 05 (the exploration, Ed chose "C with D") and 08

## Context

The ring's turn and size buttons were abstract arrows, so a child who cannot read learnt them by
trying and undoing. Words under every button cost the most room and help only readers. Ed chose
clearer pictures with no standing words, plus one word for the button in use.

## Decision

- **Pictures.** Each picture shows the part changing: a wall under a curved arrow (turn), arrows
  out over a short wall (longer), arrows in over a long wall (shorter), a shot stopped at a whole
  wall or passing through a gap in it (stops shots on and off), a spinner inside two chasing
  arrows (spin direction), and the bin as before. Every stroke that carries meaning is full
  strength; nothing is faded. They draw in `currentColor`, so the four themes and the pressed
  (yellow) face need nothing more. The toggles' two states differ in shape as well as colour. In
  the mirror-linked case the pictures describe the tapped part only.
- **The word.** The ring gains words, shown only for the button in use: under a mouse pointer, on
  keyboard focus (`:focus-visible`, so a tap's focus does not hold it), and under a finger from
  touch-down. A tap always acts at once; after a finger lifts the word stays for a second, then
  goes. The word is the button's accessible name, and the bubble is `aria-hidden` so it is not
  announced twice. It takes no taps.
- **Where it sits.** `ringBubble` tries spots round the button in use, nearest first and upward
  first (a finger covers what is below it), stepping outward a button at a time. It takes the
  first spot wholly inside the arena that covers no ring button and no other button in the arena
  (the mirror link); failing that, one that covers no ring button; failing that, it clamps inside
  the arena above the button.
- **Look.** Furniture face and outline, ink darkened by a quarter toward black (as the shelf
  headings) so it reads at 4.5:1 in every theme, text at least 16px. It pops in, without motion
  under reduced motion, and goes without animation.

## Consequences

- The ring takes no more room than before, and ADR 0148's rules still hold.
- The spinner's word is "Spins clockwise" in both states, as its toggle's name is; the picture and
  the pressed face carry the state.
