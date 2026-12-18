# boing - build-your-own marble battles, first release

**Status:** ready-for-agent
**Raised:** 2026-12-15, from the wayfinder map [map.md](map.md) and its 22 tickets in
[issues/](issues/). Every decision below was made on one of those tickets; the ticket is named
beside each group so a builder can read the reasoning. Where this spec and a ticket disagree,
the ticket's `## Answer` wins and this spec is wrong.

"Core Clash" is only the label of this effort and its folder. The app is **boing**.

## Problem Statement

Ed's kids (six and up) love watching marble battle simulations on YouTube: two coloured sides,
marbles tumbling through a machine, cannons firing, a core breaking. They can only watch. They
cannot build a machine of their own, change one thing and see what happens, or play one
against a sibling's build.

Nothing they can use lets a six-year-old do this. The tools that exist need reading, fine
mouse control or a grown-up, and none run well on the shared family laptop, an Intel MacBook
Air in Safari that is often on battery in Low Power Mode.

## Solution

**boing** (`boing.homeofed.com`): a toy where a child builds both sides of a marble battle on
one arena and presses Play.

- It opens on a starter map that already works, so the first press is Play and the first
  thing a child sees is a whole match in about a minute.
- Building is changing something that runs. Parts come from a tray of pictures: tap a part,
  tap the arena to stamp it. Tap a placed part for a ring of buttons (turn, longer, shorter,
  its setting, bin). A mirror link builds the other side for you.
- A match is watched, not steered. Droppers release marbles, collectors turn them into a
  pool, doublers send them round again brighter, cannons turn the pool into shots, shots
  break blocks and cores. The side whose last core breaks is out.
- Nothing needs reading. Every control is an icon; every refusal is a shake, every hint a
  wiggle.
- Four themes and eight side colours, sound effects with one mute, and a shelf of six
  self-saving maps of the child's own.
- It holds its frame rate on the kids' Air at up to 4x speed.

Only core destruction ships. The engine is built with a seam that three named later modes can
plug into, but none of them is built.

## User Stories

Actors: a **child** (six and up, the player and builder), an **older child** (reads numbers,
wants more), **Ed** (parent, owner, runs the checks), a **builder** (the agent or person
writing boing), a **future mode author**.

### First open and starters

1. As a child, I want boing to open on a map that already works, so that my first press is
   Play and something exciting happens.
2. As a child, I want the first match to finish in about a minute, so that I see a whole
   match including the win before I lose interest.
3. As a child, I want to pick a starter by its picture, so that I do not need to read a name.
4. As a child, I want each starter to show off one idea (a plain one, a doubler loop, a
   fortress of blocks), so that I learn what parts do by watching.
5. As a child, I want tapping a starter to give me my own copy, so that I can never break the
   starter itself.
6. As a child, I want an empty arena on the shelf, so that I can build from nothing when I am
   ready.
7. As a child on an empty arena, I want the tray part I need next to wiggle (core, then
   dropper, collector, cannon), so that I know where to start without a tutorial.
8. As a child who has played a match, I want the empty-arena hint to stop for good, so that
   it does not nag me.

### Building

9. As a child, I want all ten parts visible in a tray down the left as big pictures, so that
   I can find a part without scrolling or reading.
10. As a child, I want to tap a tray part to pick it up and then tap the arena to stamp it,
    so that I can place parts without dragging.
11. As a child, I want a picked-up part to stay picked up and wiggle, so that I can stamp
    several in a row.
12. As a child, I want to tap the picked-up part again to put it down, so that I can stop
    stamping.
13. As a child, I want to press and slide to see a ghost of the part before it lands, so that
    I can see where it will go.
14. As a child on a touch screen, I want the ghost to ride above my fingertip, so that my
    finger does not hide it.
15. As a child, I want parts to snap to a grid, so that my build looks neat and lines up.
16. As a child, I want to tap a placed part and get a ring of buttons around it, so that
    everything I can do to that part is right there.
17. As a child, I want the ring to stay open between presses, so that turning three times is
    three taps.
18. As a child, I want the ring to show only what that part can do, so that I am not
    confused by buttons that do nothing.
19. As a child, I want to turn a part left and right in steps and make it longer and shorter
    in steps, so that I never need a fiddly drag or a pinch.
20. As a child, I want to drag a placed part to move it, so that I can rearrange my build.
21. As a child, I want a bin in the ring, so that I can remove one part.
22. As a child, I want undo always on screen, so that a mistake is never scary.
23. As a child, I want clear-all to ask me first with a tick and a cross, and to be undoable,
    so that I never lose a build by accident.
24. As a child, I want to tap anywhere else to close the ring, so that I can get back to
    building.

### Part limits and settings

25. As a child, I want dots under each tray picture showing how many I have left, one row per
    side in that side's colour, so that I never need to count or do sums.
26. As a child, I want the tray picture to shake and a soft thud to play when a side has none
    left, so that I understand why nothing was placed.
