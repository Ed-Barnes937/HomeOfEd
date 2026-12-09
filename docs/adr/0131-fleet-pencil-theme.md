# 0131 - fleet: the Pencil theme

- **Status:** Accepted; the paper seam is replaced by `themes/tileArt.ts` (ADR 0132)
- **Date:** 2026-12-08

## Context

Pencil is Ed's PC-B pick from the look spike: coloured pencils on paper, you blue, foe red,
neutrals graphite, picks a yellow pencil hatch. Since then picks fill in place and every theme
must pass the 3:1 contrast bar between your ring, your planet and the picks
([ADR 0128](0128-fleet-theme-registry-and-rules.md)). Hand-drawn lines must never re-scribble
between frames, the font must ship with the app, and Ed's AI paper texture (`look/paper.png`)
has not landed yet.

## Decision

- **Your planets are PC-B's mid-blue pencil hatch, and the one "you" blue is a dark pencil
  blue.** One "you" blue (ring, fleets, ship icons, done journey stops, `--fleet-you`) must
  sit 3:1 apart from the paper, your planet and the yellow picks. Following Ed's PC-B pick,
  where the ring is the darker blue, the ring is dark (`#142260`) and your planet mid blue
  (`#5a7dc8`). Ratios from the rules test's formula: ring/planet 3.64, ring/pick 12.10,
  ring/paper 12.93, pick/planet 3.32, slice halo (paper)/planet 3.55, foe ring/planet 3.23,
  foe ring/paper 4.37.
- **Menu buttons filled with your colour mark their icon in `--fleet-on-you`.** Ink on the dark
  blue would vanish, so Pencil sets `--fleet-on-you` to paper (12.93). The result screen and
  the sandbox play button read it, falling back to `--fleet-ink`, so Deep space is unchanged.
  A rules test holds every theme to 3:1 here.
- **Declared colours are the mean tone of each texture.** Your planet is a light blue wash
  under two blue hatches; its declared tone was measured from a real-GPU shot. The pick
  (`#fde997`) is a pale yellow wash under a golden hatch. Foe and neutral planets are paper,
  or a pale wash, under a sparse red or graphite hatch.
- **Wobble is seeded by the shape.** Every planet, ring, slice line and stop takes its seed
  from where it is and how big it is (`seedOf(x, y, radius)`), so a frame redrawn with nothing
  changed draws the same lines. A growing ship count does not re-scribble its planet. Fleets
  and the readout use fixed seeds and move as a whole. There is no `Math.random` in the theme.
- **The font is Playpen Sans SemiBold (SIL OFL 1.1).** A handwriting face made for young
  readers, with a plain 7 and a closed 4 (Patrick Hand and Mali both cross the 7, which read as
  "ŧ" at count size). It is instanced at weight 600, subset to Latin as one 14 KB woff2,
  committed beside its licence in `src/themes/pencil/fonts/`, and imported, so Vite bundles it
  with a hashed name. It is registered as a `FontFace` and loaded on the theme's first draw,
  so it is fetched only when Pencil is shown. Canvas text and the DOM token use it, falling
  back only to the generic `sans-serif`. Counts are ink with a paper halo on every owner, at
  0.66 of the planet radius (Deep space uses 0.55 with a heavier face).
- **The paper is drawn in code behind one seam.** `paperTile()` in `src/themes/pencil/paper.ts`
  returns a 512 px tileable noise tile that `drawPaper` repeats. When `look/paper.png` lands,
  it goes into `src/themes/pencil/` and `paperTile()` returns the decoded image instead.
- **The sounds are pencil scratches.** `Tone` gains a `noise` wave: white noise through a
  band-pass filter whose centre sweeps from `from` to `to`. Launch is two quick rising
  strokes, arrival a short scratch over a soft tap, capture three back-and-forth strokes and a
  small lift. Most of each sound's gain is noise, all within the existing budget.

## Considered options

- **A mid-blue ring with a dark indigo planet** (the first build: ring `#3a7be0`, planet
  `#16245e`). Ratios: ring/planet 3.51, ring/pick 3.40, ring/paper 3.63, pick/planet 11.93. It
  passes, but your planets read as solid navy ink rather than PC-B's blue hatch.
- **A mid-blue planet with a dark ring** (chosen: ring `#142260`, planet `#5a7dc8`). Ratios
  above. It follows Ed's PC-B pick: blue pencil-hatched planets with yellow picks, the ring the
  darker blue. The cost is that fleets, ship icons, done stops and the menu buttons are dark
  navy rather than mid blue.
- **A pale blue planet with dark picks.** Rejected: the picks lose PC-B's yellow, and your
  planet reads almost as paper.
- **The system handwriting fonts the spike used (Noteworthy).** Rejected: they exist only on
  Apple devices, and the spec requires a self-hosted font.
- **Patrick Hand, then Mali.** Rejected: both draw a crossed 7.

## Consequences

- Swapping in Ed's paper changes only `paperTile()`. If the image decodes after the journey's
  first draw, the journey needs the late-art redraw that ticket 14 adds for sprite sheets.
- Chalkboard (16) can reuse this approach: seeded wobble, a font in its theme folder, and
  declared mean tones.
