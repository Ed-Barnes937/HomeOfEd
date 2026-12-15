# 29 - Same match in two browsers

**What to build:** CI proves the determinism promise across browsers: the same map and seed give equal
fingerprints in Chromium and in WebKit. See [determinism](17-determinism.md).

**Blocked by:** 27 (Cannons, shots and the win)

**Status:** ready-for-agent

- [ ] A CI check runs one full match in Chromium and in WebKit and compares fingerprints at every checkpoint and the ranking
- [ ] A mismatch reports the first checkpoint where the two runs parted
- [ ] The check is required and is never skipped or softened; if it cannot be made to pass, stop and hand the decision to Ed