27. As a child, I want each side to have its own supply, so that my sibling cannot use up my
    parts.
28. As an older child, I want to toggle "stops shots" on a wall, cannon, peg or bumper from
    its ring, so that I can build shields and experiment.
29. As an older child, I want to flip a spinner's direction from its ring, so that I can
    steer marbles.
30. As a child, I want a part that stops shots to look different, so that I can see what it
    will do.

### Mirror

31. As a child, I want a chain button on the centre line that is on to begin with, so that
    what I build on one side appears on the other and the match is fair.
32. As a child, I want moving, turning, resizing, changing or binning a part to do the same
    to its twin, so that the sides stay matched.
33. As a child, I want to turn the chain off and build a side on its own, so that my sibling
    and I can each build our own side.
34. As a child, I want turning the chain off to leave the twins I already have linked, so
    that nothing I built changes under me.
35. As a child, I want a part to take the colour of the half it lands in, so that I never
    choose a side for a part.

### Build and run

36. As a child, I want nothing to move while I am building, so that I can place parts
    calmly.
37. As a child, I want Play to start a match from my build, so that I can test it at once.
38. As a child, I want Pause to hold the match and Play to carry on, so that I can look
    closely.
39. As a child, I want Reset to bring my build back exactly as it was, so that a match never
    changes what I made.
40. As a child, I want the tray and parts locked during a match, so that I cannot change the
    build by accident mid-match.
41. As a child, I want 1x, 2x and 4x speed buttons during a match, so that I can hurry a slow
    one.
42. As a child, I want every Play to go a little differently, so that each match is a
    surprise.
43. As a child, I want a finished match to show who won and then go back to my build by
    itself, so that I can change something and try again.

### Watching a match

44. As a child, I want to tell the two sides apart by colour and the centre line, so that I
    know who is who.
45. As a child, I want to see droppers making marbles and collectors eating them, so that I
    understand where power comes from.
46. As a child, I want a doubled marble to look brighter and streak back to its dropper, so
    that I can see the doubler working.
47. As a child, I want a brighter marble going in to mean a bigger shot coming out, so that I
    can see why a good build wins.
48. As a child, I want cannons to look fuller when their pool is backing up, so that I can
    see stored power without a number.
49. As a child, I want the bigger shot to win when two shots meet, so that the line where
    they meet shows who is ahead.
50. As a child, I want blocks and cores to crack as they are hurt, so that I can see damage
    building.
51. As a child, I want it to be plain when a side's last core breaks that the other side has
    won, so that the ending is a moment.
52. As a child, I want stuck marbles to fade away, so that a jam clears itself.
53. As an older child, I want numbers to appear only as an extra, so that I get more detail
    without my sibling needing to read.

### Maps that cannot work

54. As a child with a side that has no core, I want Play greyed, shaking when pressed, with
    the core in the tray and the empty half wiggling, so that I know what to add.
55. As a child with a side missing a dropper, collector or cannon, I want that tray picture
    to wiggle gently before Play, so that I get a nudge but can still press Play.
56. As a child, I want every other odd map to just run, so that I can discover what happens
    (a walled-in core that no shot can reach is a discovery, not an error).

### The shelf

57. As a child, I want my build to save itself all the time, so that I never lose it and
    never press Save.
58. As a child, I want boing to reopen on the map I had open, so that I carry on where I
    left off.
59. As a child, I want starters and my own maps on one shelf of pictures, so that I can find
    a map by what it looks like.
60. As a child, I want room for six maps of my own, so that I can keep my favourites.
61. As a child, I want a "new" button that keeps my current map on the shelf, so that
    starting fresh loses nothing.
62. As a child, I want a bin on each of my maps that asks first with a tick and a cross, so
    that I do not delete one by accident.
63. As a child with a full shelf, I want the shelf to shake and the bins to wiggle, so that I
    know to bin one first, and so that boing never throws away my oldest map by itself.
64. As a child, I want the shelf pictures drawn in my current theme and colours, so that the
    shelf matches the game.
65. As Ed, I want an "arrow out" on each of the kids' maps to save it to a file, so that a
    map survives Safari clearing its storage.
66. As Ed, I want an "arrow in" that loads one or several map files as new maps, so that I
    can restore a shelf.
67. As Ed, I want a damaged or too-new file refused with a shake and nothing added, so that a
    bad file can never crash boing or harm the shelf.
68. As a child, I want a map from an older boing to still open after an update, so that an
    update never deletes my work.
69. As Ed, I want a map boing cannot read left in storage, not deleted, so that a rollback or
    a later fix can still recover it.

### Themes and colours

70. As a child, I want four themes (toy box, neon, cardboard and paper, pixels), all open
    from the start, so that I can make the game look how I like.
71. As a child, I want to pick each side's colour from eight dots, so that I can be my
    favourite colour.
72. As a child, I want colours too close to the other side's greyed out, so that I can always
    tell the sides apart.
73. As a child, I want one paintbrush button that opens the theme pictures and colour dots
    with no words, so that I can change the look myself.
