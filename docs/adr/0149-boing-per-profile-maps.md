# 0149 - boing: maps and device state belong to the signed-in child

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** applies [ADR 0094](0094-per-profile-local-saves.md) (per-profile local saves) to
  boing; [ADR 0093](0093-estate-gate.md) (the estate gate); `.scratch/boing-kid-feedback/`
  ticket 03

## Context

boing sits behind the estate gate but read `window.localStorage` directly, so every child on a
device shared one shelf: one child's saves, open map and theme were every child's. Nothing on the
page said who was signed in, led home, or offered a switch of child.

## Decision

- `browserShelf(player)` in `pages/shelfContext.ts` builds the shelf over
  `profileStorage(window.localStorage, player, { keys: ['boing.device'], prefixes: ['boing.map.'] })`,
  with the player read once per page from `readFamilySession()`. The shelf's own key walk sees only
  that child's maps, by their unscoped names, so `maps/` is unchanged and still imports no account
  code.
- Legacy unscoped maps and device state are copied into each child on first open, the package's
  standard adoption (ADR 0094 decision 2). Ed approved existing saves going to each child.
- `boing.device` is scoped too, a departure from ADR 0094's "device preferences stay unscoped": the
  entry holds the open map and "played a match" next to the theme, colours and mute, and the open
  map has to follow the child. Fleet already scopes its theme and mute the same way.
- The game page calls `reloadOnPlayerChange(player)`, so a tab never shows or saves one child's
  maps under another. The shelf is cached per player, so a remount within one page (and the memory
  fallback when storage is refused) keeps its maps.
- A home button (`hubUrlFor`) and the child's initial in a circle (`playerCircleFor`, a link to
  switch child inside the estate) sit left of the run controls, in the controls row's free column,
  styled from the theme's furniture tokens. The arena keeps its size. Signed out, the home button
  alone.

## Consequences

- Two children on one tablet each get up to six maps of their own.
- In portrait, while a match runs, the controls row was already wider than the page; the player
  bar widens it by its own width. Portrait building still fits.
- Any new stored key must join the profile list in `shelfContext.ts`.
