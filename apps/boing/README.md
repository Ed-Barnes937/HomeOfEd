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
(`eslint.boundaries.js`), which also bars chance, the clock and loosely rounded maths from the
engine, parts and modes ([ADR 0134](../../docs/adr/0134-boing-determinism-promise.md)). See
[`CLAUDE.md`](CLAUDE.md) and [`CONTEXT.md`](CONTEXT.md).

## The arena and its units

Every number in a map is a whole count of steps.

| Unit      | Value                                                                |
| --------- | -------------------------------------------------------------------- |
| Grid step | 1/120 of the arena's width; the arena is 120 x 72 grid steps, y down |
| Turn step | 1/24 of a circle (15 degrees)                                        |
| Size step | one grid step of length (a wall's size is its length)                |
| Time      | one step is 1/60 s; the engine counts steps, never seconds           |

A marble's radius is 0.6 grid steps and a peg's 0.5, so two pegs 2 grid steps apart hold a
marble and 4 apart let it through. Box2D sees a grid step as 0.2 m
([ADR 0133](../../docs/adr/0133-boing-stack-box2d-own-shots-webgl2-main-thread.md)).

Shots are not in Box2D: a shot is a circle of radius 0.4 grid steps swept straight each step
over a grid of the parts that stop shots, so it cannot tunnel. Its speed (0.75 grid steps a
step) and flight time are in the mode's rules object. A cannon aims along its turn and sweeps
up to half a turn step either side of it, a quarter of a turn step per shot.

Blocks (a 2 by 2 square) and cores (radius 1.5) sit on the shot layer only. A shot passes its
own side's, takes what it can from the first enemy one it touches, and carries on with what is
left. Shots of opposite sides are swept against each other too, so they meet however fast they
fly. A shot that starts inside a wall's reach and heads in bounces straight off it. The
snapshot gives each block and core its `damage` and `health`.

A part kind declares its settings with defaults, and the mode lists them for the parts it
takes (`mode.settings(kinds)`). A map's part carries an optional `setting` naming the ones it
changes, as whole numbers or on and off; a name the kind does not declare, or a value of the
wrong sort, falls back to the default. The snapshot gives every part its resolved `setting`.
"Stops shots" (on for the wall; off for the cannon, peg and bumper) adds the shot layer to a
part that stays on the marble layer too, so it bounces both sides' shots and takes no damage
([ADR 0137](../../docs/adr/0137-boing-stops-shots-adds-the-shot-layer.md)). The spinner
declares only `direction` (1 or -1), so it never stops shots.

A spinner is a thin bar turning on the marble layer, one circle in 240 steps; Box2D turns it
and the snapshot gives its `turned` angle. A bumper is a ring-shaped contact range around a
small circle: a marble touching it is thrown straight away from its centre at a fixed speed
and the engine emits a `bumperBoing` moment. Neither uses sine or cosine.

## The headless runner

`runHeadless({ map, seed, steps })` in `src/runner/headless` plays a map with no canvas and no
sound, as fast as the processor allows, until the match is over or `steps` run out. It returns
every moment, the final snapshot, a fingerprint every 300 steps and at the end, whether the
match is `over`, and the `ranking`: places best first, each a list of sides, so a tie is one
place holding both. All match tests go through it.

## On screen

`playOnScreen` in `src/runner/onScreen` plays the same engine in the browser: a fixed 60 Hz
step, at most 0.6 of a frame spent stepping (the match slows before frames drop), and
marbles drawn between steps, at 1x, 2x or 4x within the same budget. The game page opens in
the build: `showBuild` draws the hand-built map (`src/pages/handBuiltMap.ts`) in toy box and
nothing steps. Play starts a run from the map with a seed the runner picks (kept in memory
only); Pause holds it; Reset throws the run away and redraws the build from the map. When the
mode says the match is over, the page shows the winner's colour (or neither, for a tie) and
the runner returns to the build after 3 s. Run controls and the result mark are inline SVG
icons in `src/pages/icons.tsx`, drawn in `currentColor`. The iwft harness passes its own seeds
through `SeedContext`, counting up from `FIRST_SEED`, and the test hook reports the run's seed.

## The editor

The build is the editor's own list of parts in the map's shape (`src/pages/editor/build.ts`),
starting from the hand-built map; a run is made from it and never writes back. The tray down
the left shows the mode's parts (`mode.parts`) as icon-only buttons with pictures the theme
paints (`theme.trayIcons(sides)`, a side part drawn half in each side's colour). Tap a part to
arm it (it wiggles), tap again to put it down; each arena tap stamps it, snapped to whole grid
steps, or to the part kind's own `grid` (a block's is 2), and kept wholly inside the arena by
its size and turn (`keepInside`). A new part takes its kind's `startSize`. Press and slide
instead (`src/pages/editor/useArenaPress.ts`, one pointer, mouse or touch) and a ghost follows,
snapped as it will land, under the pointer or riding above a fingertip; lifting stamps it where
the ghost is, and lifting off the arena stamps nothing. The ghost is a theme state: `Stage.draw`
and `BakedTheme.draw` take it, and the test hook's `ghost()` reads it. The mode's `sideOf` gives
the half a part counts against; its `limitsPerSide` show as dots, one row per side, a used dot
hollow. A side with none left, or a build at the part cap (`effectiveCaps`), refuses the stamp:
the ghost looks refused, and the tray picture shakes, again on every refusal. Wiggle and shake
are shared motions (`src/pages/_motion.scss`); under reduced motion they stay still and a
refusal shows as a still outline instead. The tray and arena are locked during a run.

With nothing armed, tapping a placed part opens its ring (`src/pages/editor/Ring.tsx`), plain
HTML over the canvas, open until a tap anywhere else or a run. `ringLayout` keeps each button on
its slot round the part; where a slot would leave the arena or cover the part, the buttons fan
round the open side, stepping further out until they fit.
`ringOf(kind)` holds only what the kind can do: turn left and right if it `turns` (wall,
cannon), longer and shorter if it has `sizes` (smallest, largest, step: wall 4 to 72 by 4,
spinner 6 to 24 by 3, collector and doubler 8 to 32 by 6), each of its settings as an on/off
button, and a bin. Each press is one editor action (`change(build, kinds, action)`), saved like
a stamp; a turn wraps within 0 to 23, a turn or resize is kept inside the arena like a stamp, a
setting flip never moves the part, and a size past its bounds is refused: the button shakes and
nothing changes. A stamp without a `startSize` takes the smallest size. The test hook's `build()` reads the build.

Drawing goes through a theme's baked sprites and the WebGL2 renderer in `src/themes`, through a
view (the whole arena for now). Whole-frontend tests read the arena through the test hook on
the arena canvas (`src/runner/onScreen/testHook.ts`, read by `HomePagePom.snapshot()`), never
by comparing screenshots. See [ADR 0133](../../docs/adr/0133-boing-stack-box2d-own-shots-webgl2-main-thread.md).

## Maps on the device

A map is `{ format, mode, mirrorLink, parts }` in `src/maps`; a part is `{ id, kind, x, y, turn,
size, setting?, twin? }`, all whole numbers; a size lies within the kind's `sizes`, or is 0 for a
kind without them. `loadMap` checks any map fully, runs upgrade steps up
to `CURRENT_FORMAT` and never throws; a map it cannot read comes back as damaged, newer or too
big. The shelf (`createShelf`) keeps one localStorage entry per map (`boing.map.<n>`) and one
device entry (`boing.device`: the open map, whether a match has been played); an unreadable
entry is left in storage and keeps its slot. `inMemoryShelf` is the fake. The page opens on
`openOnShelf` (the stored open map, else a copy of the page map) and saves every editor change;
the iwft harness injects an in-memory shelf through `ShelfContext`. The stress map and the page map go through the same loader. See
[ADR 0138](../../docs/adr/0138-boing-maps-on-the-device-behind-a-shelf-interface.md).

## The bench

`/bench` (`src/pages/bench`) plays the stress map (`src/stress/stressMatch.ts`) with the real
engine, the on-screen runner and the toy box renderer, and measures it. Five buttons, one tap
each: Low Power 1x, 2x and 4x for 60 s, a 5-minute soak at 1x in Low Power, and plugged in at
1x for 60 s. The page cannot see the power state, so the label is what you say it was. Every
finished run joins one results block; "Copy all runs" copies the block in one tap and "Clear"
starts a new one. `/bench?seconds=5` replaces every run's length, for a quick check. A match
that ends is restarted from the same seed, so a long run keeps the caps busy. The commit in
the block is the git head at dev start or build time (`BOING_COMMIT` overrides it).
`switchOnSoundForBench` in `src/pages/bench/benchSound.ts` is where ticket 41 turns sound on.

Paste a block into `src/pages/bench/BENCH_LOG.md` as a dated entry.

To open it on a phone or the Air, put the device on the same network as this machine:

- dev: `pnpm --filter boing exec vite --host --port 3016`, then open
  `http://<this machine's address>:3016/bench` (`ipconfig getifaddr en0` on a Mac);
- built: `pnpm build && pnpm --filter boing start` listens on every interface on port 8080
  (`PORT` changes it), then open `http://<this machine's address>:8080/bench`; the estate
  gate applies when its environment is set.
