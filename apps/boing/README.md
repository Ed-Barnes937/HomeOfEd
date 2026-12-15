# boing

A toy where a child builds both sides of a marble battle on one arena and presses Play.
Stateless ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)): everything a child
makes stays on the device.

| Mode          | Command                        | Backend                        |
| ------------- | ------------------------------ | ------------------------------ |
| dev simulator | `pnpm dev --filter=boing`      | real router, no Store          |
| .iwft         | `pnpm --filter boing run test` | real router in-browser         |
| production    | `pnpm build && pnpm start`     | real router, shallow `/health` |

Routes: `/` the game; `/bench`, `/sheet` and `/sound-board` are hidden tool pages.

Folders under `src/` (engine, parts, modes, themes, runner) are kept apart by a lint rule
(`eslint.boundaries.js`). See [`CLAUDE.md`](CLAUDE.md) and [`CONTEXT.md`](CONTEXT.md).
