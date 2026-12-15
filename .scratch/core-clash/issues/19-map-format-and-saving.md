# Map format and saving

Type: grilling
Status: resolved
Blocked by: none

## Question

What is the shape of a saved map, how is it versioned, and where is it kept on the device? What happens to a saved map when a part kind, a setting or a limit changes in a later release? Does anything need designing in now so maps can later be shared by link (size, encoding)?

## Notes carried in

- From [The engine and mode seam](09-engine-and-mode-seam.md): a map holds parts and their settings. Tuning numbers live in the mode's rules object and are not saved. A part's side comes from where it sits, so it need not be stored. A map belongs to a mode.
- From [Name and look](11-name-and-look.md): theme and side colours are device settings, not map data.
- From [The editor for six-year-olds](10-editor-for-six-year-olds.md): linked twins across the mirror line; whether the link is saved is a question for here.
- boing is a stateless app (no database), so saving is on the device.
- From [Kid-proofing](12-kid-proofing.md): the open map saves itself continuously; up to six own maps on a shelf, each shown as a small picture drawn from the map (not a stored image); starters are built-in maps in the same format, copied on open; "which map was open" and "has a match ever been played" are device state beside the maps.
- From [Determinism](17-determinism.md): a match is identified by map, seed and release; no seed or match is saved to the device in the first release; no promise that a map plays the same after a release.
- From [Performance guard](18-performance-guard.md): the stress map is a real map file kept in the repo, at the caps, and must stay loadable as the format changes.

## Answer

Grilled with Ed over two rounds, 2026-12-15. Nothing here was tried on a real
Safari (see "Not tested").

**In one paragraph.** A map is a small document of whole numbers: a format
number, its mode, and a list of parts. Maps are kept in the browser's
localStorage, one entry each, behind a shelf interface. Old maps are brought
forward by upgrade steps on load, and a later release never silently deletes a
child's work. Safari wipes a site's saved data after a week of Safari use
without a visit, so Ed adds boing to the Air's Dock, and a map can be saved to
a file and loaded back.

**The shape of a map**

- A format number, the mode it belongs to, whether its mirror link is on, and
  a list of parts.
- A part: its own id, its kind, its place on the grid, its turn, its size and
  its setting. Every number is a whole count of steps (grid steps, turn
  steps, size steps), never a real position. This is exact on every device,
  which [Determinism](17-determinism.md) needs.
- Twins are two entries, each holding the other's id. (One entry with a
  "twinned" flag was offered and turned down: two entries keep unlinking a
  pair simple later, at the cost of a little storage.)
- If a twin points at nothing, or two twins disagree, the link is dropped and
  both load as plain parts. Nothing is moved or deleted to make them agree.
- Not in a map: a part's side (it comes from where it sits), tuning numbers,
  theme, side colours, names, seeds, matches, a stored picture. So a map
  holds nothing personal and nothing about the device.

**Versioning**

- One format number per map. On load, a map runs through small upgrade steps
  (1 to 2, 2 to 3) until current, then is saved back.
- The starters and the stress map in the repo go through the same steps. CI
  fails if either stops loading.

**When a later release changes the parts**

- A limit drops below what a map holds: the map keeps its parts and plays; no
  more of that kind can be added until it is under.
- A setting value goes away: that part falls back to its default.
- A part kind is removed: something we do not do. If it ever must happen, the
  upgrade step swaps it for a block.

**Where maps are kept**

- localStorage: one entry per map and one for device state (which map is
  open, whether a match has been played). Six maps at the caps are far under
  the 5 MB limit.
- Behind a shelf interface, so tests use a fake and the store can be swapped.
- A map boing cannot read (damaged, or written by a newer release after a
  rollback) is left off the shelf but not deleted. Its slot stays used. boing
  never crashes on it.

**Safari deletes saved data** ([findings](../research/safari-device-storage.md))

- After 7 days on which Safari is used with no click, tap or keypress on
  boing, Safari deletes everything boing saved: every map at once. A laptop
  left shut loses nothing. localStorage and IndexedDB are treated alike, and
  asking Safari to keep the data is not granted in a normal tab.
- A site added to the Dock or Home Screen is exempt. **Ed adds boing to the
  Air's Dock before the kids start building**: the Dock copy starts with an
  empty shelf, so maps built in a tab beforehand do not come across. This is
  a launch step for the spec.
- A lost shelf still reopens on the plain starter, as on first open.

**Save to file and load from file**

- One map per file, in the saved shape. Loading a file works like tapping a
  starter: it arrives as a new map of the child's own. The picker allows
  several files at once, which is how a shelf is restored.
- On the shelf: a small "arrow out" on each of the child's own maps, beside
  its bin, and one "arrow in" beside "new". No setting hides them and there
  is no grown-up gate. Starters have no "arrow out". The file dialog is the
  operating system's and has words, so a six-year-old will need help.
- Shelf full: refused like any new map (shelf shakes, bins wiggle, thud).
  With several files, as many as fit are taken and the rest refused the same
  way.
- A file is not trusted and is checked fully. Unreadable or from a newer
  release: refused with the shake and thud, nothing added. Over a part limit:
  accepted, treated as above. Over the engine's hard caps: refused, as the
  caps are what protect the Air.
- This adds two buttons to the shelf decided in
  [Kid-proofing](12-kid-proofing.md); nothing else there changes.

**Sharing by link: what is designed in now**

- Three things and no encoding work: whole numbers, the format number, and
  nothing personal in a map.
- A link need not use the saved shape. Packed tightly a part is about 4
  bytes, and a twin pair can travel as one part with a flag. Estimated from
  the caps, with the grid size not yet fixed: a typical child's map (30 to 60
  parts) is roughly 100 to 200 characters; a map at the caps (500 parts) is
  roughly 1,500 to 2,700. The packing belongs to the sharing slice.

**Left to the build**

- Exact field names and types, the file's name and extension, how map ids
  are made, shelf order, and what happens with boing open in two tabs.

**Not tested**

- No real Safari was used. That a normal tab is refused the "keep my data"
  request comes from reading WebKit's source.
- The 7-day window may be 30 days in recent Safari (seen in WebKit's source,
  not in Apple's docs). The Dock exemption rests on a WebKit engineer's
  comment, not Apple's docs. Private browsing was not looked at.
- The link lengths are arithmetic, not a built encoder.

**Terms** (for the app's `CONTEXT.md` once the app exists): **map**,
**format number**, **upgrade step**, **shelf** (already used by kid-proofing;
here also the interface over the store), **map file**.
