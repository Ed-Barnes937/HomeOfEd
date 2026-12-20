# boing

A toy where a child builds both sides of a marble battle on one arena and presses Play. Say
"theme", never "look".

## Language

### The match

**Mode**:
A set of rules plugged into the engine through the seam. Only core destruction ships.
_Avoid_: Game type, level

**Side**:
One of the two parties in a match (the engine allows up to 8). A side is its colour; it has no name and no mark.
_Avoid_: Team, player

**Contestant**:
Whoever the ranking ranks. In core destruction a contestant is a side; the seam keeps the two apart.

**Board**:
The arena with its parts, as a match plays on it.
_Avoid_: Level, stage

**Ranking**:
A mode's result: who is out, who is left.
_Avoid_: Score, points

**Pool**:
A side's shared store of marble value, drawn on by its cannons.

**Collector**:
A part that eats a marble and adds its value to the pool of the side the collector sits in, whichever side the marble came from.

**Doubler**:
A part that doubles a marble and sends it back to the dropper it started from.

**Marble value**:
1, 2, 4 or 8, shown by look only.

**Shot value**:
What a shot is worth, up to 8, in sizes 1, 2, 4 and 8.

**Part limit**:
How many of one part kind a side may place. A mode sets them; a lowered limit never removes placed parts.

**Part setting**:
A per-part choice that changes behaviour: stops shots or spinner direction. A part kind declares its settings and their defaults; a map names only the ones it changes, as whole numbers or on and off.

**Stops shots**:
A part setting that adds the shot layer to the part, so it bounces both sides' shots and takes no damage. The part keeps its marble-layer body; a wall is on both layers.

### The pieces

**Engine**:
The marble-battle engine: bodies, layers, stepping, seeded generator, marbles, shots and their rules, caps, moments and the snapshot. It knows no part by name.

**Part kind**:
One file describing one kind of part: shape, layer, settings, what it does on contact and each step, its health.

**Shared parts box**:
The part kinds every mode may use: peg, wall, spinner, bumper, dropper.

**Layer**:
The marble layer or the shot layer. Every part has a home layer, and "stops shots" adds the shot layer to a part whose home is the marble layer, so the layers may overlap.

**Moment**:
One thing that happened in a step, with a side and a place. Sound and effects listen to moments.

**Snapshot**:
The read-only picture of the engine state to draw.

**Runner**:
The clock around engine and mode: fixed 60 Hz step, step budget, speed, pause, interpolation, the seed per Play. One on screen, one headless.

**Rules object**:
A mode's tuning numbers, handed over at setup and never saved in a map.

**Mode layer**:
Mode-owned drawing under the parts (empty in core destruction).

**View**:
The camera a mode may steer; themes draw through one.

**Retire**:
The engine call a mode makes to take a side out.

### The editor

**Tray**:
The left column of part pictures.

**Arm**:
Tap a tray part so the next arena taps place it.

**Stamp**:
Place the armed part where the child taps.

**Ghost**:
The see-through part that follows a press and slide, showing where it will land: the armed part, or a placed part being moved. It lands on lift.

**Move**:
Drag a placed part to a new spot, snapped like a stamp. The only drag in the editor.

**Undo**:
The always-on-screen button that takes back the last editor action, one at a time.

**Clear-all**:
Remove every part, after a tick to confirm; undo brings them back.

**Ring**:
The buttons around a placed part: turn, longer, shorter, its setting, bin. It shows only what that part can do. Its buttons hold their places while it stays open, even as the part turns or grows; reopening it lays them out afresh. Its buttons are pictures with no words; one bubble names the button in use (pointer over it, keyboard focus, or a finger on it), and goes a moment after the finger lifts.

**Mirror link**:
The centre-line switch that builds the other side for you. It is editor and map data; the engine does not know it.

**Twin**:
A part linked to another by the mirror link; a change to either changes both.

**Build**:
The editing state. Nothing simulates.

**Run**:
The watching state, built from the parts and never written back.
_Avoid_: Play mode

### The shelf

**Starter**:
One of three ready-made maps. Opening one copies it into a new own map; the starter never changes.

