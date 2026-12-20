# 12 - Console home: hero, tile row and every input

Status: done (PR #274, merged into homepage-homes)
Blocked by: 03
Model: Opus
Gate: iwft green; screenshots match kid-b.html at four views
Prototype: kid-b.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The console home screen, in registry order for now (ticket 13 adds recency).

- A hero for the focused app: its name fitted to the space, its blurb, its preview drawn large from the previews module, and a Play link. The not-yet-released app gets the prototype's sleepy hero and no link.
- A scroll-snap row of tiles, one per app, with New and Updated pills from `pillFor`.
- The whole screen crossfades to the focused app's colour. Give each app its colour in this home, not in the registry, with a derived colour for an app that has none.
- Focus moves by swipe, tap on a tile, left and right arrows, and wheel. Enter, or a tap on the focused tile or the hero, opens the app. Keep the focus model a pure reducer, unit-tested.
- The prototype's avatar is not rebuilt: the shell's chip is the avatar. Leave it room.
- Reduced motion: no crossfade, no hero loop, one settled preview frame, snap without smooth scrolling.
- Register the home (label "Console") with a code-drawn thumbnail.

## Acceptance

- [ ] Unit tests for the focus reducer: bounds, wrap or no wrap as the prototype has it, wheel throttling.
- [ ] iwft: arrows, tap, wheel and a touch swipe each move focus; Enter on a released app follows its link; the not-yet-released app opens nothing.
- [ ] iwft: every released app has a real link in the DOM whichever tile is focused.
- [ ] iwft: an app added to the registry gets a tile, a hero and a colour.
- [ ] iwft: under reduced motion nothing is scheduled and a theme toggle repaints.
- [ ] Screenshots at the four views beside the prototype's.
