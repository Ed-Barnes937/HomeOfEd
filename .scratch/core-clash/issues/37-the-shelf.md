# 37 - The shelf

**What to build:** Maps live on a shelf of pictures: the plain starter, an empty arena, and up to six maps of
the child's own. Tapping a starter makes a fresh copy. A "new" button leaves the current map
on the shelf and starts a fresh one. See [kid-proofing](12-kid-proofing.md).

**Blocked by:** 36 (Maps that save themselves)

**Status:** resolved

- [x] The shelf shows each map as a small picture drawn from the map itself in the current theme and colours; nothing has a name
- [x] The plain starter is authored: per side one dropper, a few pegs, a collector, a cannon, a core and some blocks, mirrored with twins linked
- [x] Tapping a starter or the empty arena creates a new own map; a starter can never be changed
- [x] Tapping an own map opens it; opening anything asks nothing and loses nothing
- [x] Each own map has a bin that asks with a tick and a cross; after the tick it cannot be undone; the open map cannot be binned from the shelf
- [x] With six own maps, a new map or a starter is refused: the shelf shakes and the bins wiggle; the oldest map is never dropped
- [x] Starters are built-in maps in the saved format and go through the same loading; CI fails if one stops loading
- [x] Tested as iwft against the fake shelf store
