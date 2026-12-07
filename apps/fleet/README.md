# fleet

A real-time conquest game at `fleet.homeofed.com`: every planet is a pie, and
the move is sending a fraction of its ships. Vocabulary in
[`CONTEXT.md`](CONTEXT.md); the plan lives in `.scratch/konquest/`.

Stateless ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)): no
database, no migrations, a shallow `/health`. Copied from `templates/starter`.

The page is one full-window `<canvas>` (`src/board/BoardCanvas.tsx`) whose
resolution follows the window. The game core (`src/game/`) is pure and
not drawn yet.

| Mode          | Command                                   | Backend                                     |
| ------------- | ----------------------------------------- | ------------------------------------------- |
| dev simulator | `pnpm dev --filter=fleet` (port 3013)     | real router, no Store (Vite middleware)     |
| .iwft         | `pnpm test --filter=fleet` (CT port 3113) | real router in-browser, no Store            |
| production    | `pnpm build && pnpm start`                | real router, shallow `/health`, estate gate |

See [`CLAUDE.md`](CLAUDE.md) for layout and rules.
