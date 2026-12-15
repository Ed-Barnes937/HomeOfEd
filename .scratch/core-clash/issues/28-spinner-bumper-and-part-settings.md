# 28 - Spinner, bumper and part settings

**What to build:** The parts box reaches ten. The spinner and the bumper join the shared parts, and a part
kind can declare settings with defaults. Two ship: "stops shots" (on by default for the wall,
off by default for cannon, peg and bumper) and spinner direction.

**Blocked by:** 27 (Cannons, shots and the win)

**Status:** ready-for-agent

- [x] Spinner and bumper exist as part kinds and behave on the marble layer; the bumper emits its "boing" moment
- [x] A part kind declares its settings and defaults; the mode exposes them through the seam
- [x] A part that stops shots is on the shot layer, bounces both sides' shots and takes no damage; with it off, shots pass through
- [x] The spinner has a direction setting and does not offer stops shots
- [ ] Toy box draws both parts, and draws a part that stops shots visibly differently
- [x] Tested through the headless runner
