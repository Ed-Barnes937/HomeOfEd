# 05 - Polish home: the tidied look

Status: done (PR #262, merged into homepage-homes)
Blocked by: 03
Model: Opus
Gate: screenshots match evo-a.html at four views
Prototype: evo-a.html
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Restyle the `polish` home to the prototype: wordmark bottom-left with its hop, a three-column rail of larger previews sized so all cards fit with no inner scrollbar, two columns on a phone. Cards keep the canvas preview, name, LIVE or soon label, and the New and Updated pills from `pillFor`.

- The rail must still fit with one more app than today (12 cards) at 1440x800 without an inner scrollbar. Prove it with a test that adds an app.
- Larger previews run the drawers at a zoom so the drawing fills the card (the prototype brief explains the logical size the drawers expect).
- The paper texture and `_paperTokens.scss` palette stay.

## Acceptance

- [ ] iwft: at 1440x800 the rail has three columns and no element inside the page scrolls; at 390x844 two columns and no horizontal overflow.
- [ ] iwft: with a twelfth app injected, still no inner scrollbar at 1440x800.
- [ ] The carried-over reduced-motion, theme-repaint and pill tests pass.
- [ ] Screenshots at 1440x800 and 390x844, light and dark, next to the same four of `evo-a.html`, in the ticket report.
