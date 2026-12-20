# 19 - ADR and docs for the homes

Status: done (PR #260, merged into homepage-homes)
Blocked by: 03
Model: Sonnet
Gate: docs reviewed against the spec
Prototype: none
Spec: ../spec.md (read with ../decisions.md and ../standing-orders.md)

## What to build

Record the decision and keep the guides current.

- One ADR in `docs/adr/`, MADR-lite, taking the next free number at the time of the PR: homes versus themes, the eager shell and lazy chunks, the one registry with fallback toys, where the choices are saved (localStorage, per device, switched-off set, last-opened stamps) and why not the family service, and that Polish replaced the old page. List the nine cut directions as rejected.
- `apps/hub/CLAUDE.md`: the layout section and the rules, updated for the shell, homes, registry, previews module and preferences store. Keep the reduced-motion rule pointing at wherever `drivePreview` now lives.
- `docs/how-to/adding-an-app.md`: the hub card step becomes "add the app to the registry"; say that it then appears in all four homes with a fallback toy, and that bespoke toys are optional follow-ups.
- `apps/hub/CONTEXT.md` (and `CONTEXT-MAP.md` if it needs a pointer): the terms home, shell, registry, toy, fallback toy, preferences.
- No reminders of future work in any CLAUDE.md.

## Acceptance

- [ ] The ADR states each decision with its reason and matches `spec.md` and `decisions.md`.
- [ ] Every path the docs name exists on the branch at merge time. If later tickets move something, ticket 20 corrects the docs.
- [ ] `pnpm lint` passes.
