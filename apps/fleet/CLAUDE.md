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
  board/            BoardCanvas - the full-window canvas playing the level it is given: game
                    loop, taps, pause (button, and auto-pause when the page hides mid-game;
                    the pause screen: resume, restart, back to the journey),
                    ResultScreen (icons only: next level or retry, and back to the journey);
                    layout.ts (map units to CSS px; the map turns a quarter in portrait),
                    drawBoard.ts (draw order through the theme; marks your planets at capacity as
                    full, with a pulse about every 1.2 s, still when motion is reduced), seed.ts (SeedContext),
                    testHook.ts (board and journey test hooks)
  journey/          JourneyCanvas - the levels as one path, then the sandbox (opened by the last level), drawn and
                    named by the theme, with a tough stop beside each finished level that has a tough
                    level (ADR 0146); journey.ts (stop and tough stop states), journeyLayout.ts (stops
                    across the screen, top to bottom in portrait; tough stops across the path, outside
                    its bend), journeyLevels.ts (the levels and their tough levels, and the one test
                    seam that swaps both), progress.ts (finished levels and tough levels per player)
  sandbox/          SandboxScreen (icons only: cut, readout form, foe strength, map size, the
                    toughest-foe streak and the challenge mark, play), challenge.ts (the streak
                    rule), sandboxSave.ts (`fleet:sandbox`: settings, streak, challenge met),
                    sandboxLevel.ts (settings plus a generated map; the test map seam)
  game/             pure game core in map units (game.ts), level data (levels.ts: one-move foes
                    with a habit each, ADR 0145, and `toughFoes`, the every-planet foes kept for
                    the tough levels), the foe's rule-based brain (foe.ts), the sandbox map
                    generator (mapGenerator.ts), the seeded random source (random.ts), pick controller
                    (toggle, or count-up on phones), pickMode (short side under 600 px), hit
                    testing; no DOM
  hints/            the hint hand (the outlined white glove, no words): hintGuide (select, pick, send
                    steps per pick mode), hintsSave (`fleet:hints`, finished steps per pick mode),
                    handPath (where the hand points, from game state; its motion, still when
                    motion is reduced), drawGlove; level 1 teaches both modes, later levels only
                    count-up, tough levels and the sandbox none
  themes/           the Theme interface (ADR 0114); registry.ts (every theme by id with its unlock
                    rule, the package or null while unbuilt; `builtThemes`, `defaultTheme`, ADR 0128);
                    unlock.ts (rules against a player's progress); Deep space (DS-B); Solar system
                    (SS-C: discs cut at load from art/planets-sheet.webp by planetSheet.ts, ADR 0130;
                    `ready` resolves once the art is in); chalkboard/ (CB-A, level 3: theme, slate.ts
                    with the slate seam, chalkFont.ts and the OFL font files; `ready` resolves once the
                    font is in); pencil/ (PC-B: seeded wobble, Ed's paper tile with the drawn paper as
                    fallback, the self-hosted Playpen Sans font, ADR 0131/0132); tileArt.ts (a
                    background tile from an image, a drawn tile standing in); wobble.ts (the seeded random shared by
                    both hand-drawn themes, plus chalkboard's wobbly lines); testTheme.ts (the test-only
                    theme pin); themeRules/themeContrast tests run over every built theme
  sound/            Sound layer: createSound (nothing plays before the first tap, mute), the
                    SoundDriver seam (Web Audio in prod, FakeSoundDriver in iwft), MuteButton, mute
                    storage (`fleet:mute`); themes bring their own sound recipes (tones)
  pages/            HomePage - the one route: reads the player, opens their progress, and shows
                    the journey or the level being played
  testing/          IwftApp harness (pins the seed), iwft fixture, HomePagePom, setTestLevels,
                    setFamilyCookie (the signed-in player), recordingCanvas (draw calls for theme rules)
  board.iwft.tsx    whole-frontend tests: canvas fills and follows the window
  cuts.iwft.tsx     eighths, each readout form, refused 0-ship send (shake, reduced-motion flash)
  journey.iwft.tsx  locks, lighting and replay, result actions, progress per player, refused storage,
                    a tough level opened, won and kept
  play.iwft.tsx     real taps on the canvas with a fake clock: pick, send, capture, win, loss, pause, restart
  sandbox.iwft.tsx  sandbox unlock, settings applied and remembered, streak (a restart is a quit), challenge met
  hints.iwft.tsx    hint order, kept across replay and reload, per pick mode, reduced motion, none on a tough level
  phone.iwft.tsx    touch taps and count-up on a phone, the mode across 600 px, portrait layout
  solarSystem.iwft.tsx  late planet art redraws the journey and the board
  themes.iwft.tsx   Chalkboard's own font, the board waiting for it, its level-3 lock in the picker
scripts/gpu-shots*.mjs  real-GPU screenshots (journey and board, readout forms, picks), against `pnpm dev --filter=fleet`;
                        an optional third argument chooses the theme id (pinned, so a locked theme shows too)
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
- Everything the player sees is drawn by the theme; board code never picks a colour or shape.
  The active theme comes from the registry and reaches the board, journey and menus as a prop.
  A theme has one colour per owner for ring, fleets, ship icons and journey stops.
  DOM screens (pause, result) are styled only from the theme's `--fleet-*` tokens.
- Levels start in one way: from the journey, by number, out of `journeyLevels()`. Tests swap the
  whole list, and any tough foes, with `setTestLevels` (`window.__fleetTestLevels`) before
  mounting, then tap a stop. A level has a tough level when it has a tough foe.
- Progress lives under `fleet:progress`, scoped to the signed-in player with `profileStorage`
  ([ADR 0094](../../docs/adr/0094-per-profile-local-saves.md)); the page reloads on a player
  change. Refused storage falls back to memory and never stops play.
- Tests read the board through the read-only hook on the canvas (`TEST_HOOK_KEY`): planets
  (owner, ships, drawn position and radius), fleets, cut, selection, pick, readout, outcome. The
  journey canvas has its own (`JOURNEY_HOOK_KEY`): each stop's level, state and position, and its
  tough stop's state and position.
