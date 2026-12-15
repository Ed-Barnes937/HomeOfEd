# Core Clash - wayfinder map

Label: wayfinder:map

## Destination

A spec (`.scratch/core-clash/spec.md`) plus build tickets for a first playable
release of a build-your-own marble battle app for kids aged 6 and up: a
touch-capable editor, kid-proofing, and the core destruction mode, on an engine
with a seam that later modes can plug into. The map decides; the build is a
separate hand-off to an orchestrator.

## Notes

- The app is **boing** (`apps/boing`, `boing.homeofed.com`). "Core Clash" is only
  the label of this effort and its folder.
- Inspiration: MIKAN-style marble simulations on YouTube. Mechanics inspire;
  name, art and maps must be our own. Do not recreate a specific video or map.
- The handoff brief (`research/handoff-brief.md`, local) and its prototype are
  evidence that the idea works, not a design to port. Consider everything anew.
- Performance is a first-class goal. Reference machine: the kids' shared
  MacBook Air, in Safari, often on battery in Low Power Mode (30 frames a
  second). No perf shortcuts; weigh quality, robustness and maintainability
  over development cost.
- Players: one shared laptop, either child builds either side, mirror mode for
  solo play. Icon-first so a six-year-old is not blocked by text. Laptop is the
  main target; touch must work.
- Modes: only core destruction ships. The engine seam is sized against two or
  three named future MIKAN-style modes, which are designed for but not built.
- Home: a new stateless app under `apps/` from `templates/starter`
  (docs/how-to/adding-an-app.md). Apps are play-first toys.
- Look: four themes ship (toy box, neon, cardboard and paper, pixels), all
  drawn in code. Sides are told apart by colour alone, picked from eight on the
  device. Say "theme", not "look".
- Sound: effects only, through boing's own sound layer with one mute. Recorded
  clicks for the editor, code-made sounds for the match, one fixed sound list
  per theme. No music: full screen and its music wait for a follow up after
  the first release (see Out of scope).
- Skills: `grilling` and `domain-modeling` for grilling tickets, `research`,
  `prototype`, `codebase-design` for the engine seam. Keep grill questions short.
- Research findings land in `.scratch/core-clash/research/<name>.md` (local,
  not committed), linked from the ticket's answer.

## Decisions so far

<!-- one line per resolved ticket: gist + link -->

- [Browser 2D physics engine options](issues/02-browser-physics-engines.md): four go to the bake-off (Box2D v3 WASM, Rapier, a purpose-built circle solver, Matter.js as control); Box2D was fastest in a desktop Node harness and Matter lets fast shots tunnel, but nothing is measured on the Air yet.

- [MIKAN-style simulation prior art](issues/01-mikan-style-prior-art.md): seven format families share one skeleton (colour sides, a marble chance mechanism feeding a counter, cannons, a destructible core, a swappable win rule); peak counts and the finer rules could not be sourced without watching, so Ed's viewing fills those in.

- [Kid-friendly physics builder prior art](issues/04-kid-physics-builders-prior-art.md): offer tap-then-tap placing as well as drag, borrow Mario Maker's undo, eraser and trial-run loop, show problems without text; linked-twin mirroring and trackpad dragging at age six have no evidence, so the prototype must test them.

