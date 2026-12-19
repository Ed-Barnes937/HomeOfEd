# 20 - Last visual gate in Chromium, WebKit and Firefox

Status: ready-for-agent
Blocked by: 04, 05, 11, 13, 18, 19
Model: Opus
Gate: three engines, four homes, four views; then HANDS-ON STOP 2
Prototype: all four
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Nothing new. Look at the finished homepage where its users are, and fix what is wrong.

- Run the built hub (not the CT harness) and screenshot each of the four homes at 1440x800 and 390x844, light and dark, in Chromium, WebKit and Firefox. That is 48 views; lay them out as one contact sheet per home.
- In each engine exercise: the picker by pointer and keyboard; a sandbox toggle and the minimum of 2; a toy box throw and card; console swipe, arrows and wheel; reduced motion on.
- Fix engine faults in this ticket when small (a missing prefix, a canvas text metric, scroll-snap or pointer-event differences). Anything larger becomes a new ticket; tell the orchestrator.
- Check the docs from ticket 19 still name real paths.
- Confirm from a production build that the entry chunk holds no home, and report the size of the entry and of each home chunk.

## Acceptance

- [ ] Four contact sheets saved under the scratch directory and linked in the report, with every fault found listed as fixed or ticketed.
- [ ] Whole hub suite, `pnpm lint` and `pnpm typecheck` green.
- [ ] Chunk sizes in the report.

## After this ticket

The orchestrator stops for hands-on stop 2: starts `pnpm dev --filter=hub`, and Ed checks a real phone and Zen. Only then is the PR from `homepage-homes` to `main` opened, for Ed to merge.
