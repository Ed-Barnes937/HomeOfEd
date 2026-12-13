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

**Round 2, agreed by Ed.**

- Recorded clicks (button-sounds) for everything a finger presses: tray,
  stamp, ring buttons, play, pause, reset, undo, mirror link, mute. Stamp, bin
  and "none left" each get their own distinct sound; every other button shares
  a click. Code-made sounds for everything in the match.
- Themes use the same recordings with a different treatment (pitch, and the
  lofi crunch for pixels); each theme has its own code-made match sounds.
- The recordings are copied into boing and played through boing's own sound
  layer, not the library's player and not its CDN: one mute, one loudness
  limit, no request to a third party from the kids' laptop.
- Match moments that sound: marble collected, marble doubled, cannon fires,
  shots meet, block cracks, block breaks, core cracks, core breaks, win, and
  the bumper's boing. Silent: a dropper releasing, a marble lost or fading, a
  shot bouncing or fading.
- Sides: a side's sounds come more from its own speaker, gently.
- Busy matches: each kind of sound has a ceiling on how often it plays; extras
  are dropped, not queued; a kind gets quieter as it gets busier. Core cracks,
  core breaks and the win always play, over the rest. Same ceilings at 2x and
  4x, pitch unchanged.
- Music and the full screen mode leave this ticket for their own:
  [Full screen mode and music](15-full-screen-mode-and-music.md).

**Round 2, changed by Ed.**

- No value in the sound. I proposed a brighter marble sounding higher and a
  bigger shot deeper and louder; Ed: "keep sounds consistent". A sound is the
  same whatever the value of the marble or shot.

**The music research came back** between rounds; see
[NCS music: what the licence allows and how it could be streamed](14-ncs-music-licence-and-streaming.md).
Streaming NCS music as Ed pictured it is not covered by NCS's free permission.

**Round 3, agreed by Ed.**

- Tiny random variation between repeats is allowed (the recordings' several
  takes, a very slight wobble on code-made sounds), never tied to value. Ed:
  "just no special rules that introduce even more distinct sounds". The list
  of sounds is the list; no situation gets an extra sound of its own.
- The performance bar is measured with sound on. Sound is the first thing to
  give when a map is too heavy: it thins before controls, frames or sim speed.
- Pausing silences everything at once and a hidden tab is silent. Stamping a
  part with a linked twin makes one sound. Overall level is quiet, about a
  third of full volume. "None left" is a soft thud, not a buzzer. The win
  sound is a short flourish of a second or two and the match sounds stop
  after it.

**Round 3, open.** Whether the actual sounds are picked now with a throwaway
sound board or in the build. Ed asked what the difference is.
