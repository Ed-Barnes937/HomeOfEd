# apps/fleet - scoped rules

A real-time conquest game at `fleet.homeofed.com`: every planet is a pie and the
move is sending a fraction of its ships. Domain vocabulary:
[`CONTEXT.md`](CONTEXT.md). Plan and tickets: `.scratch/konquest/`.

**Stateless** ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)); copy
base was `templates/starter`. No `schema.ts`, `store.ts`, migrations or `@hoe/db`.

## Layout

```
src/
  server/           backend: handlers, router.ts (createTRPC<void>), simulator.ts, main.ts
                    (createAppServer, shallow /health, the estate gate), main.test.ts
  board/            BoardCanvas - the full-window canvas, resolution follows the window
  game/             pure game core in map units (game.ts), level data, toggle pick
                    controller, hit testing; no DOM
  pages/            HomePage - the one route
  testing/          IwftApp harness, iwft fixture, HomePagePom
  board.iwft.tsx    whole-frontend tests: canvas fills and follows the window
```

## Commands

- `pnpm dev --filter=fleet` - simulator mode on port **3013**.
- `pnpm test --filter=fleet` - Vitest (`*.test.ts`) then Playwright CT (`*.iwft.tsx`).
- Prod (container): `pnpm build` then `pnpm start` (default port 8080).
- Ports: dev 3013, CT 3113, compose host 8093.

## Rules

- TDD: unit test against injected seams first, `.iwft` only for whole-page behaviour.
- Relative imports carry explicit `.ts`/`.tsx` extensions; server code sticks to
  erasable TS syntax (ADR 0004).
- Gated by the estate gate ([ADR 0093](../../docs/adr/0093-estate-gate.md)): `main.ts`
  gates documents exactly when `FAMILY_ACCOUNT_URL` is set; fleet is in `ESTATE_APPS`.
- No player-facing text is needed to play; use icons, numbers and fractions.
