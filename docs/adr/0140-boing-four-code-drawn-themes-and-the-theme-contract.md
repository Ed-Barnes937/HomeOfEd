# 0140 - boing: four code-drawn themes with colour-alone sides, the theme contract and its checks

- **Status:** Accepted
- **Date:** 2026-12-16
- **Related:** [ADR 0133](0133-boing-stack-box2d-own-shots-webgl2-main-thread.md) (WebGL2 renderer),
  [ADR 0136](0136-boing-engine-and-mode-seam.md) (moments, snapshot, mode layer),
  [ADR 0139](0139-boing-recordings-copied-in-own-sound-layer.md) (the sound list),
  `.scratch/core-clash/issues/11-name-and-look.md`,
  `.scratch/core-clash/issues/20-theme-contract-and-checks.md`,
  `.scratch/core-clash/issues/42-side-colours-and-the-paintbrush.md`,
  `.scratch/core-clash/issues/43-theme-contract-checks-and-the-sheet.md`

## Context

boing ships four themes (toy box, neon, cardboard and paper, pixels), all open from the start,
and Ed makes no art for them. A child picks any theme with any allowed pair of side colours. A
side has no name and no mark, so its colour is the only thing that tells the sides apart. Toy
box was built first and grew piece by piece (drawings, ghost, tray icons, shelf pictures,
sounds, colours); a second theme needs one complete list of what it owes, and a check that
fails when anything is missing, before it is started.

## Decision

- **Four themes, all drawn in code.** Each paints its sprites into an atlas at bake time and
  draws through the WebGL2 renderer. A theme changes only how things look and sound, never a
  size or a behaviour.
- **Sides are colour alone.** Eight colour names in wheel order (orange, yellow, green, teal,
  blue, purple, pink, red). The neighbour rule bars the other side's colour and its two wheel
  neighbours, leaving 20 pairs. Each theme maps every name to its own tone (`theme.colours`),
  so "orange" is one choice that every theme draws its own way. The choice is device state,
  never map data.
- **One rebake.** The page holds one choice of theme and pair; a change calls `stage.rebake`
  once, and the arena, tray icons, limit dots, result, shelf pictures and theme picture all
  follow that one choice.
- **The theme contract is one interface, `Theme` in `apps/boing/src/themes/theme.ts`.** A
  theme supplies, with no default for anything:
  - `bake`: the backdrop; every part kind as placed, as a ghost (plain and refused), in three
    damage stages if it can be hurt (whole, cracked, nearly gone, from the shared
    `damageStageOf`), and in each setting that changes behaviour (stops shots must show); four
    marble looks, one per value; one shot design at eight sizes. The picker picture is the one
    shared `PICKER_SCENE`, drawn live through `bake` in the current colours.
  - `trayIcons` (one per part kind) and `pictures` (the shelf's pictures).
  - `colours`, `sounds` (every sound on the fixed list, match and editor; never blank).
  - `effects`: an effect entry for every moment the engine emits. An entry may say
    `'nothing'`; a missing one fails. Toy box answers `'flight'` for a doubled marble, `'crown'`
    for the win and `'nothing'` for the rest. A theme that draws a new effect adds its name to
    `EffectEntry`.
  - `modeLayers`: one per mode; core destruction's is `'empty'`.
  - `furniture`: the page furniture's style (page, face, ink, shelf colours, outline width,
    corner). Toy box's entry holds the values the page uses today; ticket 43c restyles the tray,
    ring, shelf and buttons from it. The page furniture reads `--furniture-*` custom properties
    that `furnitureStyle` sets from this entry; `outline` and `corner` are lengths with units,
    because the stylesheets scale them with `calc()`.
  - `motion`: smooth or stepped. Wiggle and shake are one shared motion; pixels steps.
  - `pixelGrid`: `null`, or the grid a hard-pixel theme draws on (`perStep` cells a step,
    `turns` steps a full turn). With a grid the renderer samples every sheet without smoothing
    and snaps each drawn sprite's corner to the grid and its angle to the turn steps, in the
    vertex shader. Only the drawing moves: the engine's positions, hit shapes and match are
    untouched. `createStage` hands the grid to the renderer before each bake. Toy box's is
    `null`; pixels' is 4 cells a step and 32 turns.
  - `weight`: how heavy the theme is to draw. The bench draws with the heaviest
    (`heaviestTheme`), so it measures the worst case.
- **Every theme side-colours the same six parts:** dropper, collector, doubler, cannon, block
  and core.
- **Shared, not per theme:** one set of button icons recoloured by the theme, the wiggle and
  shake motion, and the armed and selected highlights. The armed and selected yellow, the
  on-highlight ink its icons are drawn in, the refusal red and the shelf's tick green and cross
  red are the same in every theme. The win and tie overlay keeps its hard-coded inks: the
  crown's outline and shadow are part of the shared crown, and the tie grey matches no
  furniture value in toy box.
