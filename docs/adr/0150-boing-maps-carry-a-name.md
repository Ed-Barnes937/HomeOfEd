# 0150 - boing: a map carries an optional name

- **Status:** Accepted
- **Date:** 2026-12-20
- **Related:** amends [ADR 0138](0138-boing-maps-on-the-device-behind-a-shelf-interface.md)
  (the saved shape: "no name"); [ADR 0149](0149-boing-per-profile-maps.md);
  `.scratch/boing-kid-feedback/` ticket 06

## Context

Own maps were "Map 1" to "Map 6", told apart only by their pictures. Ed asked for naming a save.
ADR 0138 and `CONTEXT.md` said a map holds no name, so a name kept beside the map would not
travel in its file.

## Decision

- **The shape.** A map may hold `name`: a string, trimmed, at most 24 characters (counted as
  characters, so an emoji is one), no control characters. A blank name loads as no name. Any other
  `name` makes the map damaged, like any other bad field. Starters and the empty arena have none,
  so a copy of a starter starts unnamed.
- **Format 2.** `CURRENT_FORMAT` is 2. The first real upgrade step, 1 -> 2, drops any `name` a
  format 1 map carried, since format 1 ignored it; a stray or bad name in an old file never makes
  it unreadable. The starters and the stress map are rewritten as format 2 (only the number
  changes), so their "loads unchanged" tests still hold. Match fingerprints are untouched: the
  engine reads only `parts`, and the page hands the runner `{ parts }` alone.
- **Map files** carry the name. The downloaded file is called after the name, with characters a
  file name cannot hold left out, else `boing-map-<n>.json`.
- **On the shelf.** Each own map's tile has a tag at its bottom edge: the name as plain React
  text, or a pencil when there is none. The tile's accessible name is "Map 2, Castle". There is
  no room under the tiles for a line of text at 844x390 with six maps, so the tag sits inside the
  tile, clear of the round save and bin buttons.
- **Typing.** Tapping the tag opens one name field across the top of the shelf, over the
  premade maps, with the map's picture beside it. The top of the shelf stays above a phone's
  on-screen keyboard, and the field's text is at least 16px so iOS does not zoom. Enter or tapping
  away keeps the name. The field is focused inside the tap (via `flushSync`) so touch keyboards
  open. Typing stops at 24 characters and drops control characters.
- **Undo** is for the build: renaming is not an undo step, and undo keeps the current name.

## Consequences

- A release before this one reads a named map as format 2, newer, and leaves it alone.
- The shelf's exact button lists gain a "Name map N" button per own map.
- Whether the field stays clear of the keyboard on a real phone and tablet is a by-eye check
  for Ed; the iwft cannot raise an on-screen keyboard.
