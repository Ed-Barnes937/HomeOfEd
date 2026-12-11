# Core Clash handoff brief

Dec 10, 2026 · @Ed

## The concept

Core Clash is a build-your-own marble battle for kids. A child places parts on a two-sided arena, presses Run, and watches two teams' cannons fire at each other until one side's core breaks.

The idea comes from the "core destruction" videos on the YouTube channel MIKAN, such as [Core Destruction - Crane Game](https://youtu.be/E_Y_8DXCIRs). Those are rendered offline and only watched. Core Clash lets the viewer build the map and run it live in a browser. The mechanics are the inspiration; the name, art and maps need to be our own.

A throwaway prototype exists: [Core clash builder](https://claude.ai/artifact/E9ghqJY5RFswSnEKTeXNFT). It showed three things:

- Live 2D physics for this kind of game runs fine in a browser with an off-the-shelf engine.
- A simple place, drag and mirror editor is enough to build a working map in under a minute.
- The same code worked by touch on a phone, although the controls were too small.

The main target is a laptop. Touch screens must work in the final product.

## How the prototype plays

Marbles earn shots, and shots break the other side. The loop runs like this:

1. Each dropper releases a marble for its team about every 0.7 seconds.
2. Marbles fall under gravity through pegs, spinners and walls.
3. A marble that passes a double gate doubles its value, once per gate, up to 64.
4. A marble that lands in a score cup adds its value to its team's shot pool. A marble that falls off the bottom is lost.
5. Each cannon fires one shot per point in the pool, sweeping about 11 degrees either side of its aim.
6. A shot damages the first enemy block or core it hits. Opposing shots cancel each other.
7. Breaking a block earns the attacker one bonus marble from its own droppers.
8. A side loses when all its cores are gone. At 3:00 the side with the larger share of core health left wins.

The left half of the arena belongs to one team (Sun, orange) and the right half to the other (Mint, teal). A part's team comes from which half it sits in.

### The nine parts

| Part | Team or neutral | What it does | Editor options |
| --- | --- | --- | --- |
| Core | Team | 20 hit points. The thing to protect. | Move |
| Block | Team | Shield with 3 hit points. Snaps to a 40-unit grid. | Move, paint by dragging |
| Cannon | Team | Fires the team's shots. Cannot be destroyed. | Move, turn |
| Dropper | Team | Releases marbles, including bonus marbles. | Move |
| Score cup | Neutral | Turns a marble into shots for the marble's team. | Move, turn |
| Double gate | Neutral | Doubles a marble's value. | Move, turn |
| Peg | Neutral | Bounces marbles. | Move |
| Spinner | Neutral | Rotating bar that flings marbles. | Move, resize |
| Wall | Neutral | Guides marbles and bounces shots. | Move, turn, resize |

### Two layers

Marbles and shots live on separate collision layers, which is what lets a marble run and a battlefield overlap on one screen.

- Marble layer: marbles, pegs, spinners, cups, gates, walls.
- Battle layer: shots, enemy blocks, enemy cores, enemy shots, walls.

Walls are the only part on both layers. Shots pass through their own team's blocks and cores.

### Numbers used

The simulation runs at 60 steps per second in a 1200 by 720 unit arena.

| Setting | Value |
| --- | --- |
| Core hit points | 20 |
| Block hit points | 3 |
| Marble interval per dropper | 40 steps |
| Bonus marble release | 1 every 6 steps |
| Minimum gap between a cannon's shots | 5 steps |
| Shot speed | 9 units per step, held constant |
| Shot lifetime | 420 steps (7 seconds) |
| Time limit | 180 seconds |
| Caps | 500 parts, 260 marbles, 500 shots |

### The editor

- Pick a part and click to place it. Drag across the arena to paint blocks. Drag any part to move it.
- Parts snap to a 20-unit grid, blocks to a 40-unit grid.
- Mirror mode places a linked twin on the other side. Moving, turning, resizing or deleting one changes both.
- Turn works in 15-degree steps. Resize changes length by 40 units, from 40 to 480.
- Undo keeps 120 steps. Starter map and Clear all can both be undone.
- Run speed is 1x, 2x or 4x.
- The map saves itself in the browser's local storage.

## How the prototype is built

The prototype is one HTML file of about 450 lines: plain JavaScript, a 2D canvas, and Matter.js 0.19.0 for physics. It has no build step and no server.

- **Map data.** A map is a flat array of parts: `{ id, type, x, y, a, len, pair }`. `a` is the angle, `len` the length of walls and spinners, `pair` the id of the mirrored twin.
- **Simulation.** Pressing Run builds a fresh physics world from the parts array. The editor never touches physics objects.
- **Stepping.** The sim advances in fixed 1/60 second steps. Speed 2x and 4x run more steps per frame.
- **Gravity.** Engine gravity is off. Marbles get a downward force each step, so shots fly straight.
- **Rendering.** One draw function per part type, shared by the editor, the run view and the tray icons.
- **Input.** Pointer events cover mouse and touch through one code path.
- **Test hook.** `window.__cc` exposes `run()`, `stop()`, `ff(steps)` and `parts()`. A headless browser can play a whole match at full machine speed with `ff`.

### Worth keeping

- The parts array as the single source of truth, with the sim rebuilt on each run.
- The two collision layers.
- Mirror pairing through a `pair` id.
- Fixed-step simulation, separate from rendering.
- A fast-forward hook for automated balance and fairness tests.

### Worth replacing

- Everything in one file. Split into simulation, editor and rendering modules.
- `Math.random` for marble spawn jitter. A seeded generator would make every run repeatable, which replays and shared maps need.
- The spinner, a static body turned by hand each step. It works but flings marbles weakly.
- Side-panel buttons for turn, resize and delete. On-canvas handles would suit touch better.
- Constants hard-coded at the top of the file. Move them into a tunable rules object.

## What testing showed

The prototype was tested in headless Chromium with Playwright on 10 December 2026, then tried by hand on a phone.

- **Editor.** Placing, mirroring, turning, resizing and undo all behaved correctly.
- **Stability.** Full matches on the starter map ran to a result with no script errors.
- **Match length.** 14 recorded matches lasted 103 to 177 seconds at normal speed, most between 120 and 145.
- **Fairness.** Mint won 9 of those 14 and Sun won 5. That is too few matches to say whether one side has an edge.
- **Phone.** It ran and responded to touch on a phone. The interface was too small because it was laid out for a laptop.

### Known limits

- Touch has only had one informal try, on one phone. Tablets and school Chromebooks are untested.
- Touch users get no placement preview, because the preview follows a mouse pointer.
- Maps save in one browser only. There is no sharing, export or account.
- Cannons cannot be destroyed and there is no sound.
- Balance is rough. A map with no cups or no cannons just runs out the clock.
- The caps on marbles and shots are guesses. Performance with large maps on slow devices is unmeasured.
- Runs are not repeatable, so a match cannot be replayed.

## Suggested next steps

The order below puts the cheapest, most enabling work first. Each step leaves something playable.

1. **Set up a real project.** A small TypeScript app with a bundler such as Vite. Port the prototype into separate simulation, editor and rendering modules. Keep the fast-forward test and run it in CI.
2. **Make runs repeatable.** Add a seeded random generator and keep the fixed step. Then the same map and seed always give the same match, which unlocks replays, shared maps and reliable balance tests.
3. **Measure fairness.** Run a few hundred seeded matches on a mirrored map. If one side wins clearly more than half, find the ordering bug before building on top of it.
4. **Rework the editor for touch.** Larger targets, a bottom tray on narrow screens, on-canvas handles for turn, resize and delete, and a placement preview that works without hover. Consider pan and pinch zoom.
5. **Test on real devices.** A mid-range tablet and a school Chromebook. Tune the caps from measurements, and decide whether Matter.js is fast enough or whether Planck or Rapier is needed.
6. **Deepen the game.** More parts (bumpers, splitters, bigger multipliers, destroyable cannons), a sudden-death rule in place of the plain time limit, and sound.
7. **Make it kid-proof.** Several starter templates, a guided first build, and clear messages when a map cannot work, such as a side with no cups.
8. **Add sharing.** Start with a map encoded into a link or short code, which needs no accounts. A public gallery comes later, with moderation and child-privacy rules.

## Open decisions

These shape the build and are cheaper to settle before the code grows.

- [ ] **Age range.** A six-year-old and a twelve-year-old need different editors and different amounts of text.
- [ ] **Who builds which side.** One child builds both sides, or two children each build their own and then play each other.
- [ ] **Number of teams.** Two only, or three and four as well. More teams means dropping the left and right split.
- [ ] **Sharing.** None, share by link, or a public gallery. A gallery brings accounts, moderation and child-privacy duties.
- [ ] **Where it lives.** A standalone site, or part of an existing product.
- [ ] **Name and look.** "Core Clash", Sun and Mint are placeholders from the prototype.

## Starting prompt for Claude Code

To begin, make an empty project folder, save the prototype's HTML into it as `prototype/core-clash-prototype.html`, save this brief beside it as `docs/brief.md`, and paste the prompt below. Edit the bracketed parts first.

```text
I'm building Core Clash, a build-your-own marble battle web app for kids.
Read docs/brief.md for the concept, rules and prototype findings, and
prototype/core-clash-prototype.html for the working throwaway prototype.

Goal for this session: port the prototype into a proper project without
changing how it plays.

- TypeScript with Vite. No framework unless you can argue for one.
- Separate modules for simulation, editor and rendering. The simulation
  must run without a DOM so it can be tested in Node.
- Keep the map format: an array of { id, type, x, y, a, len, pair }.
- Replace Math.random with a seeded generator, so a map plus a seed always
  gives the same match.
- Move the game constants into one rules object.
- Add a test that fast-forwards 200 seeded matches on the starter map and
  reports match length and the win split between the two sides.

Laptop is the main target, but pointer input must keep working for touch.
Decisions so far: [age range], [who builds which side], [sharing].

Before writing code, show me your plan and the file layout, and tell me
anything in the brief that looks wrong or underspecified.
```

The brief can be exported from this doc as Markdown.
