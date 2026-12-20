# 08 - The ring: clearer pictures, and a bubble that names the button

Status: ready-for-agent
Type: task

Ed chose "C with D" from ticket 05's exploration (2026-12-20): clearer pictures with no
permanent words, plus a word that shows for the button in use. The throwaway code is in
`/private/tmp/claude-501/s/344931514782/scratchpad/ticket-05/variants.patch` with its
`notes.md` and screenshots; read it for the ideas, then build properly (do not apply it as is).

## Wanted

### Pictures (C)

- New ring pictures that a child who cannot read gets at a glance: turn left / turn right
  as a little wall turning with a curved arrow, longer as a short wall with arrows pointing
  out, shorter as a long wall with arrows pointing in, stops shots as a shot stopping at a
  wall (on and off states told apart by more than colour), spin direction as a spinner with
  an arrow, bin as today.
- They must read at the ring button's smallest size (40px) in all four themes. The
  prototype's faded "before" wall was too faint: every stroke that carries meaning is full
  strength. Drawn with `currentColor` like the other icons in `pages/icons.tsx`.
- The ring takes no more room than today, and ticket 04's rules still hold (buttons hold
  their places, all inside the arena).

### Name bubble (D)

- One bubble names the ring button the child is on: under a mouse pointer (hover), on
  keyboard focus, and under a finger from touch-down. A tap always still acts - there is no
  press-and-hold mode and no delay - and after a tap the bubble stays for a moment (about a
  second) so the word can be read, then goes.
- Words: Turn left, Turn right, Longer, Shorter, Stops shots, Spin, Bin - or better ones a
  parent would read out; keep them in step with the buttons' accessible names.
- The bubble sits wholly inside the arena, never over a ring button, and does not take
  taps (`pointer-events: none`). It is not announced twice to assistive tech (the buttons
  already have accessible names). Styled from the furniture tokens, readable in all four
  themes (contrast 4.5), text at least 16px. With reduced motion it appears and goes
  without animation.
- Tests where pragmatic: an iwft for hover, focus and touch showing the right word and the
  tap still acting; the bubble inside the arena for a wall in each corner at 1440x900 and
  844x390. `ring.iwft.tsx` asserts the ring has no text today; move that to "no text until
  a button is in use".
- ADR `docs/adr/0151-boing-ring-pictures-and-name-bubble.md` (short): the ring gains words,
  shown only for the button in use. Update CONTEXT.md's Ring entry.
- Screenshots (wall mid-arena, wall in a corner, spinner; four themes; 1440x900 and
  844x390; with and without the bubble) plus one zoomed sheet of the wall ring per theme at
  phone size in `/private/tmp/claude-501/s/344931514782/scratchpad/ticket-08/`.
