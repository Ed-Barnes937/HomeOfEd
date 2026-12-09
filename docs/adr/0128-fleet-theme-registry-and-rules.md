# 0128 - fleet: the theme registry and the theme rules

- **Status:** Accepted
- **Date:** 2026-12-08

## Context

[ADR 0114](0114-fleet-themes-dress-the-whole-game.md) makes a theme a full package. Fleet's
foundation epic builds four themes and must already know the themes epic's three (Neon,
Islands, Crayon) and their unlock rules, without ever showing an unbuilt one. Every theme
must keep the same readable board, checked automatically, and three more themes (Solar
system, Pencil, Chalkboard) must plug in without touching board code.

## Decision

- **One registry** (`apps/fleet/src/themes/registry.ts`) lists every theme by id with its
  unlock rule (start, level n won, challenge met) and its package, or `null` while unbuilt.
  The unlock rule lives on the entry, not the package, because unbuilt themes need one too.
  Player-facing lists read `builtThemes`, which holds only entries with a package, so an
  unbuilt theme has nothing to draw and cannot be shown.
- **Unlocks derive from progress** (finished levels, challenge met); `isUnlocked` is pure.
- **One owner colour per theme.** `Theme.colours` is the colour of each owner's ring, fleets,
  ship icons and journey stops; there is no separate ring colour. Deep space's "you" is
  `#3a96ec`, the ring blue ticket 20 tuned for the 3:1 bar. Planet fills stay separate,
  since a fill sits under the picks and the slice lines.
- **The theme rules test runs over `builtThemes`.** Palette rules read declared colours
  (`planetColours`, `colours`); a textured theme declares the mean tone of its texture.
  Drawing rules read the draw calls a theme makes on a recording canvas
  (`src/testing/recordingCanvas.ts`): picks add paint only inside the planet (filled in
  place, never lifted out), the ship icon draws where and as big as asked, and a refused
  readout shakes, or with reduced motion keeps every shape still and changes colour.

## Considered options

- **Unlock rule on the theme package.** Rejected: an unbuilt theme has no package.
- **A `built: boolean` flag.** Rejected: a list could forget to filter it; a `null` package
  cannot be drawn by mistake.
- **A separate ring colour beside the owner colour.** Rejected after ticket 20's review: two
  blues for "you" with nothing to gain, since the ring blue passes the bar against the board.
- **Declared flags for reduced motion and picks in place.** Rejected: a flag can say yes while
  the drawing does otherwise; recorded draw calls check what is drawn.

## Consequences

- A new theme adds its package and fills in its registry entry; the rules test covers it with
  no new test code. Pencil and Chalkboard can reuse the recording canvas to show their lines
  do not change between frames.
- The rules bind what a theme draws on the canvas, not how: sprites, hatching and clipping all
  pass so long as picks stay inside the planet.

## Addendum: Chalkboard (ticket 16)

- **Stable lines are a rule for every built theme.** The rules test records a whole frame twice
  and expects the same draw calls, and it draws a fleet at two places and expects the same shape.
  Hand-drawn wobble comes from `src/themes/wobble.ts` (`seedOf`, `seededRandom`,
  `wobblyCircle`, `wobblyLine`, `scribble`, `hatch`). A planet seeds from its drawn position and
  size, and a ship from fixed numbers in its own frame, so a flying fleet never re-scribbles.
- **A texture declares the tone it draws, measured.** Chalkboard's fills are the mean pixel
  colour of the planet's texture, read off a real-GPU render: you `#86938d`, foe `#6d7c6b`. The
  scribble and hatch widths were thinned until the white rings clear 3:1 against those tones.
- **Chalkboard's pick is violet chalk at about board tone (`#46338b`).** With white chalk rings
  and a visibly scribbled "you" planet, the 3:1 bar between ring, fill and pick leaves only a dark
  pick. A bright chalk pick (yellow) needs the ring darker than the fill and the fill near the
  board, which drops "you scribbled solid". The pick is drawn as chalk, not a flat fill: a dark
  violet under-fill with grain and a dense violet scribble, clipped to the picked slices. Like the
  fills, `#46338b` is the measured mean colour of a picked slice (L 0.055; the slate measures
  0.054), so a pick is no darker than the board. Ratios: ring/fill 3.20, ring/pick 9.97,
  pick/fill 3.12, foe ring/fill 3.42, rings/board 7.97 and 10.31.
- **Owners in a one-chalk theme differ by texture, and a little by tone.** You are white
  `#ffffff`, the foe warm chalk `#e8e2d0` and the neutrals grey chalk `#b4bfb7`. Outline style
  and fill texture (scribble, cross-hatch, empty) carry the difference, as Ed's CB-A pick has it.
- **`--fleet-on-you` and `--fleet-on-foe` tokens** colour a mark drawn on a you- or
  foe-coloured disc (the won badge, next, retry, sandbox play). They fall back to
  `--fleet-ink`, so Deep space is unchanged. A theme whose owner colour is as light as its ink
  sets them.
- **The slate seam.** `slateTile()` in `src/themes/chalkboard/slate.ts` returns the image
  `drawSlate` repeats under the board and journey. Today it is a code-drawn dust tile. Ed's
  `look/slate.png` replaces it there: import the PNG, decode it, and return it. The journey
  draws once, so the art must be decoded before that first draw (see ticket 14's late-art note).
- **Fonts are files in the build.** Chalkboard's font is Cabin Sketch Bold (SIL OFL 1.1),
  unmodified, at `src/themes/chalkboard/fonts/` with its `OFL.txt`. The theme registers it as a
  `FontFace` through its `ready` promise (the optional `Theme.ready` ticket 14 also uses), which
  the home page touches as soon as the theme is in use, so other themes never download it. The
  board holds its first frame until `ready` settles (at most 3 s, for any theme), so counts never
  draw in a stand-in font. Iwfts check the font loads from the app's own origin and, on a slowed
  font download, that no board text is drawn before it loads.
- **A test-only theme pin.** `window.__fleetTestTheme` (`src/themes/testTheme.ts`) picks the
  shown theme for iwft and `scripts/gpu-shots*.mjs <base> <out> [themeId]`. The picker (ticket
  21) replaces how a player chooses; the pin stays for tests.
