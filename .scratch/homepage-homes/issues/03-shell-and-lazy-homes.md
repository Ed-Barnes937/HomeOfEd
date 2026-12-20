# 03 - Eager shell and lazy-loaded homes

Status: done (PR #259, merged into homepage-homes)
Blocked by: 01, 02
Model: Sonnet
Gate: iwft green; today's page unchanged to the eye
Prototype: none
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

`/` renders an eager shell that loads the chosen home as its own chunk (spec, "Eager shell").

- The shell owns the who's-playing chip (move it and `useWhoIsPlaying` out of the page as is), reads the chosen home from the preferences store before first render, and renders the home through `React.lazy` over a dynamic import.
- A homes registry in the shell: per home an `id`, on-screen `label`, loader and thumbnail slot. It starts with one entry, `polish` (label "Cards").
- Today's page becomes the `polish` home, moved with its styles and its hop animation, minus the chip. Its look does not change in this ticket.
- The default home is a constant, `polish` for now (decision 19). A saved id that is not registered reads as the default.
- While a chunk loads the shell shows the paper background and the chip, nothing else. No spinner, no layout jump when the home arrives.

## Acceptance

- [ ] iwft: the home's module is not part of the entry and is requested once the shell renders.
- [ ] iwft: with a saved choice, the first painted home is the saved one.
- [ ] iwft: a saved id that is not registered falls back to the default and does not throw.
- [ ] Every test in `home.iwft.tsx` still passes, moved or adapted to the shell; the chip tests assert against the shell.
- [ ] The prefs store reaches the shell by injection, so the iwft harness passes the in-memory fake.
