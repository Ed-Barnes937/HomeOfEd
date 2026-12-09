# 10: Sound and mute

**What to build:** Deep space gets its three sounds, played through Web Audio after the first tap: launch on your send, arrival when your fleet lands, capture when any planet changes owner. Sound starts on. A mute toggle on the board and the journey is remembered per player.

**Blocked by:** 08

**Status:** done (merged into konquest-clone, 2026-12-07)

- [ ] Sounds are part of the theme interface, so other themes bring their own
- [ ] iwft: the mute toggle on the board and the journey, remembered across a reload
- [ ] iwft: with sound on, a send, an arrival and a capture each ask the audio layer for the right sound (through a fake audio driver, not real audio)
- [ ] Nothing plays before the first tap
