# 32 - Play, pause, reset and speed

**What to build:** The build and run states. Nothing moves while building. Play starts a match from the
build with a fresh seed, Pause holds it, Play carries on, Reset brings the build back exactly
as it was. Speed buttons sit with the run controls. A finished match shows who won and returns
to the build by itself. The build is a hardcoded map until the editor arrives.

**Blocked by:** 25 (Watch it on screen), 27 (Cannons, shots and the win)

**Status:** ready-for-agent

- [ ] Play, pause, reset and 1x, 2x, 4x are icon-only buttons
- [ ] Every Play uses a fresh seed picked by the runner; the last seed is kept in memory only; tests pass their own
- [ ] A run is built from the parts and never writes back to them
- [ ] At 4x the step budget still protects frames
- [ ] When a side's last core breaks, the winning side is shown without words and the app returns to the build
- [ ] Tested as iwft through the UI with a fixed seed
