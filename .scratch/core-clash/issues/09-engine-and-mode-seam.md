# The engine and mode seam

Type: grilling
Status: resolved
Blocked by: 06, 07, 08

## Question

Where does the seam sit between the marble sim core and a mode's rules, and where does each side live (in the app, or a package under packages/)? What does a mode supply (parts, collision layers, scoring, win rules, rendering hooks) and what does the engine own (stepping, physics, seeding, caps)? Consult the codebase-design skill.

## Notes carried in

From the name and look session, 2026-12-12: four themes ship, and a theme
supplies the drawing for every part kind, so a mode that brings its own parts
must be drawn by every theme. Sprites are baked per theme and per side colour
(eight colours, picked on the device) and rebuilt when either changes. See
the name and look ticket's answer.

From the sound session, 2026-12-13: the match reports each moment on the
sound list (collected, doubled, fired, shots met, cracked, broke, bumper hit,
won) with its side and where it happened. Sound only listens and never feeds
back. If the sim runs in a worker the reports cross to the page each step. A
mode that brings its own parts brings their sounds, and every theme must
supply them. See the sound ticket's answer.

## Answer

Grilled with Ed over three rounds, 2026-12-15. Ed agreed every recommendation.

**Three pieces and a runner.** All inside `apps/boing`, as folders kept apart
by a lint rule (`engine/`, `parts/`, `modes/core-destruction/`, `themes/`,
`runner/`). Nothing goes to `packages/` until a second app wants it.

| Piece | Owns |
| --- | --- |
| **Engine** | A marble-battle engine, not a bare physics wrapper. Bodies, the two layers, "step once", the seed, sides (up to 8), marbles (identity, value, the dropper each started from), shots and every shot rule, marble housekeeping, the caps, the list of moments, the snapshot to draw. Box2D is hidden inside it. |
| **Part kind** | One file: shape, layer, settings, what it does on contact and each step, whether it can be hurt and its health, the moments it emits. |
| **Mode** | A parts list (shared parts it takes, plus its own), part limits, a rules object of tuning numbers, which side a part belongs to, mode state, who is out, the ranking, and optionally a camera view. |
| **Runner** | The clock: the fixed 60 Hz step, the per-frame budget, speed, pause, interpolation. Two ship: on screen and headless. |

**The engine**

- Knows no part by name. Parts and modes speak only the engine's own words
  (shapes, layers, "push this", "remove that"); neither touches Box2D.
- Two fixed layers for every mode: what marbles touch and what shots touch. A
  part says which it is on, and a setting can flip it ("stops shots").
- Shot rules are the engine's: pass own side, hurt the first enemy thing,
  carry on with what is left, cancel when shots meet. A part only says "I can
  be hurt, with this much health" and hears "you were hit" and "you broke".
  New shot kinds are added in the engine, not by modes.
- Marble housekeeping is the engine's (lost off the bottom, fade when stuck),
  with the numbers set by the mode.
- Enforces the caps (300 marbles, 1,500 shots, 500 parts) for every mode; a
  mode may only set lower ones. Part limits per kind are the mode's.
- "Retire this side" is an engine call the mode makes; the mode decides what
  happens to an out side's parts, marbles and shots.

**Parts**

- A shared parts box sits beside the engine: peg, wall, spinner, bumper,
  dropper. Core destruction adds core, block, cannon, collector, doubler. A
  mode may leave shared parts out.
- Parts own their behaviour, so adding a part is one file and the mode stays
  small.

**The mode**

- One function gives a part's side from where it sits. The engine never looks
  at the centre line; the editor asks the mode the same question.
- Says each step who is out, and at the end the ranking.
- One rules object of tuning numbers per mode, handed over at setup and not
  saved in the map. Maps hold parts and settings, so a retune reaches every
  saved map.
- Camera: one optional function returning a view each step. Core destruction
  does not supply it and gets the whole arena. Themes draw through a view from
  the first release.
- The editor reads parts, limits, settings and sides from the mode through
  the seam from the first release. It is the seam's second user until a
  second mode exists. No mode picker is shown.

**What leaves the engine**

- Each step: one read-only list of **moments** (each with side and place) and
  a snapshot to draw. Sound and visual effects only listen. Nothing outside
  reaches back in.
- A part that brings a new moment adds it to the list, and every theme owes
  it a sound.

**Drawing**

- Each theme holds a drawing for every part kind by name. A part kind missing
  from any theme fails a check. No default drawing.
- A mode gets one draw layer under the parts for its own state, drawn by the
  theme. Core destruction's is empty.

**Headless, a hard rule.** Engine plus mode run with no canvas and no sound,
as fast as the processor allows, from a map and a seed to a ranking. The
balance harness, the tests and the performance guard stand on it.

**Not decided here:** exact type signatures (the build's job), the map file
([Map format and saving](19-map-format-and-saving.md)), what a theme must
supply in full and how it is checked
([The theme contract and its checks](20-theme-contract-and-checks.md)).

**Terms** (for the app's `CONTEXT.md` once the app exists): **engine**,
**part kind**, **shared parts box**, **layer** (marble layer, shot layer),
**moment**, **snapshot**, **runner**, **rules object**, **mode layer**,
**view**, **retire** (a side).
