# 01: Scaffold Fleet

**What to build:** Create the Fleet app from the stateless starter so it runs locally, in the docker stack and in CI, serving one page with an empty board canvas. No game yet.

Follow the adding-an-app how-to. Fleet is stateless (ADR 0008): no database, shallow `/health`.

**Blocked by:** None (can start immediately)

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] `apps/fleet` exists, copied from the starter, package named for Fleet, at the `fleet` subdomain
- [ ] Dev and CT ports taken from the next free row of the port registry, and the registry updated
- [ ] Fly config written for a `fleet` app (not applied; infra is human-gated)
- [ ] Deploy job copied from boop's (not hub's), with Fleet's affected check, Fly config path and smoke URL
- [ ] Compose service added on a fresh host port; estate gate on and Fleet added to the estate app list and compose env
- [ ] The page shows a full-window canvas that resizes with the window
- [ ] The glossary drafted at `/Users/edward.barnes@glean.co/Code/Worktrees/HomeOfEd/konquest-clone/.scratch/konquest/CONTEXT.md` (gitignored, so read it by that absolute path) moved into the app as its `CONTEXT.md`; the context map lists Fleet
- [ ] Fleet's scoped `CLAUDE.md` and `README.md` are current
- [ ] `pnpm lint`, `pnpm typecheck` and Fleet's tests are green
