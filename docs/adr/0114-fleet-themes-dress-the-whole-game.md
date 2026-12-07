# 0114 - fleet: a theme dresses the whole game

- **Status:** Accepted
- **Date:** 2026-12-05

## Context

Fleet is a real-time conquest game where every planet is a pie and you send
fractions of its ships. Ed wants the look fully switchable by a theme picker,
with some themes earned through play, and not only space looks: islands and
boats, clouds and planes.

## Decision

A theme is a fixed package that dresses the whole game: the board (planets,
slices, fleets, background), the journey screen, the menus, the ship icon and
three sounds. The rules are the same in every theme, and nothing in the rules
or the shared screens names a thing the player sees. The readout shows ships
as the theme's ship icon, not a word, and the journey is drawn and named by
the theme.

Every theme must keep, and is checked automatically for: owner outlines
(solid for you, dashed for the foe, none for neutrals), slices readable at
eighths, a legible readout and reduced motion. Planets stay round in every
theme because the slices only read on a circle.

## Considered options

- **Style-only themes** (colours, line style, fonts over fixed space art).
  Simpler, but rules out the islands and clouds worlds.
- **Mix a world with a style** (space, sea or sky × painted, pencil, chalk
  and so on). Rejected: the art multiplies with every pairing and some pairs
  look bad.

## Consequences

- Adding a theme means building a full package, but never touching the rules.
- The app's name and any player-facing words must not be tied to space.
