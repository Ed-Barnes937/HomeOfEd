# 0132 - fleet: Ed's art - the planet sheet, the paper tile, and the slate left drawn

- **Status:** Accepted
- **Date:** 2026-12-09
- **Related:** [ADR 0130](0130-fleet-solar-system-planet-sheet.md) (the sheet contract),
  [ADR 0131](0131-fleet-pencil-theme.md) (Pencil and its paper seam),
  [ADR 0128](0128-fleet-theme-registry-and-rules.md) (the contrast rules)

## Context

Three themes shipped on code-drawn stand-ins for art Ed owed: Solar system's 4x4 planet sheet,
Pencil's paper and Chalkboard's slate. Ed generated each with Gemini, then picked between the
code-drawn version and his own from side-by-side shots of the board, journey and result screen
on tablet and phone. Each piece had to pass the theme rules unchanged and contain no blue
(`#3a96ec` means "you").

## Decision

- **The planet sheet is Ed's.** His third try: 16 distinct planets, red spot only on one, no blue.
  Every disc passes the cutter (round, spill, square) at about 81% of its cell, so ADR 0130's
  contract holds unchanged. Shipped as the README's `cwebp -q 85 -resize 1024 1024` line:
  100 KB. Solar system's dim stays at 70%; 65% is the lowest the 3:1 floor allows.
- **The paper is Ed's, as a seamless tile.** A 512 px tile cut from the middle 1024 px of his
  2048 px texture (dropping a dark strip at its left edge), made seamless by blending each axis
  with a half-offset copy away from the centre, keeping the grain's variance. Its mean colour is
  then shifted to `PAPER`, so the declared colour the contrast tests check is still the
  texture's mean tone (ADR 0131). WebP at q95 with `-sharp_yuv`: 31 KB; q85 was 3 KB but
  smoothed the grain away.
- **Tile art loads behind one seam, `themes/tileArt.ts`.** It decodes the image once and hands
  back the drawn tile until it arrives, and for good if it fails (logging
  `fleet: the <name> art failed to load`). Pencil's `ready` awaits it, so the board's first
  frame and the journey's late-art redraw (ADR 0130) pick it up. This replaces ADR 0131's
  `paperTile()` seam.
- **The slate stays code-drawn.** Ed's slate was cut and wired the same way (32 KB at q90), but he
  preferred the drawn dust clouds; his tiled slate also showed faint repeating bands across a
  wide screen.

## Alternatives considered

- **Ship the textures as Ed's full images, unrepeated.** Rejected: a 2048 px image is several
  hundred KB and still has to repeat on a large screen.
- **Leave the texture's own mean colour.** Rejected: the declared colour would drift from what is
  drawn and the contrast tests would check the wrong tone.

## Consequences

- Chalkboard can take a slate image later by loading it through `tileArt` in `slate.ts`; its
  pattern cache would then need keying by source, since the tile changes when the image lands.
- A replacement paper or sheet is a one-file swap; the README has the encode lines.
