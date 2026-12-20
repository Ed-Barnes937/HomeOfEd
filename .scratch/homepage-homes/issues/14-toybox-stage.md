# 14 - Toy box: the rug, the box, the card and the fallback toy

Status: done (PR #275, merged into homepage-homes)
Blocked by: 03
Model: Opus
Gate: iwft green; stage screenshots at four views
Prototype: shelf-b.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The toy box home with no bespoke toys yet: every app is the generic fallback toy. Dragging is ticket 15, the torch is ticket 18.

- The scene: the rug with its stitched text, the box, floorboards, laid out as in the prototype at both sizes, in light mode and a plain readable dark mode.
- A **toy contract**: each toy is its own file exporting an SVG component in the prototype's hand-drawn stroke style, looked up by app id; registering one is one line or none.
- The **fallback toy** and the not-yet-released app's toy.
- Toys are tipped out of the box onto the rug on arrival (the prototype's tumble). Resting places come from a layout function that keeps toys and their labels apart at both sizes; unit-test it.
- A tap on a toy opens the card: name, blurb, pill if any, and a Play button that is a real link. The not-yet-released app's card has no Play. The card closes on Escape and on an outside tap, and returns focus.
- Every released app also has a real link in the DOM without opening a card.
- Reduced motion: toys start at rest on the rug, no tumble.
- Register the home (label "Toy box") with a code-drawn thumbnail.

## Acceptance

- [ ] Unit test: the layout leaves no two toy or label boxes intersecting for 11 and for 14 apps at both sizes.
- [ ] iwft: an app with no bespoke toy shows the fallback and a working card and link (the named fallback test).
- [ ] iwft: tap opens the card, Play is a link to the app, Escape closes and restores focus; the whole flow works by keyboard.
- [ ] iwft: under reduced motion nothing is scheduled.
- [ ] Screenshots at the four views.
