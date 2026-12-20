# 01 - App registry and the previews module

Status: done (PR #258, merged into homepage-homes)
Blocked by: none
Model: Sonnet
Gate: tests green; today's page unchanged to the eye
Prototype: shared.js (app list only)
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Split the data and the drawers out of `apps/hub/src/pages/HomePage.tsx` so every home can read them. Today's page keeps working and looking exactly as it does.

- A typed app registry module: per app a stable `id`, `name`, `kind`, `href` (`null` for a not-yet-released app), `pkg`, `status`, optional `soonLabel`, and a one-line `blurb`. Seed it from today's `APPS`. Export helpers the homes will need: the released apps, the not-yet-released ones, lookup by id.
- Draft the blurbs: one short play-first line per app, in the page's warm, quiet voice. Do not copy the prototype's lines. Append all of them to `.scratch/homepage-homes/for-user.md` under "Blurbs for Ed to approve".
- Move the preview drawers (`drawBoids` to `drawIdle`), `drivePreview`, `cvctx`, `ACCENT` and their types into a previews module keyed by `kind`, with one entry point that starts a preview on a canvas and returns its stop and redraw handles. `HomePage.tsx` uses it.

## Acceptance

- [ ] Registry unit tests: ids are unique; every `kind` has a drawer; exactly the apps with `href: null` count as not released; every app has a non-empty blurb with no em dash.
- [ ] `HomePage.tsx` no longer holds the app list or any drawer.
- [ ] `home.iwft.tsx` passes unchanged.
- [ ] Blurb drafts are in `for-user.md`.
