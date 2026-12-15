# 30 - Stress map, tripwire and bench

**What to build:** The performance guard. One real map file plus a seed sits in the repo, built from real
parts and reaching the caps (300 marbles, 1,500 shots, 500 parts). A CI tripwire times the
headless runner on it. A hidden bench page runs it with the real engine and renderer and
prints a copyable results block. See [performance guard](18-performance-guard.md).

**Blocked by:** 25 (Watch it on screen), 28 (Spinner, bumper and part settings)

**Status:** ready-for-agent

- [ ] The stress map reaches and holds the caps, proven by a test
- [ ] The tripwire times mean step time on the stress map in Chromium and WebKit and fails at about 2x a recorded figure for the CI machine; the figure lives in the repo
- [ ] The bench page runs the stress map at a chosen speed (1x, 2x, 4x) for a chosen length, including a 5-minute soak, in the heaviest theme available with sound on when sound exists
- [ ] The results block reports frame-time percentiles, mean step time, sim time lost, the longest single step and Play to first moving frame, and can be copied in one action
- [ ] A committed log file beside the bench holds dated entries: the results block and the commit
- [ ] CI fails if the stress map stops loading

**Notes:** The bake-off harness on the branch `prototype/core-clash-bake-off` is prior art for the results block and for serving a page to another device. Evidence, not code to port.
