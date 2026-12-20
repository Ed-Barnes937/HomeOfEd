# apps/boing - scoped rules

A marble-battle toy at `boing.homeofed.com`: a child builds both sides of a machine and
watches the match. Vocabulary: [`CONTEXT.md`](CONTEXT.md). Spec and tickets:
`.scratch/core-clash/`.

**Stateless** ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)); copy base was
`templates/starter`. No `schema.ts`, `store.ts`, migrations or `@hoe/db`.

## Layout

```
src/
  engine/           the marble-battle engine; imports from no other boing folder
  parts/            part kinds; import only engine/index.ts
  modes/            modes (core destruction); import only engine/index.ts
  maps/             the saved map format, its loader, upgrade steps and the shelf; imports only engine/index.ts, modes and parts
  sound/            the sound layer: the fixed sound list, ceilings, mute, outputs; imports only engine/index.ts
  themes/           the WebGL2 renderer, the view, the sprite atlas and the themes (toy box, cardboard and paper)
  runner/headless/  the headless clock
  runner/onScreen/  the on-screen clock and the arena test hook
  pages/            the game page, its shelf storage and player bar, and the hidden bench, sheet and sound board pages
  pages/editor/     the build (the editor's list of parts) and the tray
  router.tsx        routes: / , /bench , /sheet , /sound-board
  server/           router.ts (createTRPC<void>), simulator.ts, main.ts (createAppServer,
                    shallow /health, the estate gate), main.test.ts
  testing/          IwftApp harness (fixed seed), iwft fixture, page objects, renderer probe
eslint.boundaries.js  the folder boundaries, the determinism rule and the themes' clock bar;
                      src/boundaries.test.ts proves them
```

## Commands

- `pnpm dev --filter=boing` - simulator mode on port **3014**.
- `pnpm --filter boing run test` - Vitest then Playwright CT (CT port 3114), then the cross-browser same-match check.
- `pnpm --filter boing run tripwire` - the stress tripwire in Chromium and WebKit; run it with
  nothing else busy, as CI does in its own step (ADR 0133).
- Prod (container): `pnpm build` then `pnpm start`; compose host port 8094.

## Rules

- Relative imports carry explicit `.ts`/`.tsx` extensions; server code sticks to erasable TS.
- A new folder boundary is a new entry in `eslint.boundaries.js` and a case in
  `src/boundaries.test.ts`.
- Gated ([ADR 0093](../../docs/adr/0093-estate-gate.md)): in `ESTATE_APPS`, `fly.toml` sets
  `FAMILY_ACCOUNT_URL`, compose carries the two `FAMILY_*` lines.
- Maps (`boing.map.<n>`) and device state (`boing.device`) are the signed-in child's: the page
  reaches them only through `browserShelf(player)` in `pages/shelfContext.ts`, which wraps
  `profileStorage` ([ADR 0149](../../docs/adr/0149-boing-per-profile-maps.md)). A new stored key
  joins that profile list; never read `window.localStorage` anywhere else.
