# 0139 - boing: button-sounds recordings copied in, played through boing's own sound layer

- **Status:** Accepted
- **Date:** 2026-12-15
- **Related:** [ADR 0008](0008-apps-without-a-database.md) (stateless app),
  [ADR 0134](0134-boing-determinism-promise.md),
  `.scratch/core-clash/issues/13-sound.md`,
  `.scratch/core-clash/issues/41-sound-on-toy-box.md`

## Context

boing's four editor sounds (stamp, bin, "none left", the shared click) want the feel of real
button recordings. [button-sounds](https://github.com/joshwcomeau/button-sounds) (MIT) ships
good ones, but as a library with its own player that fetches its audio from a CDN. boing must
make no request to a third party at runtime, has one mute, one overall level and per-kind
ceilings, and must not grow a runtime dependency beyond Box2D.

## Decision

- **Copy the recordings, not the library.** Four files are copied unchanged from
  `package/assets/` of the repo at commit `0bd72bd34e58ad6a7f2c1d4f2e42102b6bc62802`, fetched
  once on 2026-12-15: `sd-clicky.mp3` (click), `lock-closed.mp3` (stamp), `popper-empty.mp3`
  (bin) and `low-thumps.mp3` ("none left"). The take offsets come from
  `package/src/core/sprite-data.ts`. They live in `apps/boing/public/sound` with the repo's
  licence copied verbatim (`LICENSE.txt`) and an `ATTRIBUTION.txt` naming the source.
- **Served from boing's own origin.** The files are static assets of the app (`public/`, since
  the component-test bundler cannot import mp3), so the browser fetches them same-origin. The
  library's player and CDN are never used and nothing is installed from npm.
- **Played through boing's own sound layer.** A recording is a `RecordedVoice` in a theme's
  `SoundSet`, beside the code-made match voices. Every play goes through `createSoundLayer`, so
  recordings share the one mute, the overall level, pause, hidden-tab silence, the ceilings and
  the gentle variation between repeats with every other sound. The Web Audio output decodes
  each file once and plays a take from it.
- **Heard on the sound board.** `/sound-board` plays every sound on the fixed list through the
  real layer, one at a time or in bursts, and can run a real match, so the choice of take is
  made by ear (ticket 47).

## Consequences

- No runtime request leaves boing's origin for sound, and the licence travels with the files.
- Changing a recording is a file copy plus its takes; a different take within the copied file
  is a one-line change in the theme's voices.
- Upstream fixes do not arrive by themselves; the files are pinned to one commit.
- A theme may give the shared recordings its own treatment, but every theme plays the same four
  files.

## Addendum - a theme's treatment and changing theme (ticket 44b)

- A `RecordedVoice` may carry a `treatment`: a fixed `pitch` (multiplies the playback rate, on
  top of the layer's small variation) and an optional `muffleHz` (a lowpass cutoff). It never
  changes with value. Cardboard and paper is the first theme to use one: every recording is
  pitched down and muffled, as if heard through card.
- The sound layer has `setSounds`, which checks the new set is complete and gets its voices
  ready before it plays them. The sound board has a theme row and plays the chosen theme's
  sounds; leaving the board puts toy box's back for the next visit. The game plays the
  chosen theme's sounds: `GamePage` hands them to the layer with `setSounds` when the theme
  changes.
