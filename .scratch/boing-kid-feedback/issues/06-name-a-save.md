# 06 - Name a save

Status: ready-for-agent
Type: task
Blocked by: 03

Ed (2026-12-20): "Can we also allow naming a save file?" Own maps are "Map 1" to "Map 6"
today, told apart only by their pictures.

## Wanted

- A child can give an own map a name from the shelf and change it later. The name shows
  with the map's tile under the "Saves" heading; a map with no name shows as it does today.
- The name travels with the map: it is part of the saved shape (an optional `name`), so it
  survives reload, is per player like the map itself, goes out in the exported map file and
  comes back on import. That is a new format number with an upgrade step
  (`apps/boing/src/maps/upgradeSteps.ts`, `loadMap.ts`); old maps and old files still load.
  The loader checks the name like everything else: a string, trimmed, at most 24
  characters, no control characters; anything else in a file is refused the way other bad
  fields are. Starters and the empty arena have no name, and a copy of a starter starts
  unnamed.
- The exported file is called after the name when there is one (made safe for a file name),
  else `boing-map-<n>.json` as now.
- The name is drawn as plain text only (React text, never HTML). The tile's accessible
  name uses it ("Map 2, Castle").
- Naming works with a touch keyboard on a phone and tablet: the field is reachable, the
  on-screen keyboard does not leave it hidden, Enter or tapping away keeps the name, and
  editor shortcuts or arena taps do not fire while typing. It must not crowd the save, bin
  and open targets from ticket 02.
- Undo history is for the build; renaming is not an undo step.
- Tests: loader and upgrade step in unit tests; one iwft that names a map through the real
  field, reloads and sees it, and exports a file carrying it.
- ADR `docs/adr/0150-boing-maps-carry-a-name.md` (short): the map now holds a name,
  reversing "a map holds no name" in CONTEXT.md; update CONTEXT.md's Map and Own map
  entries.
