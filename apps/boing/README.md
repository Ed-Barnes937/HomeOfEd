# boing

A toy where a child builds both sides of a marble battle on one arena and presses Play.
Stateless ([ADR 0008](../../docs/adr/0008-apps-without-a-database.md)): everything a child
makes stays on the device.

| Mode          | Command                        | Backend                        |
| ------------- | ------------------------------ | ------------------------------ |
| dev simulator | `pnpm dev --filter=boing`      | real router, no Store          |
| .iwft         | `pnpm --filter boing run test` | real router in-browser         |
| production    | `pnpm build && pnpm start`     | real router, shallow `/health` |

The stress tripwire is not part of `test`: `pnpm --filter boing run tripwire` times the stress map
in Chromium and WebKit, and CI runs it alone in its own step ([ADR 0133](../../docs/adr/0133-boing-stack-box2d-own-shots-webgl2-main-thread.md)).
It trips on the ratio of the stress step time to a calibration workload timed in the same page,
at twice the recorded ratio in `src/crossBrowser/tripwireFigure.json` ([ADR 0142](../../docs/adr/0142-boing-tripwire-normalised-against-a-calibration-workload.md)).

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
step) and flight time are in the mode's rules object. A cannon aims along its turn and swings
either side of it by match step, firing or not: it rests on its aim for 30% of the period,
sweeps evenly, and rests at each end for 10%
([ADR 0143](../../docs/adr/0143-boing-cannon-swing-rests-at-its-aim.md)). So a cannon pointed at
something hits it most, and sprays to both sides. The swing's size (20 degrees each way) and
period (4 seconds) are in the rules object too. A shot leaves at the barrel's angle at the step
it fires. The barrel's sine is a fixed series in `engine/directions.ts`, never `Math.sin`. Each
starter's cannon aims straight at the enemy core.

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

## The balance harness

`src/runner/balance` plays one map over a list of seeds and collects each ranking. A stall is a
match that reaches 10 minutes at 1x (36000 steps); the cap lives only in the harness. A tie is
never given to a side. Nothing in the app shows a fairness figure.

- By hand: `pnpm --filter boing run balance <starter name | map file> [seed count]` prints side A,
  side B, tie and stall, the shortest, middle and longest match, then the same with the builds
  swapped across the arena. The map file is a saved map (JSON); a relative path resolves
  against `apps/boing`, since the script runs there. The seed count must be a whole number
  above 0.
- In CI: `pnpm --filter boing run balance:check` plays every entry of `STARTERS` over 200 fixed
  seeds and fails if either side wins more than 60% or more than 5% stall. It takes about five
  minutes for the three starters, so it is its own CI step, not part of `test`. A new starter joins by
  being added to `STARTERS` in `src/maps/starters.ts`.
- On a failure look for a left/right bug in the engine first; swap the seed list only if there
  is none.

## On screen

`playOnScreen` in `src/runner/onScreen` plays the same engine in the browser: a fixed 60 Hz
step, at most 0.6 of a frame spent stepping (the match slows before frames drop), and
marbles drawn between steps, at 1x, 2x or 4x within the same budget. The game page opens in
the build: `showBuild` draws the open map in toy box and
nothing steps. Play starts a run from the map with a seed the runner picks (kept in memory
only); Pause holds it; Reset throws the run away and redraws the build from the map. When the
mode says the match is over, the page shows the winner's colour (or neither, for a tie) and
the runner returns to the build after 3 s. Run controls and the result mark are inline SVG
icons in `src/pages/icons.tsx`, drawn in `currentColor`. The iwft harness passes its own seeds
through `SeedContext`, counting up from `FIRST_SEED`, and the test hook reports the run's seed.

## The editor

The build is the editor's own list of parts in the map's shape (`src/pages/editor/build.ts`),
starting from the open map; a run is made from it and never writes back. The tray down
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
A ring in a corner, where the fan would step far out, packs its buttons close round the part instead.

With nothing armed, press and slide on a placed part to move it (`move(build, kinds, mode, part, to)`,
the one drag): it lifts out of the drawing and follows as a ghost, snapped and kept inside like a stamp,
and lands on lift. It may not cross to a half with none of its kind left, nor land on its own kind.
On touch the ghost rises above the fingertip as the slide grows, up to 72 px, and never above the
arena's top edge, so a slide reaches the top band. Undo and clear-all sit at the right of the run
controls (`src/pages/editor/EditTools.tsx`), locked during a run. Every editor action (stamp, ring
step, bin, move, clear-all) goes through `changeBuild`, which keeps the build before it; undo takes
them back one at a time and saves, and opening a map starts a fresh history. Clear-all asks with a
tick and a cross. Undo with nothing to take back, or clear-all on an empty build, shakes and thuds.
A move lands with the stamp sound, the tick with the bin sound, the other buttons click.