74. As a child, I want my theme and colours remembered, so that boing looks the same next
    time.
75. As a child, I want the tray, ring and shelf to change with the theme, so that the whole
    toy changes, not only the arena.
76. As a child, I want a theme to change only how things look and sound, never how a match
    plays, so that my build works the same in every theme.

### Sound

77. As a child, I want every button to click and stamping, binning and "none left" to each
    have their own sound, so that I can hear that my tap landed.
78. As a child, I want the match to make sounds (collected, doubled, fired, shots meeting,
    cracks, breaks, the bumper's boing, the win), so that it feels alive.
79. As a parent in the same room, I want a busy match to stay bearable and quiet, so that
    boing can be played without headphones.
80. As a child, I want to always hear a core crack, a core break and the win over
    everything else, so that the big moments land.
81. As a child, I want a side's sounds to come a little more from its own speaker, so that I
    can hear who did what.
82. As a parent, I want one speaker button that mutes everything and is remembered, so that
    silence is one tap away.
83. As a child playing muted, I want every signal to also be visible, so that the game reads
    fully with sound off.

### Performance

84. As a child on the Air on battery, I want the match to stay smooth at 30 frames a second,
    so that it feels right in Low Power Mode.
85. As a child on the Air plugged in, I want 60 frames a second, so that it looks its best.
86. As a child with a huge map, I want buttons to keep responding even if the match slows,
    so that I am never stuck.
87. As a child, I want boing to be usable within about three seconds of opening, so that I
    do not wait.
88. As a child on a touch screen, I want everything to work with taps and one kind of drag,
    so that boing works on a phone or tablet as well as the laptop.

### Keeping it right (Ed and the builder)

89. As Ed, I want the same map and seed to give the same match on any device within one
    release, checked in CI in two browsers, so that fairness checks and later replays can be
    trusted.
90. As Ed, I want CI to play the three starters over 200 fixed seeds each and fail if a side
    wins more than 60% or more than 5% stall, so that a left/right bug is caught before the
    kids find it.
91. As Ed, I want a command that reports wins, ties, stalls and match lengths for any map,
    also with the sides swapped, so that I can retune the numbers on evidence.
92. As Ed, I want a CI tripwire on step time over a fixed stress map, so that a big
    performance slip blocks the merge.
93. As Ed, I want a hidden bench page that runs the stress map with the real renderer,
    heaviest theme and sound on and prints a copyable results block, so that I can run the
    Air check in about ten minutes.
94. As Ed, I want every Air run logged in the repo with its commit, so that I can see drift
    over time.
95. As Ed, I want automatic theme checks that block a merge when sides, marble values or
    parts fail to tell apart in any of the 20 colour pairs, so that no theme ships that a
    child cannot read.
96. As Ed, I want a hidden sheet page showing every part, state and marble in every theme
    and pair, so that I can look for ugly or confusing drawings.
97. As Ed, I want a sound board page driven by the real sound layer and a real match, so
    that the kids and I can choose each theme's sounds by ear.
98. As Ed, I want no request to any third party from the kids' laptop, so that boing is
    private by construction.
99. As Ed, I want boing behind the estate gate like every other app, so that it follows the
    estate's rules from day one.
100. As a builder, I want the engine, a mode and a map to run headless from a seed to a
     ranking, so that rules can be tested without a canvas or sound.
101. As a builder, I want a lint rule that bars the clock, `Math.random` and browser trig
     from the engine, parts and modes, so that I cannot break repeatability by accident.
102. As a builder, I want adding a part to be one file plus its drawing and sounds in every
     theme, so that the parts box can grow.
103. As a future mode author, I want a mode to bring its own parts, limits, numbers, state,
     side rule and ranking, so that Territory Wars, a last-one-standing free-for-all or a
     race can be added without rewriting the engine.

## Implementation Decisions

### The app ([name and look](issues/11-name-and-look.md))

- A new **stateless** app, `boing`, copied from the starter template and following the
  adding-an-app how-to: next free row of the port registry, its own Fly app, Cloudflare
  record, deploy job, compose service and estate gate. No database, no account, no data
  through tRPC beyond what the starter needs: everything a child makes stays on the device.
- A single container. An SPA.
- Hidden tool pages ship inside the app: the **bench**, the **sheet** and the **sound
  board**. They are tools kept for good, not throwaway.

### Pieces and the seam ([engine and mode seam](issues/09-engine-and-mode-seam.md), [future modes](issues/07-modes-that-shape-the-seam.md))

All inside the app, as folders kept apart by a lint rule: engine, parts, modes (core
destruction), themes, runner. Nothing moves to a package until a second app wants it.

| Piece | Owns |
| --- | --- |
| **Engine** | A marble-battle engine, not a bare physics wrapper: bodies, the two layers, "step once", the seed and seeded generator, sides (up to 8; 2 ship), marbles (identity, value, the dropper each started from), shots and every shot rule, marble housekeeping, the caps, the list of moments, the snapshot to draw. Box2D is hidden inside it. |
| **Part kind** | One file each: shape, layer, settings and defaults, what it does on contact and each step, whether it can be hurt and its health, the moments it emits. |
| **Mode** | The parts it takes from the shared box plus its own, part limits, one rules object of tuning numbers, which side a part belongs to, mode state, who is out, the ranking, optionally a camera view. |
| **Runner** | The clock: fixed 60 Hz step, the per-frame step budget, speed, pause, interpolation, the seed for each Play. Two ship: on screen and headless. |

- The engine knows no part by name. Parts and modes speak only the engine's words (shapes,
  layers, "push this", "remove that") and never touch Box2D.
