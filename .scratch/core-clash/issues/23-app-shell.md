# 23 - App shell

**What to build:** boing exists as a new stateless app copied from the starter template, following the
adding-an-app how-to. It runs locally in simulator mode and in the docker stack and shows an
empty page behind the estate gate. The folders the [spec](../spec.md) names (engine, parts, modes, themes,
runner) exist and a lint rule keeps them apart: the engine imports from none of the others,
parts and modes import only the engine's public surface, and nothing in the engine, parts or
modes imports from themes or the runner's on-screen half. No database.

**Blocked by:** None - can start immediately

**Status:** ready-for-agent

- [ ] The app is named boing, takes the next free row of the port registry and adds itself to it
- [ ] Compose service, deploy job (copied from boop's, not hub's), `fly.toml` and estate gate wiring are in place; nothing is applied to real infrastructure
- [ ] A shallow `/health` answers; there is no Store
- [ ] The folder boundaries are enforced by lint, with a test or fixture proving a forbidden import fails
- [ ] The app has a scoped `CLAUDE.md`, a `README.md` and a `CONTEXT.md` holding the terms listed in the spec's Domain language section; the context map has its line
- [ ] Routes exist for the game and for hidden tool pages (bench, sheet, sound board), the latter empty for now
- [ ] `pnpm lint`, `pnpm typecheck` and the app's tests are green
