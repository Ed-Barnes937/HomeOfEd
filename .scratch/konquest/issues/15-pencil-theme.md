# 15: Pencil theme

**What to build:** Pencil on paper, available from the start: graphite lines with a little wobble, on paper, with its own ship icon and pencil sounds. The wobble comes from a stable per-shape seed and never re-scribbles between frames.

**Blocked by:** 13

**Status:** done (merged into konquest-clone, 2026-12-08)

- [ ] Passes the theme rules test
- [ ] Registered as built and unlocked from the start (registry test); the picker (21) lists it once both merge
- [ ] Lines are identical between frames when nothing changes (a test reads two frames through the hook or compares draw calls)
- [ ] Checked by eye from real-GPU screenshots by a fresh reviewer
- [ ] Its font is self-hosted in the build (no system or remote fonts)
