# 25 - Watch it on screen

**What to build:** The same hand-built map plays in the browser. The on-screen runner owns the clock: a fixed
60 Hz step, a step budget per frame of 0.6 of the frame interval, and interpolation so the
match looks right at 30 and at 60 frames a second. A WebGL2 instanced renderer on the main
thread draws the snapshot through a view, in toy box: a backdrop, the dropper, peg and wall,
and a marble. Sprites are baked, so later tickets can rebake per side colour.

**Blocked by:** 24 (A marble falls, headless)

**Status:** ready-for-agent

- [ ] Opening boing shows marbles falling through pegs in the toy box theme
- [ ] The runner steps at a fixed 60 Hz whatever the frame rate, and when stepping cannot keep up, sim speed gives way before frames do
- [ ] Only the runner reads time; the engine is unchanged by this ticket except where the snapshot needs it
- [ ] Drawing goes through a view (the whole arena for now)
- [ ] The renderer can draw without smoothing and can blend additively, proven by a small test or fixture, ready for pixels and neon
- [ ] A test hook reports the current snapshot so whole-frontend tests can read the arena without comparing screenshots (prior art: fleet's board test hook)
- [ ] An iwft test loads the page with a fixed seed and sees marbles appear and move
