# 06 - Sandbox: the stage, labels and fallback toy

Status: done (PR #263, merged into homepage-homes)
Blocked by: 03
Model: Opus
Gate: iwft green; stage screenshots at four views
Prototype: toy-a.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

The sandbox home with no bespoke toys yet: every app appears as the generic fallback toy. This ticket sets the contract the toy tickets fill.

- A full-screen canvas stage around the huge "home of ed" wordmark, laid out as in the prototype at both sizes, with one rAF loop owned by the stage.
- A **toy contract**: each toy is its own file exporting one object (set-up for a given layout slot, step, draw, poke, and the anchor its label follows). Toys are looked up by app id. Registering a toy is one line in one map, or none (a glob). The stage hands each toy its slot, the palette and a shared world it may read (the wordmark's solid pixels).
- The **fallback toy** for an app with no bespoke one, and the **"?" toy** for a not-yet-released app, both in the prototype's drawing style.
- **Labels**: every toy has an always-visible label that is a real `<a href>` over the canvas (the not-yet-released app's is plain text). A layout pass keeps labels from overlapping each other, the chip and the picker, including a label that follows a moving toy.
- The stage shows only apps switched on in the preferences store. The list UI is ticket 10.
- Reduced motion: toys are set up and drawn once in a settled state, no rAF, repaint on theme change.
- Register the home (label "Sandbox") with a code-drawn thumbnail.

## Acceptance

- [ ] iwft: every released app has a visible, keyboard-reachable link with its name; HEIG is present and not a link.
- [ ] iwft: an app added to the registry with no bespoke toy shows the fallback toy and a working link (the named fallback test).
- [ ] Unit test for the label layout: no two label boxes intersect for a crowded input, including one moving anchor.
- [ ] iwft: an app switched off in the store is absent from the stage.
- [ ] iwft: with `sandbox` saved, the `polish` chunk is never requested, and the reverse; the first painted home is the saved one (the named chunk and no-flash tests, now across two real homes).
- [ ] iwft: under reduced motion no animation frame is scheduled, and a theme toggle repaints.
- [ ] Screenshots at the four views in the report.
