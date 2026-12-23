# fleet

A real-time conquest game at `fleet.homeofed.com`: every planet is a pie, and
the move is sending a fraction of its ships. Vocabulary in
[`CONTEXT.md`](CONTEXT.md); the plan lives in `.scratch/konquest/`.

Stateless ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)): no
database, no migrations, a shallow `/health`. Copied from `templates/starter`.

Fleet opens on the journey (`src/journey/`): levels 1 to 9 as one path, then the
sandbox, which winning level 9 opens. Winning a level lights it and opens the next;
finished levels replay. Winning level 2 or later also opens its tough level, a small stop
beside it: the same map against the every-planet foe, with no hints and no next level;
winning it lights that stop, and finishing every tough level unlocks a theme (ADR 0146).
The sandbox (`src/sandbox/`) plays fresh maps from the generator (`src/game/mapGenerator.ts`,
mirrored through the middle so both sides are equal) with a chosen cut, readout form, foe
strength and map size, picked by icons and remembered. Three wins in a row against the
toughest foe meet the challenge; a loss, or a quit or restart from the pause screen against
that foe, resets the streak.
Progress is kept in browser storage per signed-in player (one shared key when signed
out) and follows a player change; refused storage just means progress lasts the visit.

A level plays on one full-window `<canvas>` (`src/board/BoardCanvas.tsx`) whose
resolution follows the window, with toggle picking, or count-up on phones. Shift+click on a planet
of yours picks all of it, ctrl or cmd+click half (2/3 of thirds). Level 2
brings a seeded foe that makes one move per cycle, each level with its own habit (homebody,
greedy, hoarder) and a shorter cycle up the ladder to level 9 (ADR 0145). The pure game core (`src/game/`) runs in map units, and the
board, journey and menus draw through the active theme (`src/themes/`; the registry lists all
eight themes with their unlock rules; Deep space, Solar system and Pencil are built). A pause
button and page-hide auto-pause stop the clock; the pause screen offers resume, restart and
the way back to the journey; a planet of yours at capacity pulses (a steady mark with reduced
motion), drawn by each theme; the result screen offers next level or
retry, and the way back to the journey, with icons only. Read-only test hooks on the
canvases let the `.iwft` tests read the board and journey while they tap them.

Real-GPU screenshots for judging the look by eye: run `pnpm dev --filter=fleet`,
then `node apps/fleet/scripts/gpu-shots.mjs http://localhost:3013/ <outDir>`. It shoots
`<view>-journey.png` (the journey on a fresh start), `<view>-pick.png` (a planet selected, a slice picked, a fleet in flight),
`<view>-pause.png`, `<view>-won.png` and `<view>-journey-won.png` (the journey after level 1)
on the real GPU (ANGLE Metal); the `phone` view (390x844, touch, count-up) shoots `phone-pick.png`
and `phone-sent.png`.
`scripts/gpu-shots-readout.mjs` (same usage) shoots eighths on the smallest planet in each readout
form plus the refused-send shake and its reduced-motion colour flash; it swaps the levels list through
`window.__fleetTestLevels` (`{ levels, toughFoes }`), set before load, then taps the first stop.
`scripts/gpu-shots-picks.mjs` (same usage, same level swap) shoots a selected planet of yours beside a
foe with 1, half and all of its eighths picked, in landscape (toggle) and phone portrait (count-up):
`<landscape|portrait>-pick-<1|half|all>.png`, plus `landscape-board-sent.png`: two unselected planets
of yours, a neutral and a foe, with your fleet and the foe's in flight, and
`<view>-smallest-<1|3|half|all>.png` with a `-crop` close-up: your planet at the smallest radius (19),
with the hint hand retired so the eighths show.
`gpu-shots.mjs` and `gpu-shots-picks.mjs` take an optional third argument, a built theme id (e.g.
`solar-system`), stored as the chosen theme (`fleet:theme`) before load; without it they shoot the default.

Solar system's planets are cut at load from Ed's 4x4 sheet, `src/themes/art/planets-sheet.webp`
(contract in [ADR 0130](../../docs/adr/0130-fleet-solar-system-planet-sheet.md)). To replace it with a
new sheet (gitignored, at `.scratch/konquest/look/planets-sheet.png`), from the repo root:
`cwebp -q 85 -resize 1024 1024 .scratch/konquest/look/planets-sheet.png -o apps/fleet/src/themes/art/planets-sheet.webp`;
then run `src/solarSystem.iwft.tsx` and re-shoot with `gpu-shots.mjs` and `gpu-shots-picks.mjs` and the
`solar-system` argument.

Pencil's paper is Ed's texture as a seamless 512 px tile, `src/themes/pencil/paper.webp`, whose mean
colour is `PAPER`; it loads through `src/themes/tileArt.ts`, and the code-drawn paper stands in while it
loads or if it fails ([ADR 0132](../../docs/adr/0132-fleet-eds-art.md)). Encode a new tile at `-q 95 -sharp_yuv`:
lower qualities smooth away the grain. Chalkboard's slate stays code-drawn.

| Mode          | Command                                   | Backend                                     |
| ------------- | ----------------------------------------- | ------------------------------------------- |
| dev simulator | `pnpm dev --filter=fleet` (port 3013)     | real router, no Store (Vite middleware)     |
| .iwft         | `pnpm test --filter=fleet` (CT port 3113) | real router in-browser, no Store            |
| production    | `pnpm build && pnpm start`                | real router, shallow `/health`, estate gate |

See [`CLAUDE.md`](CLAUDE.md) for layout and rules.
