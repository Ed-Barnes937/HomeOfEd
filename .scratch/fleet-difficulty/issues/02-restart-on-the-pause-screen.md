# 02: Restart on the pause screen

**Status:** built on `fleet-difficulty`, uncommitted (2026-12-19)

**What to build:** The pause screen gets a third icon, restart (no words, themed
through tokens like its neighbours). It starts the level again from the top, the
same as retry on the result screen. In the sandbox it counts as a quit for the
toughest-foe streak and then starts a new game, so a restart cannot dodge a loss.

- [ ] iwft: pause mid-level, tap restart, the level is back at its start and running
- [ ] iwft or unit: a sandbox restart against the toughest foe resets the streak
- [ ] POM gains the restart action; `CLAUDE.md` layout line current
- [ ] lint, typecheck, tests green
