# The editor for six-year-olds

Type: prototype
Status: resolved
Blocked by: 04, 08

## Question

How should the editor look and behave for a six-year-old on a laptop and on touch? Prototype the tray, placing, on-canvas handles for move, turn, resize and delete, mirror mode, placement preview without hover, and the build-to-run switch, and react to it with Ed and the kids.

## Answer

Prototyped and reacted to with Ed over three rounds, 2026-12-11. Four editors
were tried; the chosen one is a mix of two. No child has used it yet (see "Not
tested").

Prototype (throwaway, the primary source for this answer):
[Core Clash editor prototype](https://claude.ai/artifact/1mfHU9aa32P9F9wHCB5sFa),
a private artifact. It opens on the chosen design, **D · Tray and ring**; A
and C stay in its switcher for comparison. The source is one HTML file, kept
off main on the throwaway branch `core-clash-editor-prototype` at
`.scratch/core-clash/editor-prototype/index.html` (commit 6201fe6).

**The editor in one paragraph.** Parts sit in a tray down the left side. Tap
a part to pick it up, then tap the arena to stamp it, as many times as you
like. Tap a part you have placed and a ring of buttons opens around it: turn,
longer, shorter, its setting, and a bin. Drag a part to move it. A chain on
the centre line links the two sides, so what you build on one side appears on
the other. Nothing moves until you press Play.

**The tray**

- On the left, two columns of large icon-only buttons, all ten parts visible
  at once, no scrolling.
- A part that belongs to a side is drawn half in each side's colour, since it
  takes the colour of the half it lands in.
- The part limit shows as dots under the icon, one row per side in that
  side's colour; a used-up dot goes hollow. When a side has none left the
  tray icon shakes and nothing is placed.

**Placing**

- Tap a tray part to arm it; it stays armed (and wiggles) so a child can stamp
  several. Tap it again to put it down.
- Tap the arena to stamp. Or press and slide: a ghost of the part follows,
  riding above the fingertip on touch so the finger does not hide it, and
  lands on lift. This is the placement preview without hover.
- Parts snap to a grid (blocks to a coarser one).

**A placed part**

- Tap it: a ring of step buttons opens around it and stays open between
  presses, so turning three times is three taps. Tap anywhere else to close.
- The ring holds only what that part can do: turn left and right in steps,
  longer and shorter in steps, its part setting (stops shots, or spin
  direction) as an on/off icon, and a bin.
- Drag it to move it. Moving is the only thing in the editor that needs a
  drag. No pinch, no double tap, no long press.
- Undo is always on screen. Clear-all asks first with a tick and a cross, and
  can itself be undone.

**Mirror**

- A link button (a chain) on the centre line, on by default.
- While linked, a new part gets a linked twin on the other side. Moving,
  turning, resizing, changing a setting on, or deleting either one changes
  both.
- With the link off, new parts are placed alone.

**Build and run**

- Nothing moves while building. Ed tried marbles running all the time during
  building and ruled it out.
- Play starts the match from the build. Pause holds it and Play carries on.
  Reset brings the build back exactly as it was.
- A run never changes the build.
- Speed (1x, 2x, 4x from the performance bar ticket) sits with these
  controls during a run.

**Tried and ruled out**

- **Dragging as the main way to do things** (variant B: drag parts out of a
  bottom tray, drag knobs on the part to turn and stretch, drag to a bin, a
  one-off "copy this side over" in place of linked twins). Ed: a no go.
- **A ring of parts that opens where you tap** (variant C's placing). Ed
  liked it and thinks it works on every device, but it does not scale as the
  parts box grows. The ring survives for a placed part's actions, where the
  list is short and fixed per part.
- **A strip of buttons beside the part** (variant A's handles): sensible, less
  exciting than the ring.
- **Mirror as a switch that starts off** (variant A).
- **Marbles running while you build** (variant C).

**My reading, not yet confirmed by Ed**

- Editing happens only in the build state. While a match is playing or
  paused the tray and the parts are locked; Reset is the way back.
- A match that ends returns to the build by itself after showing who won.
- Turning the link off leaves existing twins linked; it only affects parts
  placed afterwards.

**Not tested**

- No child has used any variant. Ed chose from his own look.
- I checked it only in a headless browser (laptop size with a mouse, phone
  size with touch); I have not seen it on a real iPhone or the Air.
- Three things the research could not answer are still open: whether a
  six-year-old can press, hold and drag on the laptop trackpad to move a
  part; whether they read a mirrored twin as the same part; whether they find
  and understand the setting in the ring. The rules ticket's fallback stands:
  if they cannot use the setting, parts stay at their defaults and no rule
  changes. The kid-proofing ticket starts by watching the kids use the
  prototype.
- How the tray grows past ten parts. Ed chose not to settle it now.

**Carried to later tickets**

- **The engine and mode seam:** a run can be paused, resumed and thrown away;
  it is built from the parts and never writes back to them. Nothing needs to
  simulate while the editor is open. The mirror link is editor and map data,
  not something the engine knows about.
- **Engine bake-off on the Air:** nothing changes. Running the sim during
  editing is off the table, so input latency while building is an editor
  cost only.
- **Name and look:** every control is an icon. The tray draws side parts in
  both colours. The seven things a six-year-old must read by watching are
  untouched by this ticket; the prototype's look is a placeholder.
- **Map format and saving (fog):** a part carries its twin's id and its
  settings.

**Terms** (for the app's `CONTEXT.md` once the app exists): **tray**, **arm**
and **stamp** (pick a tray part, then place it), **ring** (the buttons around
a placed part), **mirror link**, **twin**, **build** and **run** (the two
states; a run can be paused or reset).

**Notes on the prototype itself**

- The variant is in the URL hash and the switcher is at the top, both
  departures from the prototype skill's defaults: an artifact page passes
  only a hash, and a bottom bar would have sat on variant B's tray.
- Its run is a rough stand-in written for the page. It says nothing about
  performance or balance.
- It has no starter choice, guided first build, saving, sound, or painting
  blocks by dragging.
