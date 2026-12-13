# Sound

Type: grilling
Status: claimed
Blocked by: 11

## Question

Does the first release have sound, and how much? Decide which moments make a sound (a marble collected, a marble doubled, a shot fired, shots meeting, a block or core cracking and breaking, a win, editor actions such as stamping and binning), how sound stays bearable at hundreds of marbles and shots, whether each of the four themes carries its own set as Fleet's themes do or all share one, who makes the sounds (made in code, or recorded), and what the mute control is on a shared laptop.

## Working notes (ticket still open, 2026-12-13)

**Looked up before asking.** Fleet makes every sound in code (`apps/fleet/src/sound/`:
Web Audio tones and filtered noise, a limiter on the output, nothing plays
before the first tap, a `SoundDriver` seam with a fake for tests, mute kept
under `fleet:mute`, sound on by default). Each Fleet theme carries its own
recipes for a fixed list of sound names.

**Round 1, agreed by Ed.**

- The first release has sound. The game must still read fully with sound off.
- A marble hitting a peg, wall or spinner is silent. The bumper goes boing.
  Sounds otherwise belong to rule moments.
- Mute: one speaker button, always on screen in build and run, remembered on
  the device, sound on at first open, no volume slider.
- Themes: one fixed list of sound names. Each theme has similar but fitting
  sounds; themes are not required to differ, and two themes may use the same
  sound where it fits.
- Who makes them: Ed wants to use the
  [button-sounds](https://github.com/joshwcomeau/button-sounds) library where
  it fits, with the gaps filled by sounds made in code.
- Music: Ed's idea is a full screen mode offered when Play is pressed, with
  the option to choose and stream NCS music, as the videos that inspired the
  project have. Music only in that mode, never on an ordinary test run,
  because a child presses Play many times while building.

**button-sounds, read from its repo and npm on 2026-12-13.** Version 1.0.2,
MIT for the code and the audio, by Josh Comeau. Over 50 recorded clicks and
toggles, each with 4 to 8 press and release takes so repeats do not sound
identical. One audio file per sound (takes at fixed one-second offsets), as
192 kbps MP3 or 48 kHz WAV. Its player depends on Howler and by default fetches
the MP3s from the jsDelivr CDN; the files can be copied and self-hosted
(`npx button-sounds copy`, `setPath`). Options: volume, playback rate (pitch),
and a "lofi" bit-crush effect. The whole package is about 9 MB unpacked; one
sound is one file. It is a set of button noises, so it covers what a finger
does, not what a match does.

**Fired.** A research ticket for the music question:
[NCS music: what the licence allows and how it could be streamed](14-ncs-music-licence-and-streaming.md).
