# 02: silt tests near their time budget

**What to fix:** ticket 01's builder measured about 2x headroom under CI-like load for silt's cactus "dies to a falling seed", life "flower death drop" and life "holds a population". They pass today but are the next to flake. Optional: espy's doodle splash test could `runFor(2000)` before asserting the splash is gone. Same approach as 01: reproduce under load, fix the cause. Never `pkill` test runners machine-wide: other sessions run tests on this machine.

**Blocked by:** 01

**Status:** needs-triage
