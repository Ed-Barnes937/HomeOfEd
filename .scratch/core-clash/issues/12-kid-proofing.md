# Kid-proofing: starters, first build and maps that cannot work

Type: grilling
Status: resolved
Blocked by: 10

## Question

What does a six-year-old need on top of the chosen editor to get from an empty arena to a match that works? Decide the starter maps (how many, how they are picked without reading), whether there is a guided first build and what it looks like, and how the game shows without text that a map cannot work (a side with no collector or no cannon, a core no shot can reach, a part limit used up). Start by watching the kids use the editor prototype on the Air, since the editor ticket left three things untested: dragging a part on the trackpad, reading a mirrored twin as the same part, and finding the setting in the ring.

## Notes carried in

From the sound session, 2026-12-13: the first release has sound, including a
soft "none left" thud. Sound may back up a signal that a map cannot work but
is never the only signal (the game must read muted), and a new distinct sound
means reopening the sound list. See the sound ticket's answer.

## Answer

Grilled with Ed over three rounds, 2026-12-15. The kids have not used the
editor prototype yet; Ed chose to decide now and let a watching session
correct it (see "Not tested").

**In one paragraph.** boing opens on a starter map that already works, so the
first press is Play and building begins as changing something that runs.
There is no tutorial. Maps live on a picture shelf: three starters, an empty
arena, and up to six of the child's own, which save themselves. A map that
cannot do anything still plays, except a side with no core. Every signal is a
wiggle or a shake, never words.

**First open**

- The plain starter is loaded and ready: per side one dropper, a few pegs, a
  collector, a cannon, a core and some blocks. Tuned so the match ends inside
  about a minute, so the first thing a child sees is a whole match.

**Starters**

- Three starters plus an empty arena, shown as small pictures of the maps
  themselves, no names. Each starter shows off one idea: a plain one, a
  doubler loop, a fortress of blocks.
- Tapping a starter makes a fresh copy as a new map of the child's own. A
  starter can never be changed or broken.
- Starters come mirrored, with twins linked.

**The shelf (the child's own maps)**

- The open build saves itself all the time, and boing reopens on it.
- Starters and the child's own maps sit on one shelf of pictures. Tapping one
  of their own maps opens it. A "new" button leaves the current map on the
  shelf and starts a fresh one.
- Six maps of their own, no names, a bin on each.
- Opening a starter or another map loses nothing, so it asks nothing.
- Shelf full: a new map or a starter is refused the way a used-up part is.
  The shelf shakes, the bins wiggle, the "none left" thud plays. The oldest
  map is never dropped silently.
- Binning a map asks first with a tick and a cross, as clear-all does. After
  the tick it cannot be undone. The map that is open cannot be binned from
  the shelf.

**No guided first build**

- No tutorial and no steps. Starters do the teaching.
- One wordless hint: on an empty arena the tray part needed next wiggles
  (core, then dropper, collector, cannon). The empty-arena hint stops for
  good once a match has been played.

**Maps that cannot work**

- Play is never blocked, with one exception: a side with no core, since the
  match would be over before it starts. Play stays on screen, greyed;
  pressing it shakes it, and the core in the tray wiggles along with the half
  that has none. No words, no pop-up. The thud backs it up.
- A side missing a link in the chain (no dropper, no collector, no cannon):
  before Play, that part's tray icon wiggles gently for the side missing it.
  It never stops Play, and nothing extra shows during the run: marbles
  falling out and cannons filling up tell the story.
- A core no shot can reach: no signal. It stays a discovery, as the rules
  ticket said.
- A used-up part limit: nothing new. Hollow dots, a tray shake and the thud
  are enough.

**Editor readings confirmed** (left open by
[The editor for six-year-olds](10-editor-for-six-year-olds.md))

- Editing happens only in the build state. During a run, playing or paused,
  the tray and the parts are locked; Reset is the way back.
- A finished match shows who won and returns to the build by itself.
- Turning the mirror link off leaves existing twins linked; it only affects
  parts placed afterwards.

**Sound**

- No new sound. Every refusal reuses the "none left" thud, and each has a
  visible signal, so the game reads muted. The sound list is not reopened.

**Not tested**

- No child has used the editor. The three open things from the editor ticket
  stand: dragging a part on the trackpad, reading a twin as the same part,
  finding the setting in the ring. What a watching session could overturn:
  - Cannot drag on the trackpad: moving needs a tap-then-tap way too (tap
    the part, tap where it goes). An editor change, not a kid-proofing one.
  - Do not read a twin as the same part: starters may need to show the link
    more plainly, or ship unlinked.
  - Cannot find the setting: parts stay at their defaults (the rules
    ticket's fallback); nothing here changes.
- The watching session is its own ticket:
  [Watch the kids use the editor prototype](21-watch-the-kids-use-the-editor.md).
- Six maps, three starters and the one-minute first match are starting
  values.

**Carried to later tickets**

- **Map format and saving:** up to six own maps plus the open one, saved
  continuously on the device; each needs a small picture for the shelf (drawn
  from the map, in the current theme and colours, so not stored as an image);
  starters are built-in maps in the same format and are copied on open; "which
  map was open" and "has a match ever been played" are device state beside
  the maps.
- **Theme contract and checks:** the shelf pictures are drawn by the theme;
  wiggle, shake and greyed Play are states every theme must draw.
- **The spec:** the three starters are content to author and tune in the
  build, the plain one first.

**Terms** (for the app's `CONTEXT.md` once the app exists): **starter** (a
built-in map, copied when opened), **shelf** (the pictures of starters and
the child's own maps), **own map**, **wiggle** (a hint: this is what you
need), **shake** (a refusal: this cannot be done).
