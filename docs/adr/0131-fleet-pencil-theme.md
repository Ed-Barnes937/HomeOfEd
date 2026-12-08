# 0131 - fleet: the Pencil theme

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

Pencil is Ed's PC-B pick from the look spike: coloured pencils on paper, you blue, foe red,
neutrals graphite, picks a yellow pencil hatch. Since then picks fill in place and every theme
must pass the 3:1 contrast bar between your ring, your planet and the picks
([ADR 0128](0128-fleet-theme-registry-and-rules.md)). Hand-drawn lines must never re-scribble
between frames, the font must ship with the app, and Ed's AI paper texture (`look/paper.png`)
has not landed yet.

## Decision

- **Your planets are a deep indigo pencil, not PC-B's mid blue hatch.** One "you" blue must
  sit 3:1 apart from the paper, your planet and the yellow picks. Paper and yellow are both
  light, so the ring must be a mid blue (`#3a7be0`) and your planet dark (`#16245e`). A mid
  blue planet cannot pass against a mid blue ring. Ratios: ring/planet 3.51, ring/pick 3.40,
  ring/paper 3.63, pick/planet 11.9, foe ring/planet 3.23, foe ring/paper 4.37.
- **Declared colours are the mean tone of each texture.** Your planet is a solid indigo wash
  under two indigo hatches. The pick (`#fde997`) is a pale yellow wash under a golden hatch.
  Foe and neutral planets are paper, or a pale wash, under a sparse red or graphite hatch.
- **Wobble is seeded by the shape.** Every planet, ring, slice line and stop takes its seed
  from where it is and how big it is (`seedOf(x, y, radius)`), so a frame redrawn with nothing
  changed draws the same lines. A growing ship count does not re-scribble its planet. Fleets
  and the readout use fixed seeds and move as a whole. There is no `Math.random` in the theme.
- **The font is Patrick Hand (SIL OFL 1.1).** It is subset to Latin as one 29 KB woff2,
  committed beside its licence in `src/themes/pencil/fonts/`, and imported, so Vite bundles it
  with a hashed name. It is registered as a `FontFace` and loaded on the theme's first draw,
  so it is fetched only when Pencil is shown. Canvas text and the DOM token use it, falling
  back only to the generic `sans-serif`.
- **The paper is drawn in code behind one seam.** `paperTile()` in `src/themes/pencil/paper.ts`
  returns a 512 px tileable noise tile that `drawPaper` repeats. When `look/paper.png` lands,
  it goes into `src/themes/pencil/` and `paperTile()` returns the decoded image instead.
- **The sounds are sine and triangle chirps** within the existing `Tone` recipe: a scratchy
  rising pair on launch, a soft tap on arrival, a three-stroke scribble and a lift on capture.
  A real pencil scratch would need a noise wave in the sound layer, which no other theme uses
  yet.

## Considered options

- **PC-B's mid blue hatch with yellow picks.** Rejected: it cannot meet the 3:1 bar, because
  both are mid to light tones.
- **A pale blue planet with dark picks.** Rejected: the picks lose PC-B's yellow, and your
  planet reads almost as paper.
- **The system handwriting fonts the spike used (Noteworthy).** Rejected: they exist only on
  Apple devices, and the spec requires a self-hosted font.

## Consequences

- Swapping in Ed's paper changes only `paperTile()`. If the image decodes after the journey's
  first draw, the journey needs the late-art redraw that ticket 14 adds for sprite sheets.
- Chalkboard (16) can reuse this approach: seeded wobble, a font in its theme folder, and
  declared mean tones.
