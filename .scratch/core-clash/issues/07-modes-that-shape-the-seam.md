# Which future modes shape the engine seam

Type: grilling
Status: resolved
Blocked by: 01

## Question

Which two or three MIKAN-style modes, beyond core destruction, do we name as the ones the engine must be able to host later? For each, what does it need that core destruction does not (more teams, territory, races, different win rules, different parts)?

## Answer

Grilled with Ed, 2026-12-11.

**The named modes.** The engine seam is sized against three future modes,
designed for and not built: **Territory Wars**, **Multiply or Release** (as a
last-one-standing free-for-all) and **races**. Economy-style modes (gold and
shop battles, unit and defence battles, growth battles) are left out for now;
the seam is not sized against them.

**What each needs that core destruction does not.**

| Mode | Needs |
| --- | --- |
| Territory Wars | More than two sides. A **board**: one grid whose cells the mode owns and recolours, not thousands of tile parts. So a mode must be able to keep and draw its own state. A side is out when its base is destroyed. |
| Multiply or Release | More than two sides, with a side eliminated mid-match while the match carries on. The result is an elimination order. |
| Races | No combat. Marbles as individual **contestants** with finishing positions. Mode-supplied parts (checkpoints, finish line). A world larger than the viewport, with a camera the mode steers. |

**Seam requirements that follow.**

- **Sides.** The seam allows N sides, capped around 8. The first release
  ships 2 (the default: built for Ed's kids on one laptop), but the app will
  later be open to others.
- **Modes bring parts.** A mode is more than a win rule over a fixed parts
  box: it can add parts to a registry.
- **Marble identity.** Every marble carries a stable identity in the data
  model from the first release. Using it is the mode's choice (races do, core
  destruction does not).
- **Contestants are separate from sides.** A marble may belong to a side, be
  an individual contestant, or both.
- **Mode-owned state.** A mode can hold state of its own and draw it (the
  territory board).
- **Camera.** The world may be larger than the viewport and the mode can steer
  the camera. The first release ships a fixed camera.
- **Result.** Every mode reports a **ranking** of sides or contestants;
  the winner is first place.
- **Performance.** The existing performance bar is the budget every future
  mode must fit inside. It is not stretched, and the bake-off is not re-run,
  for modes that are not built.
- **No live input.** Once a run starts there is no player input beyond pause
  and speed, in any mode. Runs stay repeatable from a seed.

**Terms** (for the app's `CONTEXT.md` once the app exists): **mode**, **side**,
**contestant**, **board**, **ranking**.
