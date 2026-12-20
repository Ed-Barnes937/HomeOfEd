# 35 - Follow-ups after go-live

Status: needs-triage
Blocked by: none

The epic went live on 2026-12-20 (PR #291). Tickets 01 to 34 are done; 21 to 34 were written during the run and are not kept. These are the things found and not built. Each is Ed's call: build, or drop.

## Faults

- Toy box does not lay out again on a height-only resize, so toys can be clipped.
- Toy box: a width resize resets toys that were dragged.
- Toy box: the first layout in WebKit and Firefox differs from the one after a resize.
- Toy box, WebKit: a toy stays lit after a fast release until the mouse moves.
- Toy box: toys can cover the rug's stitched line.
- Toy box, small phones: toys shrink to about 0.36 scale and 14 apps pile at the centre (decision 58).
- Sandbox, phone: Boids drop straight through the "home" letters to reach perches on the second line.
- Sandbox: the Boids pill sits about 100px above the perched flock at 1440 wide, and covers the left edge of Silt's funnel on a phone.
- Sandbox: in the first 2 seconds the word of the day types slower than the prototype, the rake draws less and Fleet fires later (was ticket 23, never built).
- A finger drag on the Toy box floor in WebKit was never checked on a real phone; Playwright cannot hold a touch in WebKit.
- Tests: `ToyboxPom.throwToy` sends its gesture over CDP, so it is Chromium-only.

## Look calls never answered

- Sandbox: whether flying Boids should keep out of the fridge magnets' space (landing already does). After ticket 34 the long crossing home is a nearly flat band on desktop and the loops look scribbly on a phone.
- Sandbox: Silt, Boids and boing step 60 times a second on a 120Hz screen with no smoothing.
- Sandbox: the word of the day caption is about 13.6px at 390px wide, the smallest text on the stage.
- Cards: 12 cards fill 1440x800 exactly; a thirteenth app makes the page scroll, and 1280x720 already scrolls.
- Console: where the light/dark toggle sits, the blurb showing on a phone, the blurb's ink changing per tile for contrast, and the sleepy HEIG chip having no face.
- Toy box: the rug line "a quiet corner, full of little ideas", the blank lid tag, toys resting over each other, the uncapped lean while dragging, the calendar asking about "susurrus", HEIG's tag "still wrapped up" (decision 60), and whether to keep the tag that grows to show a blurb (ticket 31).
- Toy box: `held` stays in the hot state until checked on a phone (decision 59).
