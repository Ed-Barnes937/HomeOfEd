# 31 - First Air check

**What to build:** Ed runs the bench on the kids' Air in Safari and the result is logged. This is the first
measurement of what actually ships: the bake-off used prototype parts. Nothing is blocked by
this ticket, and a missed mark is Ed's call.

**Blocked by:** 30 (Stress map, tripwire and bench)

**Status:** ready-for-human

- [ ] On battery in Low Power Mode: 60 seconds each at 1x, 2x and 4x
- [ ] On battery in Low Power Mode: a 5-minute soak at 1x
- [ ] Plugged in: 60 seconds at 1x
- [ ] The results block and the commit are pasted into the log
- [ ] Ed has decided what, if anything, to do about any missed mark (99% of frames within 40 ms in Low Power Mode and 20 ms plugged in; no sim time lost at 1x and 2x and under 3% at 4x; mean step under 5 ms; Play to first moving frame under 300 ms)