- **The completeness check** fails a merge when anything is missing, in any theme on `THEMES`:
  - The type system makes `effects` cover every `MomentKind`, `sounds` every sound name and
    `modeLayers` every mode, so a new moment, sound or mode does not compile until every theme
    answers it.
  - `missingEntries` (a unit test over `THEMES`) checks the same at run time.
  - `missingDrawings` (a whole-frontend test over `THEMES`) draws every item of
    `everythingDrawn(kinds)`, built from the part kinds themselves, and fails on a part kind
    with no tray icon, a state the theme cannot draw, a state drawn as nothing, or a state drawn
    the same as another state of the same thing (a damage stage like the last, a setting that
    does not show, two marble values or shot sizes alike).
- **The tell-apart checks** (built in ticket 43b) measure the baked pictures, not the colours a
  theme says it uses, because neon's glow and paper's texture make stated colours unreliable.
  They measure at the size things appear on the MacBook Air. For every theme and each of the
  20 pairs, three things must tell apart: the two sides, the four marble values, and parts
  from the backdrop.
  - The pass marks are calibrated, not invented: red against pink must fail and orange against
    teal must pass, with the marks between. They are kept in a file in the repo and changed
    only on purpose.
  - A failure blocks the merge, and the fix is to the theme. No pair is ever greyed out in one
    theme; the same 20 work everywhere.
  - A colour-blind run writes a report kept in the repo. It does not block, except that orange
    and teal, the first-open pair, must pass it in every theme.
  - **How it is measured** (43b, `src/themeChecks.iwft.tsx`, `src/themes/tellApart.ts`,
    `src/themes/themeChecks.ts`). The real stage draws each thing on the theme's backdrop at
    the Air's size: a 1440 x 900 page at device scale 2, where the arena is 1137.5 CSS px wide
    (9.48 CSS px a step; a test keeps that figure true). The picture is read back at CSS
    pixels. Two pictures are compared patch by patch, a patch being 2 x 2 CSS px, the smallest
    thing that reads at a glance, and the figure is the strongest CIEDE2000 difference
    between the same patch in each. Each check takes its weakest thing: the two sides compare
    every side-coloured part, each marble value and each shot size drawn for one side and for
    the other; the marble values compare each pair of the four values on each side; parts
    against the backdrop compare every part kind, on each side, with the empty arena.
  - **One pass mark for all three checks: 18**, in `src/themes/passMarks.ts`. Calibrated in
    toy box on 2026-12-16: red against pink measured 16.3 (must fail), orange against teal
    39.0 (must pass). The lowest offered figures were purple and red's sides at 28.2 and
    teal's marble 4 against marble 8 at 20.7, so the mark sits between 16.3 and 20.7. The
    test fails if red against pink ever clears the mark.
  - **Colour-blind run:** the sides measure after a Machado, Oliveira and Fernandes (2009)
    simulation at full severity (protan, deutan, tritan), applied in linear RGB. The report,
    with every theme's figures per pair and the fill contrast of each side's weakest part
    against the backdrop, is `apps/boing/theme-checks.md`, rewritten by every run.
  - It runs with the whole-frontend tests in the `verify` job of `.github/workflows/pr.yml`
    whenever boing is affected; a failure fails the job. No new dependency: the colour maths
    is in the app.
- **What a new part owes:** its drawing in every state, its tray icon, and the sound and effect
  entry for any new moment, in every theme, in the same change. **A new mode owes** its mode
  layer in every theme, its parts and moments on the same terms, and its end-of-match picture;
  a mode with more than two sides owes its own colour check.

## Consequences

- A second theme starts from a list the compiler and the tests enforce, not from reading toy
  box. Neon, cardboard and paper, and pixels are each done when the checks pass.
- Adding a part kind, a moment, a sound or a mode is a change to every theme at once; nothing
  lands behind a flag or a placeholder.
- The drawing half of the check needs a browser (it bakes and reads back pixels), so it runs
  with the whole-frontend tests, not the unit tests.
- "Drawn differently" is the completeness bar; whether the difference reads at a glance is the
  tell-apart checks' job, and whether a drawing is ugly is the sheet's (43c), which is for
  looking, not a gate.
- `furniture` and `motion` are declared before anything reads them; 43c and the pixels theme
  are their first readers.

## Addendum - 2026-12-16, theme plumbing (44p)

- **`furniture.lift`** is one step of lift. Every drop shadow and press offset on the page is a
  whole multiple of it: a raised button drops 7 lifts and 2 when pressed, moving down the 5
  between; a ring button 6, 2 and 4; a shelf round button 4; the arena's shadow 14; the win
  mark's drop 6 across and 8 down. Toy box's lift is `0.1vmin`, so every figure is the one it
  had. A flat theme sets `0`; a hard-edged one can set a pixel size. Colours of those shadows
  stay with the ink, as before.