**Empty arena**:
The map with no parts, on the shelf beside the starters. "New" opens a copy of it.

**Own map**:
One of up to six maps of the child's own, saved as they are built. The open map is one of them.
Its tag on the tile shows its name, or a pencil when it has none; tapping the tag opens the name field at the top of the shelf (ADR 0150). A copy of a starter starts unnamed.
Arrow out saves one as a single file in the saved shape, called after its name when it has one; arrow in takes several files, each checked by the map loader, and adds as many as fit.

**Shelf**:
Two rows under two headings, "Premade maps" over the starters and the empty arena and "Saves" over the own maps, with the pictures, and the interface over the signed-in child's maps, kept per child on the device, one localStorage entry each, with a device-state entry beside them (ADR 0149).

**Signed-in child**:
The family profile the page opened for. The shelf and the device state are theirs; the page reloads when another child signs in. Signed out (local dev without the gate), the shelf is the device's own.
_Avoid_: Player (a side is never a player), user

**Map**:
A saved document: a format number, its mode, whether its mirror link is on, a list of parts in whole numbers and, from format 2, an optional name of at most 24 characters (ADR 0150). It holds no side, tuning, theme, colour, seed or picture. The name never reaches the engine.

**Format number**:
The version of the saved shape, one per map.

**Upgrade step**:
A small function that brings a map from one format number to the next on load.

**Map file**:
One map in the saved shape, loaded through the same checks as a stored map.

**Own map**:
One of a child's up to six saved maps, with an optional name.

**Wiggle**:
A hint.

**Shake**:
A refusal.

### Themes

**Theme**:
One of four code-drawn themes: toy box, neon, cardboard and paper, pixels.
_Avoid_: Look, skin

**Side colour**:
One of eight wheel colours a side takes.

**Neighbour rule**:
A side cannot take the other side's colour or either wheel neighbour of it.

**Paintbrush**:
The tray's top-row button that opens the theme pictures and the colour dots, only while building.

**Bake**:
Paint a theme's sprites once for the current side colours; done again when either changes.

**Theme contract**:
Everything a theme must supply (the `Theme` interface); no default for anything.

**Page furniture**:
The tray, ring, shelf and buttons: restyled by a theme, not drawn by it.

**Home button and player circle**:
Left of the run controls: the home button leads to hub, and the circle shows the signed-in child's initial and leads to hub's account page to switch child. Signed out, the home button alone.

**Damage stage**:
Whole, cracked or nearly gone: how a part that can be hurt is drawn as it takes damage.

**Effect entry**:
A theme's response to a moment; may say nothing, may not be missing.

**Theme checks**:
The automatic tell-apart and completeness checks.

**Pass mark**:
The threshold a theme check must meet.

**The sheet**:
Hidden page showing every part, state and marble in every theme.

### Sound

**Sound list**:
The fixed list of 10 match sounds and 4 editor sounds.

**Recording**:
An editor sound copied in from button-sounds and played through boing's sound layer.

**Made sound**:
A match sound produced in code.

**Ceiling**:
The most of one kind of sound that plays at once; extras are dropped.

**Sound board**:
Hidden page driven by the real sound layer and a real match.

### Determinism and tools

**Match**:
One run from a map and a seed to a ranking.

**Seed**:
The number a Play's generator starts from, chosen fresh by the runner.

**Fingerprint**:
A hash of the whole engine state, taken every few hundred steps and at the end.

**Release**:
The deployed version; determinism holds within one release only.

**Map**:
A format number, a mode, the mirror link flag, a list of parts in whole counts of steps, and an optional name.

**Format number**:
The version of the map shape.

**Upgrade step**:
A small function bringing an old map forward on load.

**Map file**:
One map exported to or imported from a file.

**Stress map**:
A real map file at the caps, feeding the tripwire and the bench.

**Tripwire**:
The CI timing of the headless runner on the stress map, as a ratio to a calibration workload
timed in the same page.

**Calibration workload**:
A fixed Box2D and plain-JS workload, built from nothing in boing, that the tripwire divides by.

**Bench**:
Hidden page running the real engine and renderer on the stress map.

**Air check**:
Ed's on-device performance check on the family laptop.