- [Rendering and threading options on old hardware](issues/03-rendering-and-threading.md): three architectures go to the bake-off (main-thread Canvas 2D, worker sim plus WebGL2, all-in-worker OffscreenCanvas); no public numbers exist for Intel integrated graphics, so only measurement on the Air decides.
- [The performance bar and stress scene](issues/05-performance-bar.md): a game-shaped stress scene peaking near 300 marbles, 1,500 shots and 500 parts must hold 60 fps at 1x on the Air (2x a target, 4x Ed's call); when a map is too heavy, controls come first, then smooth frames, then sim speed; Ed's iPhone 15 is the second test device.
- [Which future modes shape the engine seam](issues/07-modes-that-shape-the-seam.md): Territory Wars, Multiply or Release (last one standing) and races; so the seam allows up to 8 sides (2 ship), modes that bring parts and their own state, marble identity with contestants separate from sides, a steerable camera, a ranking as the result, no live input, and the same performance bar.
- [Core destruction rules, anew](issues/08-core-destruction-rules.md): marbles feed a shared pool per side and cannons fire shots sized 1 to 8 from it; a doubler sends a marble back to its dropper brighter; last core broken loses, with no clock or overtime; ten parts with limits per kind and a settings menu per part, a seven-line list of what a six-year-old must read by watching, and starting numbers.
- [The editor for six-year-olds](issues/10-editor-for-six-year-olds.md): parts come from a tray on the left that you tap and then stamp; a placed part opens a ring of step buttons (turn, resize, setting, bin) and only moving needs a drag; a mirror link on the centre line, on by default, makes linked twins; nothing moves while building, then play, pause and reset; chosen on Ed's own look, no child has tried it yet.
- [Name and look](issues/11-name-and-look.md): the app is boing; four themes ship (toy box, neon, cardboard and paper, pixels), built on toy box first, all drawn in code; a side is a colour with no name or mark, picked from eight on the device with close pairs blocked; every theme is checked automatically against every allowed pair.
- [NCS music: what the licence allows and how it could be streamed](issues/14-ncs-music-licence-and-streaming.md): NCS's free permission covers creators' videos and streams on platforms like YouTube, not an app or a game, and it has no API or stream; the routes left are a visible YouTube embed with adverts, a paid licence from NCS, or hosting clear-licence music ourselves; the NCS terms page was not read in full and needs one human look.
- [Sound](issues/13-sound.md): sound effects and no music; recorded clicks (button-sounds, copied in) for what a finger presses and code-made sounds for ten match moments, one fixed list that every theme supplies; a sound never changes with value; ceilings keep a busy match bearable and sound is the first thing to give under load; one mute button; the actual sounds are chosen by ear in the build.
- [Music we can host ourselves: what is there beyond NCS](issues/16-hostable-hype-music.md): only CC0 and CC BY music plainly may sit at a public address; chiptune is plentiful, club-style EDM under those licences is a small pool (TeknoAXE, Of Far Different Nature, Soft and Furious, Punch Deck), and most "free for creators" EDM bars games as NCS does; a shortlist of 20 is ready to listen to; nothing was heard and no licence page was read in full.
- [Engine bake-off on the Air](issues/06-engine-bake-off.md): Box2D v3 with shots in our own swept-circle code, drawn with WebGL2, all on the main thread; the Air runs Safari and is often in Low Power Mode, so the bar is 30 frames a second there and 60 plugged in, and the chosen stack holds both up to 4x; speed did not separate the engines, Box2D won on shapes and maturity; the iPhone was not measured.
- [The engine and mode seam](issues/09-engine-and-mode-seam.md): all inside `apps/boing`; a marble-battle engine that owns sides, marbles, shots, two fixed layers, the seed and the caps and hides Box2D; part kinds own their behaviour, one file each, with a shared box of five; a mode supplies parts, limits, tuning numbers, sides, its own state and the ranking; a separate runner owns the clock, on screen or headless; the outside only gets moments and a snapshot; the editor reads the mode through the seam.
- [Kid-proofing: starters, first build and maps that cannot work](issues/12-kid-proofing.md): boing opens on a plain starter that already works; three starters and an empty arena sit with up to six self-saving maps of the child's own on one picture shelf; no tutorial, only a tray wiggle for the part needed next; Play is blocked only for a side with no core, every other broken map runs; decided before any child has tried the editor.
- [Determinism: what boing promises about repeatable matches](issues/17-determinism.md): same map, seed and release give the same match on any device, checked in CI in two browsers by comparing fingerprints of the engine state; no promise across releases; every Play is a fresh seed; a match is counted in steps, never seconds; a lint rule bars the clock, `Math.random`, browser trig and the threaded Box2D build from the engine, parts and modes.
- [Performance guard: keeping the bar after launch](issues/18-performance-guard.md): a CI tripwire times the headless runner on a fixed stress map in two browsers and blocks a merge at about 2x a recorded figure; the real check is a hidden bench page in boing that Ed runs on the Air (about 10 minutes, with a 5-minute soak) before launch and when a part kind, theme or engine change lands; pass marks are margins and a missed one is Ed's call each time; runs are logged in the repo; nothing is measured from real play.
- [Map format and saving](issues/19-map-format-and-saving.md): a map is a format number, a mode and a list of parts in whole numbers of steps, twins as two entries pointing at each other; kept in localStorage behind a shelf interface, brought forward by upgrade steps, and a later release never silently deletes a child's work; Safari wipes a site's data after a week of Safari use without a visit, so Ed adds boing to the Air's Dock and a map can be saved to a file and loaded back; nothing was tried on a real Safari.
- [The theme contract and its checks](issues/20-theme-contract-and-checks.md): a theme supplies a backdrop, every part kind in every state (ghost, tray icon, three damage stages, stops shots), four marbles, one shot design at eight sizes, the mode layer, an effect entry and a sound per moment, and a restyle of the page furniture; checks on the baked pictures at the Air's size block a merge if sides, marble values or parts fail to tell apart in any of the 20 pairs, with marks calibrated from red against pink; the colour-blind run is a report; a new part lands in every theme at once; a hidden sheet page shows it all, and nothing waits for Ed's eye.
- [Balance and fairness harness](issues/22-balance-and-fairness-harness.md): a harness ships; CI plays the three starters over 200 fixed seeds each and fails if a side wins more than 60% or more than 5% stall; a by-hand command reports wins, ties, stalls, match length and swapped sides for any map; a stall is 10 minutes of steps at 1x, capped in the harness only; a child's lopsided map is never judged; every number is a starting mark, no match has been played yet.

## Not yet specified

- **Growing the parts box.** The tray shows all ten parts at once and is full.
  How it grows when parts are added (tabs, pages, something else) was left
  open on purpose.
- **Overtime and stalled matches.** The first release has no clock and no
  overtime. Whether matches stall often enough to need one, and what shape it
  takes, waits until there is something to play. The harness's stall counts
  and match lengths are the evidence for it.
- **Cannon firing styles.** One style ships, stored as a cannon setting. Which
  others to offer, and when, is open.
- **Sharing by link.** A follow-on slice. Sharing a map needs no promise;
  sharing a match is map plus seed within one release. Nothing more needs
  designing in now; the link's packing is this slice's job (estimates are on
  the map format ticket).
- **The spec and the build slices.** Written: [spec.md](spec.md) and build
  tickets 23 to 49 in [issues/](issues/). The build is a hand-off to an
  orchestrator.

## Out of scope

- A public gallery, accounts, moderation: brings child-privacy duties; not this
  effort.
- Building any mode other than core destruction (the seam is designed, the
  modes are not built).
- Networked multiplayer.
- [Full screen mode and music](issues/15-full-screen-mode-and-music.md): a
  second Play button for a full screen match with music. Ed left it for a
  follow up after the first release; sourcing music we may host turned out
  too complicated to settle now. The design so far is on the ticket.
- Economy-style modes (gold and shop, unit and defence, growth battles): the
  seam is not sized against them.
- [Watch the kids use the editor prototype](issues/21-watch-the-kids-use-the-editor.md):
  closed without being done; Ed chose not to hold the spec for it. Trackpad
  dragging, the mirror twin and the ring setting are untested with a child and
  go into the spec as open risks.