- **`motion`** is read: wiggle and shake ease `ease-in-out` when smooth and
  `steps(2, jump-none)` when stepped, through one page variable. Pixels is stepped. The
  reduced-motion rules (no wiggle or shake, a still outline instead) are unchanged and ignore
  `motion`.
- **`furniture.iconPlate`** is the colour drawn behind each tray icon, inside its tile, for a
  theme whose icons are drawn for a dark ground. It also sits under the shared yellow
  highlight when a part is armed, so light icons stay readable there. The plate stays level
  while the icon on it wiggles or shakes. Toy box's is
  `transparent`. Neon's is its own night (`#07060f`) as a stand-in until 45b sets its
  furniture.
- **One shared light ink on the tick and cross** (`#fffaf0`, toy box's face), as the yellow
  highlight has one shared dark ink. The tick green and cross red stay shared; the icon on them
  no longer takes the theme's face, which would be dark on a dark-faced theme.
- **Theme pictures in the paint panel paint once and let go of WebGL**: each is drawn on a
  short-lived canvas, copied, and that context is released at once. Four pictures, each
  reopening of the panel making four contexts, had pushed the browser past its live-context
  limit and dropped the arena's own context, leaving it blank. The panel lays the four
  pictures two by two.

<<<<<<< HEAD
## Addendum - 2026-12-16, pixels' sounds, weight and furniture (46b)

- **Pixels' recordings** use ADR 0139's recording `treatment`, which gains two optional
  fields for it: `crushLevels`, a wave shaper that rounds each sample toward zero onto that
  many levels (so it never adds level), and `trim`, a gain after the muffle. Pixels gives
  every recording pitch 1, a 32-level crush, a 2.6 kHz muffle and a 0.9 trim. A treated
  recording is always quieter than the recording itself, and stays under the same
  high-pitch share as the match voices.
- **Pixels' match voices** are its own, made in code, and face the same checks as toy box's
  in their own suite (length per kind, peak between 0.05 and 0.8, high-pitch share, every
  two voices apart in pitch or length, a higher rate sounds higher).
- **The themes' weights are now measured**: neon 0.6, pixels 0.6 and cardboard 0.7, all from
  draw-only measurements against toy box. Pixels' draw measurement put its median at 3.49
  against toy box's 5.86 ms per frame on a dense scene. Cardboard was re-measured at 0.66 of
  toy box; the earlier 1.25 came from a different timing. The bench keeps toy box.
- **Pixels' furniture** is its own: its night ink (`#07071a`) on a light lavender face
  (`#eaeaff`), a dusk-blue page (`#24245a`) and shelf (`#4a4a9a`), square corners (`0`), and
  an outline and a lift rounded to whole pixels (`max(2px, round(0.5vmin, 1px))` and
  `max(1px, round(0.1vmin, 1px))`), so every drop shadow and press is a hard edge on a whole
  pixel with no blur. On a phone the 1px floor makes its shadows deeper than toy box's.
- **A theme's `iconPlate` may be any CSS background**, not only a colour. Pixels' plate is its
  arena table (`#181838`, the ground its tray icons are drawn for) as a hard-stop gradient
  that ends where the limit dots begin, `calc(106.25% - var(--part-size) * 0.085)` down the
  plate, so the dots sit right against it. The figure follows the tray's shared geometry
  (plate 80% of the tile, dots 5% up and 8.5% of a part tall); pixels' own suite checks the
  dots meet the plate's edge, so a change there shows up. No shared file changed.
- Pixels has no type of its own: the furniture contract carries no font, and the page shows
  icons, not words.
=======
## Addendum - 2026-12-16, neon's sounds (45b)

- **Neon's recordings** use ADR 0139's recording `treatment`, pitch and muffle only: stamp at
  pitch 1.25 and click at 1.4, unmuffled, so both are thinner and quicker; bin at 1.2 with a
  1.6 kHz muffle, a quick, radio-dull drop; none left at 0.85 with a 700 Hz muffle, low and
  dull. The muffle is a lowpass at Web Audio's default Q (1 dB), so it lifts about 1 dB at
  its cutoff and just under 2 dB at most, a little below it, before the layer's level and
  ceilings.
- **Neon's match voices** are its own, made in code: square and saw tones through a lowpass
  that can sweep, a mains buzz and short hiss bursts. They face the same checks as toy box's in
  their own suite (length per kind, peak between 0.05 and 0.8, high-pitch share, every two
  voices apart in pitch or length, a higher rate sounds higher), with the marks unchanged.

## Addendum - 2026-12-16, neon's furniture (45b)

- **`furniture.iconPlate` is any CSS background value**, not only a colour. Neon's is a
  gradient of its night that covers the top 88% of the plate, so it stops above the limit
  dots. No layout changed.
- **The watch-test script takes a theme** as an optional third argument, so the seven-line
  watch test can be run with the match drawn in any theme.
>>>>>>> boing-45b
