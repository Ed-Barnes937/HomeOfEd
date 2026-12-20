# 02 - Shelf: headings and save-tile buttons that do not overlap

Status: ready-for-agent
Type: task

Files: `apps/boing/src/pages/shelf/Shelf.tsx`, `Shelf.module.scss`, `shelf.iwft.tsx`.

## Wanted

- The round "save to file" and "bin" buttons on an own-map tile stick out past the tile's
  corners by more than half the gap between tiles, so one tile's bin overlaps the next
  tile's save button. Reproduce with an iwft that fills two neighbouring own maps and
  compares the buttons' bounding boxes (check a phone-sized and a laptop-sized viewport),
  then fix so no two shelf buttons overlap at any size the page supports and each keeps a
  comfortable touch target. The yes/no pair shown after tapping bin must not overlap
  either.
- Two visible headings: "Premade maps" over the starters row and "Saves" over the own-maps
  row, as real headings (`h2`) that label their rows for assistive tech. Styled from the
  furniture tokens so every theme carries them; check all four themes by eye with
  screenshots (the shelf must still fit inside the arena box without scrolling, at phone
  size too).
- CONTEXT.md's shelf section notes the two headings.
