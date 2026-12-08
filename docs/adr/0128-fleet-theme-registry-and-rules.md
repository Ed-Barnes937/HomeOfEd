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
