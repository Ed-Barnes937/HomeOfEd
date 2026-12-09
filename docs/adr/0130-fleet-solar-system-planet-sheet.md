# 0130 - fleet: Solar system's planet sheet, late art and the outline rule

- **Status:** Accepted; Ed's sheet shipped 2026-12-09 (ADR 0132)
- **Date:** 2026-12-08
- **Related:** [ADR 0114](0114-fleet-themes-dress-the-whole-game.md),
  [ADR 0128](0128-fleet-theme-registry-and-rules.md),
  [ADR 0112](0112-armoury-ingredient-pictures.md) (armoury's sheet cutter, the prior art)

## Context

Ed picked SS-C for Solar system: planet discs cut from a painted 4x4 sheet he makes with
Gemini's image model, the owner shown as a tint inside the rim plus the outline, counts on a
dark badge. His sheet has not landed, so the theme ships on a placeholder, and his art must
drop in as one file. Art that loads after the first draw must still reach the screen, and
the theme rules (ADR 0128) must hold for a theme whose planets are pictures with rings.

## Decision

### The sheet (the cutter's contract)

- One square image, `apps/fleet/src/themes/art/planets-sheet.webp`, 1024 x 1024, WebP at
  quality 85 (about 55 KB for the placeholder; Ed's 2048+ px PNG would be several MB).
  Swap in Ed's sheet (gitignored, at `.scratch/konquest/look/planets-sheet.png`), from the repo root:
  `cwebp -q 85 -resize 1024 1024 .scratch/konquest/look/planets-sheet.png -o apps/fleet/src/themes/art/planets-sheet.webp`;
  then run `apps/fleet/src/solarSystem.iwft.tsx` and re-shoot `.scratch/konquest/look/14`.
- 4 x 4 equal cells read like a book, one round, face-on, evenly lit disc centred in each
  (about 78-80 percent of the cell), on flat black. No blue or teal: blue means "you".
- `planetSheet.ts` cuts it **at load**, in the browser: a pixel is lit when a channel is
  above 40; each cell's disc is the centroid and area of its lit pixels, refitted within 1.3
  radii to drop stray marks (a watermark). It refuses the sheet when it is not square
  within 2 percent, or a disc is missing (under 20 percent of the cell), touches its cell's
  edge, or is not round (under 92 percent of the fitted circle lit, or over 6 percent spill).
  The radius is trimmed 3 percent to lose the soft edge. A refused sheet logs an error and
  the planets draw as flat discs; play never stops.
- Cutting at load, not at build, keeps the swap to one file and needs no image decoder in
  Node. It costs one `getImageData` of the sheet, once.
- Planets take cells by id through a fixed order (`CELL_ORDER`) that mixes rocky, banded and
  ringed looks among the first ids; journey stops use the same order by index. Two cells
  (Saturn and the sand giant) get a ring drawn in code behind the disc.

### Late art

`Theme` gains an optional `ready` promise. Solar system's starts the sheet loading on first
use and resolves once the art is in (or refused). The journey redraws when it resolves; the
board redraws every frame already. `solarSystem.iwft.tsx` holds the sheet's request, then
releases it and checks both canvases change.
Since ticket 16 the board also holds its first frame on `ready`, for at most 3 s (ADR 0128,
Chalkboard addendum), so a late sheet shows as an empty board for that moment, then the art.

### Contrast on a painted disc

The contrast test reads declared colours. A painted disc has no single fill, so Solar system
declares each owner's fill from the **brightest surface the sheet may have** (`#d8c8a8`,
cream) under its rim tint, then dimmed as the selected planet draws it (70 percent toward
`#060810`). The selected planet dims its whole disc and fills picks white in place, so the
bar holds for any mid-toned sheet: a darker sheet only widens the gaps. Unselected planets
are undimmed. The "you" blue is Deep space's `#3a96ec`, one colour for ring, fleets, ship
icons and journey stops.

### The outline rule counts strokes, on every planet look

`themeRules.test.ts` now draws each owner's planet with ids 0-15, and an outline is a stroke
outside the disc. A filled ring behind a neutral planet is not an outline; a stroke there
still fails. Before this the rule drew one planet look and counted any paint outside.

## Consequences

- Ed's sheet is a one-file swap at the path above; if it is refused, the console names the
  planet and the reason.
- Selected Solar system planets read darker than in the SS-C spike (dim 0.7, not 0.3), the
  price of the 3:1 bar holding for any sheet.