The chain (`src/pages/editor/ChainButton.tsx`) sits on the centre line at the arena's top and
flips the map's `mirrorLink`; the flip is an undoable step. While it is on, a stamp also places a
twin mirrored about the centre line (x to `120 - x`, turn to `(36 - turn) % 24`, each setting a kind
names in `mirroredSettings` negated, so a spinner's direction reverses), each holding the other's
id. A stamp on the centre line itself is placed alone. A stamp is refused for both when the twin's
side has none left or the twin would land on its own kind; it makes one stamp sound. Whether the
chain is on or off, existing twins stay linked: a ring step, a bin and a move apply to both (turns
mirrored, settings mirrored, the twin moved to the mirrored spot), and are refused for both if
either is refused. Twins swapping halves together use no extra dots.

Drawing goes through a theme's baked sprites and the WebGL2 renderer in `src/themes`, through a
view (the whole arena for now). Whole-frontend tests read the arena through the test hook on
the arena canvas (`src/runner/onScreen/testHook.ts`, read by `HomePagePom.snapshot()`), never
by comparing screenshots. See [ADR 0133](../../docs/adr/0133-boing-stack-box2d-own-shots-webgl2-main-thread.md).

## The theme contract

A theme is one `Theme` (`src/themes/theme.ts`), with no default for anything
([ADR 0140](../../docs/adr/0140-boing-four-code-drawn-themes-and-the-theme-contract.md)):

- `bake(renderer, sides)` draws the backdrop, every part kind as placed, its three damage stages
  (`damageStageOf`: whole, cracked, nearly gone) if it can be hurt, each setting that changes
  behaviour, the four marble values, the shot at eight sizes, and the ghost (plain or refused).
  The picker picture is the shared `PICKER_SCENE` drawn through it.
- `trayIcons(sides)` and `pictures(sides)` (the shelf's pictures).
- `colours` (a tone per side colour), `sounds` (the whole sound list), `effects` (an effect entry
  per moment, which may be `'nothing'`), `modeLayers` (one per mode; core destruction's is
  `'empty'`), `furniture` (the page furniture's colours, outline and corner), `motion` (smooth
  or stepped) and `weight` (how heavy it is to draw; the bench takes the heaviest).

The game page sets the chosen theme's `furniture` as `--furniture-*` custom properties on its
root (`pages/furniture.ts`); the tray, ring, shelf, run controls and paint panel read them, and
the one shared icon set (`pages/icons.tsx`) draws in `currentColor`, so it follows the ink. The
highlight yellow and the refusal red are shared, not per theme. The page takes its theme list
from `ThemesContext` (default `THEMES`); the paintbrush test adds a test theme through it.

The completeness check has two halves. `missingEntries(theme)` (Vitest, over `THEMES`) lists any
moment with no effect entry, any sound with no voice and any mode with no layer.
`missingDrawings(theme, sides, kinds, pictureOf)` (run in the browser by
`src/themeContract.iwft.tsx`, over `THEMES`) draws everything on `everythingDrawn(kinds)` and
lists any part kind with no tray icon, any state the theme cannot draw, draws as nothing, or
draws the same as another state of the same thing, and any part kind the shelf picture
(`pictures`) leaves out.

The tell-apart checks (`src/themeChecks.iwft.tsx`) draw every theme in all 20 offered pairs, plus
red and pink, at the Air's size and measure the pictures (`tellApart` in
`src/themes/tellApart.ts`, `measurePair` and `failuresOf` in `src/themes/themeChecks.ts`): the two
sides, the four marble values and parts against the backdrop must each clear the pass mark in
`src/themes/passMarks.ts`, red and pink must not, and orange and teal must clear it for
colour-blind eyes too. The sides check covers the parts listed in `SIDE_COLOURED_PARTS`, so one
drawn alike on both sides fails. Every run rewrites the report `theme-checks.md`; commit it when
it changes. Nothing enforces that the committed copy is current: no test or CI step compares it
with a fresh run. Method and calibration: ADR 0140.

## Side colours and the paintbrush

The eight side colours are names in wheel order (`COLOUR_NAMES` in `src/themes/sideColours.ts`);
each theme maps a name to its own tone (`theme.colours`). The neighbour rule (`canTake`) bars
the other side's colour and its two wheel neighbours, leaving 20 pairs (`allowedPairs`). The
choice of theme and colours is device state, never map data; `choiceOf` reads it back and falls
back to toy box and orange and teal for anything the rule or the theme list does not allow.

The paintbrush sits in the tray's top row (`TrayTool`) and works only while building. It opens a
wordless panel (`src/pages/PaintPanel.tsx`): a picture per theme, the shared tiny scene
(`PICKER_SCENE`) drawn live by the theme, and a row of eight colour dots per side with the
blocked ones greyed. A change rebakes the arena's stage in place (`stage.rebake`) and repaints
the tray icons; the page's one `choice` is the source every picture follows.

To judge the colours by eye, `node scripts/contactSheet.ts <out dir>` (in `apps/boing`) starts
its own Vite server on port 3942 (`CONTACT_SHEET_PORT` overrides), draws a small toy box scene
in all 20 pairs on the real GPU (Chromium, `--use-angle=metal`) at the arena's size on a
1440 x 900 page, adds a shot of the panel open, and writes `contact-sheet.png`. It is not part
of the test suite.

The hidden `/sheet` page (`src/pages/sheet/SheetPage.tsx`) draws everything `everythingDrawn`
lists, plus the cannon at seven pool sizes, the tray icons, the picker picture and the plain
starter's map picture, in every theme and each of the 20 pairs, side 0 beside side 1, at about the
Air's scale. `node scripts/sheetShots.ts <out dir>` (port 3943) shoots it whole and two pairs up
close. `node scripts/watchTest.ts <out dir>` (port 3944) plays a toy box match on the plain
starter with extra droppers and doublers under Playwright's clock and writes `watch-test.png`,
a frame or a short run of frames for each line of the spec's seven-line watch test. A pool of 5
or more is rare in play, so line 4 may need a few runs.

## Maps on the device

A map is `{ format, mode, mirrorLink, parts }` in `src/maps`; a part is `{ id, kind, x, y, turn,
size, setting?, twin? }`, all whole numbers; a size lies within the kind's `sizes`, or is 0 for a
kind without them. `loadMap` checks any map fully, runs upgrade steps up
to `CURRENT_FORMAT` and never throws; a map it cannot read comes back as damaged, newer or too
big. The shelf (`createShelf`) keeps one localStorage entry per map (`boing.map.<n>`) and one
device entry (`boing.device`: the open map, whether a match has been played, the theme and the
side colours; fields it does not know are kept on write); an unreadable
entry is left in storage and keeps its slot. `inMemoryShelf` is the fake. The page opens on
`openOnShelf` (the stored open map, else a copy of the plain starter) and saves every editor change;
the iwft harness injects an in-memory shelf through `ShelfContext`. The stress map and the starters go through the same loader. See
[ADR 0138](../../docs/adr/0138-boing-maps-on-the-device-behind-a-shelf-interface.md).

Starters live in `src/maps/starters.ts`: the starters are `plain.json`, `doublerLoop.json` and `fortress.json` in
`src/maps/starters/`, each in the saved shape, mirrored about the centre line with twins linked, loaded through `loadMap` (a
starter that stops loading fails `starters.test.ts`); the empty arena has no parts. The shelf
button under the tray opens the shelf over the arena (`src/pages/shelf`): the starters and the
empty arena in one row, the own maps (`OWN_MAP_ROOM`, six; an unreadable map keeps its slot)
and "new" below. Each picture is the map's still (`stillOf`) painted by the theme
(`theme.pictures(sides)`), so it follows the theme and side colours. A starter, the empty arena
or "new" adds an own map and opens it; an own map opens as it was left; neither asks. Each own
map but the open one has a bin that asks with a tick and a cross. A full shelf refuses: it
shakes and the bins wiggle (`shelf.add` returns null, nothing is dropped).
Arrow out on an own map saves it as one file in the saved shape (starters have none). Arrow in
takes several files, each checked by the map loader; refused files shake the shelf and play the none-left thud once per load, and as many
as fit are added. A file over `MAP_FILE_MAX_BYTES` (96 KiB, about 1.6 times the largest legal
map) is refused before its text is read.

## Sound

`src/sound` is boing's own sound layer; there is no sound library. `createSoundLayer` takes a
`SoundOutput` (the Web Audio one in the app, `FakeSoundOutput` in tests), a theme's `SoundSet`
(a voice for every name on the fixed list of ten match sounds and four editor sounds; the layer
throws on a theme missing one), a real-time clock and a source of chance. A match only listens:
`playOnScreen`'s `onMoments` hands each step's moments to `layer.hear`, and nothing returns.
`ceilings.ts` holds each kind's ceiling per second and shortest gap; extras are dropped, a kind
gets quieter as it fills, and core cracks, core breaks and the win always play. Overall level is
a third of full (`MASTER_LEVEL`); a side leans gently to its own speaker. Pause, a hidden tab and
mute silence at once; match sounds stop after the win. The editor presses `layer.press`: stamp,
the shared click on every other button, and "none left" on every refusal (a stamp with none left
and a full shelf; "bin" is ready for ticket 34). The speaker button is `pages/SpeakerButton.tsx`;
its on or off is `muted` in the device state. The four editor recordings are in `public/sound`
with their notice (`ATTRIBUTION.txt`, `LICENSE.txt`), copied in and served from boing's own
origin ([ADR 0139](../../docs/adr/0139-boing-recordings-copied-in-own-sound-layer.md)).

Toy box's ten match voices in `themes/toyBox/sounds.ts` are code-made first drafts in a wooden,
plastic and springy character: sine plinks, wood knocks (a tone, its 2.76x overtone and a short
burst of fixed noise through a band), a wobbling boing and a mallet run with a chord for the
win. The only variation between repeats is the layer's `rate`, which shifts pitch a few per
cent. `toyBoxSounds.iwft.tsx` renders each voice offline in the browser (`testing/VoiceProbe.tsx`)
and holds its length (the frequent kinds 250 ms at most, core cracks 400, core breaks 1000, the
win one to two seconds), its peak (under 0.8 before the master level), its softness (under a
tenth of its energy above 4 kHz) and that every two kinds differ in pitch or length. The final
choice is by ear on the sound board (ticket 47).

Neon's match voices (`themes/neon/sounds.ts`) are electric: square and saw tones through a
lowpass that can sweep, a mains buzz and short hiss bursts. Its four recordings are the shared
files with neon's own `treatment` (ADR 0139's pitch and muffle). `neonSounds.iwft.tsx` holds
its voices to the same marks as toy box's.

