# fleet

A real-time conquest game at `fleet.homeofed.com`: every planet is a pie, and
the move is sending a fraction of its ships. Vocabulary in
[`CONTEXT.md`](CONTEXT.md); the plan lives in `.scratch/konquest/`.

Stateless ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)): no
database, no migrations, a shallow `/health`. Copied from `templates/starter`.

The page is one full-window `<canvas>` (`src/board/BoardCanvas.tsx`) whose
resolution follows the window. It plays level 1 with toggle picking, or count-up on phones: the pure
game core (`src/game/`) runs in map units, and the board draws it through a
theme (`src/themes/`, Deep space only so far). A read-only test hook on the
canvas lets the `.iwft` tests read the board while they tap it.

Real-GPU screenshots for judging the look by eye: run `pnpm dev --filter=fleet`,
then `node apps/fleet/scripts/gpu-shots.mjs http://localhost:3013/ <outDir>`. It shoots
`<view>-pick.png` (a planet selected, a slice picked, a fleet in flight) and `<view>-won.png`
on the real GPU (ANGLE Metal); the `phone` view (390x844, touch, count-up) shoots `phone-pick.png`
and `phone-sent.png`.
`scripts/gpu-shots-readout.mjs` (same usage) shoots eighths on the smallest planet in each readout
form plus the refused-send shake and its reduced-motion colour flash; it picks the level through
`window.__fleetTestLevel`, set before load.

| Mode          | Command                                   | Backend                                     |
| ------------- | ----------------------------------------- | ------------------------------------------- |
| dev simulator | `pnpm dev --filter=fleet` (port 3013)     | real router, no Store (Vite middleware)     |
| .iwft         | `pnpm test --filter=fleet` (CT port 3113) | real router in-browser, no Store            |
| production    | `pnpm build && pnpm start`                | real router, shallow `/health`, estate gate |

See [`CLAUDE.md`](CLAUDE.md) for layout and rules.
