# Engine bake-off on the Air

Type: prototype
Status: claimed
Blocked by: 02, 03, 05

## Question

Which physics engine and rendering approach meets the performance bar on the reference Air? Build throwaway benchmark pages that run the stress scene on the shortlisted engines and renderers, have Ed run them on the Air in Chrome and on his iPhone 15 in Safari (see the performance bar ticket), and pick from the measurements.

## Working notes (ticket still open, 2026-12-11)

The harness is built at `.scratch/core-clash/bake-off/` (local, git-ignored;
`BRIEF.md` there is the contract and as-built notes). Run it with
`npm run build && npm run preview` (port 5199). All 29 combinations checked
clean in headless Chrome on an M3 Pro. Nothing is measured on the Air or the
iPhone yet, so nothing is decided.

M3 Pro figures, scored peak (300 marbles, 1,500 shots), whole step, mean ms:

| Engine | Shots in the engine | Shots in our own swept-circle code | Marble escapes |
| --- | --- | --- | --- |
| Circle solver | n/a | 0.37 | 0 |
| Box2D v3 (threaded) | 1.24 | 0.42 | 0 |
| Box2D v3 | 1.28 | 0.44 | 0 |
| Rapier | 5.86 | 0.50 | 0 |
| Rapier deterministic | 6.10 | 0.55 | 0 |
| Matter.js | 1.75 (12,875 shots tunnelled) | 0.62 | 28 |

- Our own shot code costs about 0.26 ms and cannot tunnel; with it the engines
  sit within 0.3 ms of each other.
- Box2D readback is solved on the stock build (events read from WASM memory,
  0.02 ms). Threads do not help it. SIMD without cross-origin isolation would
  need a custom build.
- Both renderers and all three thread layouts hold the refresh rate on the M3;
  only the Air separates them.
- Scene deviation from the performance bar ticket: 32 cannons a side aimed near
  vertical, because shot-versus-shot cancelling stops 8 a side holding 1,500.
- The main-thread host stops stepping after 10 ms a frame and counts the rest
  as lost sim time (sim slows before frames drop).
- Not yet trusted: circle solver deep piles compress up to 7%; no marble spin;
  cross-browser hashes untested; worker rAF on iOS Safari unconfirmed; step
  times on the M3 varied up to 3x between runs with the same sim (core
  scheduling), so compare within one sweep only.

Waiting on Ed: verify the ngrok account email (tunnel refused, ERR_NGROK_123),
then run the Sim sweep, Render sweep and Soak on the Air and the iPhone and
paste the results blocks back.

Note from the rules session, 2026-12-11: Ed is travelling for three days
(back around 2026-12-14) without the Air. He can run the iPhone sweeps in
that time; the Air runs, and so the decision, wait until he is back.

Note from the name and look session, 2026-12-12: four themes ship. The chosen
renderer must draw hard pixels without smoothing (for the pixels theme) and
support additive blending (for neon). Run the stress scene in the heaviest
theme before calling the bar met. See the name and look ticket's answer.

Note, 2026-12-13: Ed cannot reach the Air until the evening of 2026-12-13 and
is on his phone until then. The Air runs wait for that; delete this note once
they are in.

Note from the sound session, 2026-12-13: the performance bar is measured with
sound on. Run the stress scene with sound playing at its ceilings before
calling the bar met; the harness has no sound yet. Sound is the first thing
to give under load. See the sound ticket's answer.
