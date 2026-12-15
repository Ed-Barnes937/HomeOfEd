# The performance bar and stress scene

Type: grilling
Status: resolved
Blocked by: 01

## Question

What does 'no shortcuts on performance' mean as something we can measure on the reference Air? Decide the stress scene (how many marbles, shots and parts, at what run speeds, informed by the scale of the prior art) and the bar it must hold (frame rate, frame-time spikes, input latency while building, load time), plus what the game does when a map exceeds it.

## Answer

Grilled with Ed on 2026-12-11. Terms used below: the **reference Air** (2015
MacBook Air, Chrome, on mains, one tab), the **stress scene** (the fixed scene
every bake-off candidate runs), the **bar** (what the stress scene must hold).

**Stress scene**

- Game-shaped, seeded and scripted, no player input: droppers, pegs, spinners,
  cannons and blocks on two layers, climbing to a peak and holding it.
  Identical for every candidate. It follows the prototype's part behaviours and
  does not wait on the rules ticket.
- Scored peak: about 300 marbles, 1,500 shots, 500 parts.
- Unscored overload run: about 500 marbles and 3,000 or more shots, to learn
  where each engine breaks on the Air.
- Shots are judged by what a child sees: they fly, bounce off walls and hit the
  first thing in their path. How the engine achieves that is free (simple
  non-rigid-body shots are fair engineering, not a shortcut).

**The bar on the reference Air**

- 1x, hard: 60 fps, 95% of frames within 16.7 ms, 99% within 33 ms, none over
  50 ms, sim at full speed, held for a 5-minute run.
- 2x, target: same frame bar. A small sim slowdown is acceptable; Ed judges it
  from the numbers. Deliberately not a hard commitment.
- 4x: measured only. Whether it ships is Ed's go/no-go after the bake-off.
- Building: dragging a part on a 500-part map stays at 60 fps; Run to first
  moving frame under 300 ms; cold load to a usable editor under 3 seconds on
  home wifi. Ed called these reasonable; they are targets to measure against.

**When a map is too heavy: a priority order, not absolutes**

1. Controls stay responsive, even at the cost of sim speed.
2. Frames stay smooth.
3. The sim holds its speed.

A part budget in the editor (shown as icons) and marble and shot caps in the
sim (extra shots wait in the cannon's pool) keep maps inside the bar. Past
that, the sim slows before frames drop. Dropped frames are the last resort,
not a forbidden outcome: Ed asked that this not be recorded as "never drop a
frame", so later sessions keep room for pragmatic calls.

**iPhone 15 (Safari)**

- Ed's second test device, for performance, touch controls and small-screen
  feedback. Every bake-off candidate runs the stress scene there and its
  numbers are recorded beside the Air's.
- It informs the choice and has no separate pass mark (it is much faster than
  the Air). A candidate that does not run correctly in Safari is out.

**Protocol**

- The benchmark page reports its own results as a copyable block, so Ed runs
  it and pastes the numbers back.