- Two fixed layers for every mode: the **marble layer** and the **shot layer**. A part says
  which it is on; the "stops shots" setting puts a part on the shot layer as well as its own (ADR 0137).
- Shot rules belong to the engine. A part only says "I can be hurt, with this much health"
  and hears "you were hit" and "you broke". New shot kinds are added in the engine.
- The engine enforces the caps for every mode: 300 marbles, 1,500 shots, 500 parts. A mode
  may only lower them. Shots over the cap wait in the pool.
- "Retire this side" is an engine call the mode makes.
- A shared parts box sits beside the engine: peg, wall, spinner, bumper, dropper. Core
  destruction adds core, block, cannon, collector, doubler.
- One mode function gives a part's side from where it sits. The engine never looks at the
  centre line; the editor asks the mode the same question.
- The rules object is handed over at setup and is not saved in a map, so a retune reaches
  every saved map.
- Each step the engine gives out one read-only list of **moments** (each with a side and a
  place) and a **snapshot** to draw. Sound and effects only listen. Nothing outside reaches
  back in.
- Designed for, not built: more than two sides, mode-owned state with one draw layer under
  the parts (core destruction's is empty), marbles as contestants separate from sides, a
  camera view the mode steers (themes draw through a view from the first release; core
  destruction gets the whole arena), a ranking as every mode's result, no live input in any
  mode.
- The editor reads parts, limits, settings and sides from the mode through the seam. No mode
  picker is shown.
- **Headless is a hard rule.** Engine plus mode run with no canvas and no sound, as fast as
  the processor allows, from a map and a seed to a ranking.

### The stack ([engine bake-off](issues/06-engine-bake-off.md))

- Box2D v3 (the WASM build, single-threaded), marbles and parts in it.
- Shots are not in the physics engine. They run in our own swept-circle code over a grid of
  shot-layer parts, which cannot tunnel.
- WebGL2, instanced, everything on the main thread. No worker for physics or drawing.
- Fixed 60 Hz step drawn with interpolation; the game must look right at 30 and at 60 frames
  a second.
- A step budget per frame of 0.6 of the frame interval (10 to 20 ms). When physics cannot
  keep up, sim speed gives way before frames do.
- The renderer must draw hard pixels without smoothing (pixels) and blend additively (neon).
- Sprites are baked per theme and per side colour and rebuilt when either changes.

### Core destruction rules ([rules](issues/08-core-destruction-rules.md))

- Two sides. A part belongs to the half it sits in. One arena, two layers that may overlap;
  no placement zones.
- Each dropper releases at its own fixed rate. A marble has a value of 1, 2, 4 or 8 shown by
  look only, one physical size, a stable identity, and keeps its side wherever it rolls.
  Marble-layer parts serve any marble.
- A marble off the bottom is lost. A marble still for a few seconds fades.
- **Collector:** eats the marble and adds its value to its own side's pool.
- **Doubler:** doubles the marble and sends it back to the dropper it started from, where it
  comes out in place of that dropper's next fresh marble. The dropper's rate never changes.
  A marble at 8 goes round unchanged.
- One shared **pool** per side. Its cannons take turns drawing from it, firing on a steady
  beat while the pool has anything. Each shot takes what it can, up to 8, in sizes worth 1,
  2, 4 and 8.
- Cannon aim is set by the builder. Through the match every cannon swings around that aim,
  20 degrees each way, there and back every 4 seconds, firing or not: it rests on its aim for
  30% of the time, sweeps evenly, and rests at each end for 10%. Point the cannon at what you
  want to hit; it also sprays to both sides. A shot leaves at the barrel's angle at that
  moment (tickets 51 and 52). Cannons cannot be destroyed. One
  firing style ships, stored as a cannon setting so others can be added.
- Shots fly straight, bounce off walls, pass through their own side's blocks and cores, and
  damage the first enemy block or core they hit. A shot that breaks something carries on
  with the value it has left. Opposing shots that meet: the smaller pops and the bigger
  shrinks by that much; equal shots both pop. Shots vanish at the arena edge and fade after
  a few seconds of flight.
- A side is out when its last core breaks. No clock, no overtime, no result on points. A
  match that cannot finish runs until the child pauses or resets.
- Ten parts: core, block, cannon, dropper, collector, doubler, peg, spinner, wall, bumper.
- Part settings shipped: **stops shots** (on by default for the wall; off by default for
  cannon, peg and bumper; a part that stops shots bounces both sides' shots and takes no
  damage) and **spinner direction**. The spinner does not get stops shots.
- Starting numbers, held in the rules object and tuned by play and the harness. They are
  starting values, not decisions:

| Setting | Starting value |
| --- | --- |
| Dropper rate | 1 marble every 0.7 s |
| Limits per side | 3 cores, 4 cannons, 4 droppers, 4 collectors, 3 doublers; other kinds limited only by the overall part cap |
| Cannon beat | 1 shot every 0.25 s while the pool has anything |
| Cannon swing | 20 degrees each way; 4 s cycle: rests at the aim, sweeps evenly, rests briefly at each end (ADR 0143) |
| Core / block health | 20 / 3 |
| Shot flight before fading | 5 s |
| Stuck marble fades after | 3 s still |
| Typical match length | 2 to 3 minutes at 1x (the plain starter: about 1 minute) |

- Times in the table are for people; in the engine every one is a count of steps.
- **The seven-line watch test.** A match can be followed without reading a number: which
  side is which; droppers make and collectors eat; a doubler brightens and sends back with a
  visible streak to the dropper; brighter in means bigger out, and a backing-up pool shows
  on the cannons; the bigger shot wins where shots meet; blocks and cores crack; last core
  broken loses. Every theme has to pass all seven.

### The editor ([editor](issues/10-editor-for-six-year-olds.md), [kid-proofing](issues/12-kid-proofing.md))

- Two states, **build** and **run**. Editing happens only in build. A run is built from the
  parts and never writes back to them. Nothing simulates while building.
- Tray on the left, two columns, all ten parts, icon only, no scrolling. A side part is
  drawn half in each side's colour. Limits are dots, one row per side.
- **Arm** then **stamp**; an armed part stays armed. Press-and-slide shows a ghost that
  lands on lift, riding above the fingertip on touch. Parts snap to a grid, blocks to a
  coarser one.
- The **ring** around a placed part: turn left and right, longer and shorter, its setting as
  an on/off icon, a bin. Only what that part can do. It stays open between presses.
- Moving is the only drag. No pinch, double tap or long press.
- Undo always on screen. Clear-all asks with a tick and a cross and can be undone.
- **Mirror link** on the centre line, on by default. While linked a new part gets a linked
  **twin**; any change to either changes both. Turning the link off only affects parts
  placed afterwards. The link is editor and map data; the engine does not know about it.
- Run controls: play, pause, reset, 1x / 2x / 4x.
- A finished match shows who won and returns to the build by itself.
- **Wiggle** is a hint, **shake** is a refusal, and the "none left" thud backs up every
  refusal. Play is blocked only for a side with no core. A missing dropper, collector or
  cannon gets a gentle tray wiggle before Play and never blocks it.
- No tutorial. On an empty arena the next needed tray part wiggles (core, dropper,
  collector, cannon) until a match has ever been played.
- The paintbrush button in the tray's top row, usable only while building, opens the theme
  pictures and a row of colour dots per side with blocked colours greyed.

### Maps and the shelf ([map format](issues/19-map-format-and-saving.md), [kid-proofing](issues/12-kid-proofing.md))

- A **map**: a format number, its mode, whether its mirror link is on, and a list of parts.
  A part: its id, kind, place on the grid, turn, size and setting. Every number is a whole
  count of steps, never a real position.
- Twins are two entries, each holding the other's id. A twin that points at nothing, or two
  that disagree, lose the link and load as plain parts; nothing is moved or deleted.
- Not in a map: a part's side, tuning numbers, theme, colours, names, seeds, matches, a
  picture. A map holds nothing personal and nothing about the device.
- One format number per map; small **upgrade steps** bring an old map forward on load, then
  it is saved back. The starters and the stress map go through the same steps and CI fails
  if either stops loading.
- A later release never silently deletes a child's work: a lowered limit leaves the map
  playing (no more of that kind can be added until under); a removed setting value falls
  back to the default; a part kind is not removed, and if it ever must be the upgrade step
  swaps it for a block.
- Kept in localStorage, one entry per map and one for device state (which map is open,
  whether a match has ever been played, theme, side colours, mute), behind a **shelf**
  interface so tests use a fake.
- A map boing cannot read is left off the shelf and not deleted; its slot stays used. boing
  never crashes on it.
- The shelf shows three **starters**, an empty arena and up to six **own maps** as pictures
  drawn from the map in the current theme and colours. No names. Opening a starter copies
  it. The open map saves itself continuously and boing reopens on it. Opening another map
  asks nothing. A full shelf refuses with shake, wiggling bins and the thud. Binning asks
  first and cannot be undone; the open map cannot be binned from the shelf.
- **Map files:** an "arrow out" on each own map and one "arrow in" beside "new". One map per
  file in the saved shape; several files may be loaded at once. A file is not trusted and is
  checked fully: unreadable or newer is refused; over a part limit is accepted; over the
  engine's caps is refused; a full shelf takes as many as fit.
- Starters come mirrored with twins linked and carry no colours. Sides open as orange and
  teal.

### Themes and colours ([name and look](issues/11-name-and-look.md), [theme contract](issues/20-theme-contract-and-checks.md))

- Four themes, all drawn in code, all open from the start: **toy box** (built first, and the
  first-open theme), **neon**, **cardboard and paper**, **pixels**.
- A side is a colour with no name or mark. Eight colours in wheel order: orange, yellow,
  green, teal, blue, purple, pink, red. The **neighbour rule**: a side cannot take the other
  side's colour or a colour next to it, leaving 20 allowed pairs.
- A theme may draw a thing in its own shape but never changes its size or behaviour.
- The **theme contract**. A theme supplies: a backdrop; every part kind as placed, ghost,
  tray icon, three **damage stages** for parts that can be hurt, and each setting that
  changes behaviour; four marble looks; one shot design at eight sizes; the mode layer; an
  **effect entry** for every moment (which may say "nothing", but may not be missing); a
  sound for every moment and editor sound (never blank); the style of the **page
  furniture**; smooth or stepped motion; its picker picture (one fixed tiny scene, drawn
  live).
- Shared, not per theme: one set of button icons recoloured by the theme, the wiggle and
  shake motion, the armed and selected highlights.
- The tray, ring and shelf are ordinary page furniture restyled by the theme, not drawn on
  the canvas.
- No default drawing. A new part lands in every theme, in all states, with its sounds and
  effect entries, in the same change, or it does not merge.

### Sound ([sound](issues/13-sound.md))

- Effects only, no music, through boing's own sound layer with one mute and one loudness
  limit.
- The **sound list** is fixed. In the match (10): marble collected, marble doubled, cannon
  fires, shots meet, block cracks, block breaks, core cracks, core breaks, the win, the
  bumper's boing. In the editor (4): stamp, bin, "none left", and one shared click for every
  other button. Nothing else makes a sound and no situation gets an extra one.
- A sound never changes with value. Tiny random variation between repeats is allowed.
- Editor sounds are recordings from button-sounds (MIT), copied into boing with its notice
  and played through boing's sound layer. The library's player and CDN are not used. Match
  sounds are made in code.
- Each theme supplies the whole list: the shared recordings with its own treatment and its
  own code-made match sounds.
- Each kind of sound has a **ceiling**. Extras are dropped, not queued, and a kind gets
  quieter as it gets busier. Core cracks, core breaks and the win always play. Ceilings work
  in real time, so 2x and 4x need no special case, and pitch does not change with speed.
- A side's sounds lean gently to its own speaker.
- One speaker button, always on screen, remembered; on at first open; no slider. Overall
  level about a third of full. Pause silences everything; a hidden tab is silent. A twin
  stamp makes one sound. The win is a flourish of a second or two and match sounds stop
  after it.

### Determinism ([determinism](issues/17-determinism.md))

- Same map, seed and release give the identical match on any device or browser. No promise
  across releases.
- A match is counted in steps, never seconds. Only the match is promised, not how it is
  drawn or sounds; effects and sound may use chance of their own.
- Every Play is a fresh seed chosen by the runner. The last seed is kept in memory only.
- Forbidden inside the engine, parts and modes, enforced by a lint rule on those folders:
  the threaded Box2D build; `Math.random`; the clock, dates and the frame rate; `Math.sin`,
  `cos`, `pow` and the like; any walk whose order is not fixed.
- A **fingerprint** covers the whole engine state (every body, marble, shot, pool and the
  generator), taken every few hundred steps and at the end with the ranking.

### Performance ([bar](issues/05-performance-bar.md), [bake-off](issues/06-engine-bake-off.md), [guard](issues/18-performance-guard.md))

- The bar: the stress map holds 30 frames a second in Safari in Low Power Mode on the kids'
  Air, and 60 plugged in, at 1x, 2x and 4x.
- When a map is too heavy, things give in this order: sound thins out, then sim speed, then
  frames. Controls stay responsive throughout. This is a priority order, not a promise never
  to drop a frame.
- The **stress map**: one real map file plus a seed in the repo, at the caps. It feeds the
  tripwire and the bench.
- The **tripwire**: CI times the headless runner on the stress map in Chromium and WebKit
  and fails at about 2x a figure recorded for the CI machine. A required check. The figure
  may be raised only in the same change and with a stated reason.
- The **bench**: the real engine and renderer, the heaviest theme, sound on. Runs the stress
  map, prints a copyable results block, and reports Play to first moving frame.
- The **Air check** is Ed's, about ten minutes: Low Power Mode at 1x, 2x and 4x for 60
  seconds each plus a 5-minute soak at 1x, then plugged in at 1x. Marks are margins and a
  missed one is Ed's call each time; nothing here blocks a release by rule.

| | Mark |
| --- | --- |
| Low Power Mode, frames | 99% within 40 ms |
| Low Power Mode, sim time lost | none at 1x and 2x; under 3% at 4x |
| Plugged in, frames | 99% within 20 ms |
| Step time, mean | under 5 ms |
| Play to first moving frame | under 300 ms |

- Every Air run is a dated entry in a committed log beside the bench: the results block and
  the commit.
- Nothing is measured from real play.

### Balance harness ([harness](issues/22-balance-and-fairness-harness.md))

- A thin loop over the headless runner: one map over a list of seeds, collecting rankings.
- In CI: the three starters, 200 fixed seeds each. Fails if either side wins more than 60%
  on any starter or more than 5% of a starter's matches stall.
- By hand: a command taking any map and a seed count, printing side A, side B, tie and
  stall, the shortest, middle and longest match, and the same with the builds swapped across
  the arena.
- A **stall** is a match that reaches the step cap: 10 minutes of steps at 1x. The cap lives
  in the harness only.
- A child's lopsided map is never judged and the app shows no fairness figure.

### Domain language

The app gets a `CONTEXT.md` (and a line in the context map) with the terms the tickets
settled: mode, side, contestant, board, ranking; pool, collector, doubler, marble value, shot
value, part limit, part setting, stops shots; engine, part kind, shared parts box, layer,
moment, snapshot, runner, rules object, mode layer, view, retire; tray, arm, stamp, ring,
mirror link, twin, build, run; starter, shelf, own map, wiggle, shake; theme, side colour,
neighbour rule, theme contract, page furniture, damage stage, effect entry, theme checks,
pass mark, the sheet; sound list, recording, made sound, ceiling, sound board; match, seed,
fingerprint, release; map, format number, upgrade step, map file; stress map, tripwire,
bench, Air check. Say "theme", never "look".

### Decisions to record as ADRs

- The stack: Box2D with shots in our own code, WebGL2, main thread, and the bar as measured.
- The engine and mode seam, with the pieces kept inside the app.
- The determinism promise and what it forbids.
- Four code-drawn themes with colour-alone sides, and the theme contract and its checks.
- Recordings copied in and played through boing's own sound layer.
- Maps on the device behind a shelf interface, with upgrade steps and map files.

## Testing Decisions

A good test here checks what a child or Ed could observe: a ranking, a moment, a part on the
arena, a shake, a saved map. It does not reach into Box2D, the swept-circle grid or the
renderer's buffers, and it survives a rewrite of any of those.

**Seam 1: the headless runner (the main seam).** A map and a seed in; moments, fingerprints
and a ranking out. Everything about the match is tested here and nowhere lower:

- Rules, as small hand-built maps: a collected marble raises its own side's pool; a doubled
  marble comes back from its own dropper one value up and replaces the next fresh one; shot
  sizes drawn from a pool; shots pass their own side, hurt the first enemy thing and carry
  on with what is left; opposing shots cancel; stops shots bounces both sides and takes no
  damage; stuck marbles fade; caps hold and extra shots wait; last core broken ends the
  match with the right ranking; both last cores on one step is a tie.
- Determinism: the same map and seed twice give equal fingerprints; the same match in
  Chromium and WebKit gives equal fingerprints.
- The balance check on the three starters.
- The tripwire on the stress map.
- Map loading: upgrade steps, the starters and the stress map still load, broken twins,
  lowered limits, files over the caps.

**Seam 2: the whole frontend, through the UI** (iwft, with a fake shelf store injected and a
fixed seed). Used for state a child reaches through the screen: arm and stamp, the ring,
move, undo, clear-all, limits and their dots, the mirror link and twins, build to run and
back, the blocked Play and the wiggles, the shelf (open, new, bin, full, self-saving,
reopening), map files in and out, the pickers and the neighbour rule, mute. The canvas is
read through a small test hook that reports the snapshot, not by comparing screenshots.

**Seam 3: the theme checks.** Baked pictures in; tell-apart measurements and a completeness
list out. This is both a test seam and a shipped merge check: sides, marble values and parts
against the backdrop for every theme in all 20 pairs at the Air's size; every part kind in
every state and every moment with an effect entry and a sound in every theme. Pass marks are
calibrated so red against pink fails and orange against teal passes, recorded in the repo and
changed only on purpose. The colour-blind run is a committed report, not a blocker, except
that orange and teal must pass it in every theme.

**Sound** is tested behind its layer with a fake output: which sound a moment asks for,
ceilings dropping extras, the always-play three, mute, pause and a hidden tab. Nothing tests
what a sound is like; that is the sound board and ears.

**Not automated:** frame rate on the Air, dragging feel on the stress map, cold load, whether
a drawing is ugly, whether a sound is right, whether a six-year-old can use any of it.

**Prior art in the repo:** fleet (a seeded canvas game with themes, a pure game module with
unit tests beside it, a board test hook, and iwft files for play, themes and sound) and boop
(saved state and persistence behind an interface, an attribution file for shipped audio). The
split follows the repo's habit: iwft for state through the UI, unit tests below, and no more
tests than the behaviour needs.

## Out of Scope

- Any mode other than core destruction. Territory Wars, Multiply or Release and races shape
  the seam and are not built. Economy-style modes do not shape it at all.
- More than two sides on screen, a steered camera, a mode picker.
- A clock, overtime or draws. The harness's stall counts are the evidence for whether one is
  needed later.
- Full screen mode and music ([ticket 15](issues/15-full-screen-mode-and-music.md)), left
  for a follow up after the first release.
- "Watch that again" and sharing a match. Sharing a map by link: a follow-on slice; nothing
  beyond whole numbers, the format number and nothing personal is designed in now.
- A public gallery, accounts, sync, moderation, networked multiplayer.
- Destroyable cannons, more cannon firing styles, more shot kinds, stops shots on the
  spinner, bonus marbles, children changing the tuning numbers.
- Growing the tray past ten parts.
- A volume slider, a sound per bounce, value you can hear.
- A tutorial or guided first build.
- Reporting any figures from real play.
- Any theme beyond the four; earned or locked themes.

## Further Notes

**Open risks. No child has used the editor** ([ticket 21](issues/21-watch-the-kids-use-the-editor.md)
was closed without being done, on Ed's call). Watch for these on the real build; each has a
known fallback that should stay cheap to reach:

- A six-year-old cannot press, hold and drag on the trackpad: moving gains a tap-then-tap
  way (tap the part, tap where it goes).
- They do not read a twin as the same part: starters show the link more plainly, or ship
  unlinked.
- They cannot find or understand the setting in the ring: parts stay at their defaults and
  no rule changes.

**Other things nobody has checked:**

- No match has been played. Every rules number, the 60% and 5% harness marks, the six-map
  shelf and the one-minute first match are starting values.
- No theme pass mark exists yet. Whether one set of marks can fail red against pink and pass
  all 20 pairs in all four themes is unknown; pixels and neon are the likeliest to need
  redrawing. Whether three damage stages read on a block at the Air's size is unknown.
- Nobody has heard anything. Whether button-sounds suits the toy, and what sound costs on
  the Air, are unknown. The iPhone's silent switch may silence boing entirely.
- The bake-off's longest run was 60 seconds and saw rare very long single steps; the 5-minute
  soak in the Air check is what answers that. The iPhone was never measured.
- The bake-off's stress scene used prototype parts. The first Air check on the real stress
  map is the first real measurement of what ships.
- Safari's storage behaviour was read from WebKit's source, not tried: the window may be 7
  or 30 days, and the Dock exemption rests on a WebKit engineer's comment.
- The arena's grid size is not fixed; it is the build's call.

**Suggested build order** (the tickets are a separate step):

1. The app shell from the starter, and the engine, shared parts, core destruction and
   headless runner, with the lint rule and the determinism checks from the start.
2. The on-screen runner and toy box, enough to watch a match.
3. The stress map, tripwire and bench, then Ed's first Air check. Do this before the editor,
   so a miss is found early.
4. The editor, then the shelf, map format and map files.
5. Kid-proofing and the three starters (the plain one first), then the balance harness in CI.
6. Sound on toy box, with the sound board.
7. The theme checks and the sheet, on toy box, before any second theme.
8. Cardboard and paper, neon, pixels: one ticket each, done when the checks pass and Ed and
   the kids have signed off its sounds by ear.

**Launch does not wait for all four themes.** boing goes live on toy box once the theme
checks are in; the other three themes follow after launch (Ed, 2026-12-15). Build tickets are
23 to 49 in [issues/](issues/).

**Human steps:**

- Creating the Fly app, the Cloudflare record and the certificate.
- **Add boing to the Air's Dock before the kids start building.** Safari wipes a site's
  saved data after a week of Safari use without a visit; a Dock app is exempt. The Dock copy
  starts with an empty shelf, so maps built in a tab beforehand do not come across.
- The Air check before launch, and the bench once on the iPhone for the record.
- Signing off each theme's sounds by ear with the kids.

**The hub card** announcing boing goes to main on its own, outside any epic branch.

**Prototypes and research** (evidence, not designs to port; all off main):

- Editor prototype: branch `core-clash-editor-prototype`, and the private artifact linked
  from [ticket 10](issues/10-editor-for-six-year-olds.md). The chosen variant is "D - Tray
  and ring".
- Look prototype: branch `core-clash-look-prototype`, linked from
  [ticket 11](issues/11-name-and-look.md).
- Bake-off harness: branch `prototype/core-clash-bake-off`, with its brief and the script
  that serves a page to another device and collects results.
- Research notes are under `research/` beside this spec. Most are committed; the Safari
  storage findings are a local file only. The tickets' answers carry what matters from them.

**Originality.** The mechanics are inspired by MIKAN-style marble simulations. The name, art,
maps and sounds are boing's own. Do not recreate a specific video or map.
