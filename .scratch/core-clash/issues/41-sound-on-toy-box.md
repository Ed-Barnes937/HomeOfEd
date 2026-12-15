# 41 - Sound on toy box

**What to build:** boing makes sound. Everything a finger presses plays a recorded click and everything that
happens in a match plays a sound made in code, all through boing's own sound layer with one
mute. A sound board page lets Ed and the kids hear and tune them. See the spec's "Sound"
section and [the sound ticket](13-sound.md).

**Blocked by:** 32 (Play, pause, reset and speed), 33 (Tray, arm and stamp)

**Status:** ready-for-agent

- [ ] The sound list is fixed: ten match sounds (marble collected, marble doubled, cannon fires, shots meet, block cracks, block breaks, core cracks, core breaks, the win, the bumper's boing) and four editor sounds (stamp, bin, "none left", one shared click for every other button)
- [ ] Editor sounds are recordings from button-sounds, copied into the app with its MIT notice; its player and CDN are not used and no request leaves for a third party
- [ ] Match sounds are made in code for toy box and driven only by the engine's moments; sound never feeds back into the match
- [ ] A sound is the same whatever the value; small random variation between repeats is allowed
- [ ] Each kind has a ceiling in real time; extras are dropped, not queued, and a kind gets quieter as it gets busier; core cracks, core breaks and the win always play
- [ ] The same ceilings hold at 2x and 4x and pitch does not change with speed
- [ ] A side's sounds lean gently to its own speaker
- [ ] One speaker button, always on screen, remembered on the device, on at first open; overall level about a third of full
- [ ] Pause silences everything at once; a hidden tab is silent; a twinned stamp makes one sound; match sounds stop after the win flourish
- [ ] Every refusal (none left, full shelf, blocked Play, refused file) plays the "none left" thud
- [ ] Under load sound thins out before sim speed or frames give
- [ ] The sound board page plays every sound on the list through the real sound layer and can run a real match
- [ ] Tested behind the sound layer with a fake output: which sound a moment asks for, ceilings, the always-play three, mute, pause and a hidden tab
- [ ] An ADR records recordings copied in and played through boing's own sound layer

**Notes:** Prior art: fleet's code-made sounds and its sound iwft; boop's attribution file for shipped audio. Choosing the actual sounds is by ear, on the sound board (ticket 47).
