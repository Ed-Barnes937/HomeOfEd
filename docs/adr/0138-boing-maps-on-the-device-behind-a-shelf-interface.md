# 0138 - boing: maps on the device behind a shelf interface, with upgrade steps and map files

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [ADR 0008](0008-apps-without-a-database.md) (stateless app),
  [ADR 0134](0134-boing-determinism-promise.md),
  [ADR 0137](0137-boing-stops-shots-adds-the-shot-layer.md),
  `.scratch/core-clash/issues/19-map-format-and-saving.md`,
  `.scratch/core-clash/issues/36-maps-that-save-themselves.md`

## Context

boing has no database, so a child's build lives on the device. Safari deletes a site's saved
data after a week of use without a visit, a later release may change a limit or a setting, and a
map file is an untrusted document. The saved shape is a one-way door: maps already on devices
must keep loading.

## Decision

- **The shape.** A map is `{ format, mode, mirrorLink, parts }`. A part is
  `{ id, kind, x, y, turn, size, setting?, twin? }`; every number is a whole count of steps.
  `setting` holds only the names the part kind declares, as whole numbers or on and off. A twin
  is two parts each holding the other's `twin` id. Nothing else is kept: no side, tuning, theme,
  colour, name, seed or picture (the loader drops any such field).
- **One loader for everything.** `loadMap` (`src/maps/loadMap.ts`) checks a map fully and never
  throws. Maps from storage, the stress map, the page map and (ticket 38) map files all go
  through it. It returns the map and whether it was upgraded, or a reason it cannot be read.
- **Upgrade steps.** One format number per map. Steps keyed by the format they leave
  (`1 -> 2`, `2 -> 3`) run until current, then the shelf saves the map back. Today the format is
  1 and there are no steps; the mechanism is tested with a made-up older format.
- **What the loader checks.**
  - Damaged (unreadable, a wrong type, a fractional number, an unknown kind or another mode, a
    part outside the arena, a repeated id, a negative size): the map is refused.
  - Newer than this release: refused as newer.
  - Over the engine's part cap: refused as too big (the engine would throw on it).
  - A setting the kind does not declare, of the wrong sort, or outside what the kind allows (a
    kind lists the whole numbers a setting may take in `settingChoices`; the spinner's
    `direction` is 1 or -1): dropped, and the part falls back to the default.
  - A twin that points at nothing, at itself, or at a part that does not point back: the link
    is dropped and the part loads plain. Nothing is moved or deleted.
  - A map over a per-side limit or the mode's part limit loads whole and plays; the editor
    refuses more of that kind until it is under.
- **The shelf.** `Shelf` (`src/maps/shelf.ts`) holds many maps and the device state. Each map is
  one localStorage entry, `boing.map.<n>`; device state is one entry, `boing.device`
  (`{ open, playedAMatch }`; unknown or missing fields load as defaults so later tickets add
  theme, colours and mute). A map that cannot be read stays in storage, is reported as an
  unreadable slot, keeps its id so the slot stays used, and is never overwritten or deleted.
  Ids are the next number above every stored one, so a binned or unreadable slot's id is not
  reused until nothing above it remains. A storage that refuses a write (full, blocked) gives
  `false`, never a throw; with no storage at all boing runs on memory for the visit.
- **Fake.** `inMemoryShelf` is the real shelf over an in-memory storage that can be seeded with
  raw text and told to refuse writes, so tests meet the same loading and keeping rules.
- **Opening.** The open map is the one `device.open` names if readable, else the first
  readable slot, else a copy of the starter added to the shelf (the page map until the starters
  exist). Every editor change is saved as it is made.
- **Map files** are one map in this same shape, loaded through the same `loadMap`.

## Consequences

- A format change is a new `UpgradeStep` and a bump of `CURRENT_FORMAT`; the stress map and the
  page map have tests that fail if they stop loading.
- A rollback leaves newer maps untouched in storage, off the shelf.
- A saved map stores a setting that is on or off as JSON `true` or `false`, which the ticket's
  "all whole numbers" wording does not cover; recorded as a question for Ed.
- Two tabs open at once each save to the same entry and the later write wins. Not handled.
