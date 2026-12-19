# 03: A full planet flashes

**Status:** built on `fleet-difficulty`, uncommitted (2026-12-19)

**What to build:** A planet of yours that has reached capacity flashes until it
drops below it, as a nudge to send from it (spec decision 6). Only your planets;
never the foe's or neutrals. Capacity and growth do not change. With reduced
motion it shows a still form instead. It goes through the theme (ADR 0114), in
every built theme and the fixture themes, and the theme rule tests cover it.

- [ ] Unit: the look handed to the theme marks a full planet of yours, and not
      a foe planet at capacity or a planet below it
- [ ] Theme rule test: every built theme draws a full planet differently from a
      planet that is not full, in motion and in the still form
- [ ] A real-GPU screenshot of a full planet in each built theme (`scripts/gpu-shots*.mjs`)
- [ ] lint, typecheck, tests green