The sound board (`/sound-board`, `pages/soundBoard/`) plays every sound on the list through the
real layer, unmuted. A match sound plays from the left or right side (it builds a moment of that
kind and hands it to `layer.hear`, as a match does); an editor sound through `layer.press`.
**Burst** fires one kind once a step for a second, as busy as a wedged bumper, so its ceiling and
its fading are heard. It also runs the starter or the stress match at 1x, 2x or 4x with sound.

## The bench

`/bench` (`src/pages/bench`) plays the stress map (`src/stress/stressMatch.ts`) with the real
engine, the on-screen runner and the heaviest theme (`heaviestTheme(THEMES)`: the largest
declared `weight`; toy box while it is the only one), and measures it. Five buttons, one tap
each: Low Power 1x, 2x and 4x for 60 s, a 5-minute soak at 1x in Low Power, and plugged in at
1x for 60 s. The page cannot see the power state, so the label is what you say it was. Every
finished run joins one results block; "Copy all runs" copies the block in one tap and "Clear"
starts a new one. `/bench?seconds=5` replaces every run's length, for a quick check. A match
that ends is restarted from the same seed, so a long run keeps the caps busy. The commit in
the block is the git head at dev start or build time (`BOING_COMMIT` overrides it).
The bench runs with sound on: `switchOnSoundForBench` in `src/pages/bench/benchSound.ts` feeds the match's moments to the real sound layer, whatever the speaker button says.

Paste a block into `src/pages/bench/BENCH_LOG.md` as a dated entry.

To open it on a phone or the Air, put the device on the same network as this machine:

- dev: `pnpm --filter boing exec vite --host --port 3016`, then open
  `http://<this machine's address>:3016/bench` (`ipconfig getifaddr en0` on a Mac);
- built: `pnpm build && pnpm --filter boing start` listens on every interface on port 8080
  (`PORT` changes it), then open `http://<this machine's address>:8080/bench`; the estate
  gate applies when its environment is set.
