import { ARENA, type Moment } from '../engine/index.ts'
import {
  CEILINGS,
  QUIETEST_SHARE,
  STRAIN_MS,
  STRAIN_SHARE,
  WHOLE_MIX_PER_SECOND,
  WINDOW_MS,
} from './ceilings.ts'
import { type SoundOutput } from './output.ts'
import { type EditorSoundName, SOUND_LIST, type SoundName, soundOfMoment } from './soundList.ts'
import { type SoundSet } from './voice.ts'

export const MASTER_LEVEL = 1 / 3
export const VARIATION = 0.04
const SIDE_LEAN = 0.25
const PLACE_LEAN = 0.1

export interface SoundLayerOptions {
  readonly output: SoundOutput
  readonly sounds: SoundSet
  readonly clock: () => number
  readonly random: () => number
}

export interface SoundLayer {
  hear(moments: readonly Moment[]): void
  press(name: EditorSoundName): void
  strain(): void
  startMatch(): void
  endMatch(): void
  pause(): void
  resume(): void
  setMuted(muted: boolean): void
  setHidden(hidden: boolean): void
  useSounds(sounds: SoundSet): void
}

function refuseIncomplete(sounds: SoundSet): void {
  for (const name of SOUND_LIST) {
    const voice = sounds[name] as SoundSet[SoundName] | undefined
    if (!voice) throw new Error(`the theme has no sound for "${name}"`)
    if (voice.kind === 'recorded' && voice.takes.length === 0) {
      throw new Error(`the theme's recording for "${name}" has no takes`)
    }
  }
}

function leanOf(moment: Moment): number {
  const side = moment.side === 0 ? -1 : moment.side === 1 ? 1 : 0
  const place = (moment.at.x / ARENA.width) * 2 - 1
  return side * SIDE_LEAN + place * PLACE_LEAN
}

export function createSoundLayer(options: SoundLayerOptions): SoundLayer {
  const { output, clock, random } = options
  let sounds = options.sounds
  refuseIncomplete(sounds)
  output.prepare(SOUND_LIST.map((name) => sounds[name]))

  let muted = false
  let paused = false
  let hidden = false
  let matchOver = false
  const recent = new Map<SoundName, number[]>()
  let wholeMix: number[] = []
  let strainedUntil = -Infinity

  const withinWindow = (times: number[], now: number) => times.filter((at) => now - at < WINDOW_MS)

  function request(name: SoundName, pan: number): void {
    const now = clock()
    const ceiling = CEILINGS[name]
    const heard = withinWindow(recent.get(name) ?? [], now)
    wholeMix = withinWindow(wholeMix, now)
    let loudness = 1
    if (ceiling.perSecond !== null) {
      const share = now < strainedUntil ? STRAIN_SHARE : 1
      const perSecond = Math.max(1, Math.floor(ceiling.perSecond * share))
      const wholeMixCap = Math.floor(WHOLE_MIX_PER_SECOND * share)
      const last = heard[heard.length - 1]
      const tooSoon = last !== undefined && now - last < ceiling.gapMs
      if (tooSoon || heard.length >= perSecond || wholeMix.length >= wholeMixCap) {
        recent.set(name, heard)
        return
      }
      loudness = 1 - (1 - QUIETEST_SHARE) * (heard.length / perSecond)
      heard.push(now)
      wholeMix.push(now)
    }
    recent.set(name, heard)
    output.play({
      sound: name,
      voice: sounds[name],
      gain: MASTER_LEVEL * loudness,
      pan,
      rate: 1 + VARIATION * (random() * 2 - 1),
      chance: random(),
    })
  }

  const silent = () => muted || hidden

  return {
    hear(moments) {
      if (silent() || paused || matchOver) return
      for (const moment of moments) {
        const name = soundOfMoment(moment.kind)
        if (name === null) continue
        request(name, leanOf(moment))
        if (name === 'matchWon') {
          matchOver = true
          return
        }
      }
    },
    press(name) {
      if (!silent()) request(name, 0)
    },
    strain() {
      strainedUntil = clock() + STRAIN_MS
    },
    startMatch() {
      strainedUntil = -Infinity
      matchOver = false
      paused = false
      recent.clear()
      wholeMix = []
    },
    endMatch() {
      matchOver = true
      output.silence()
    },
    pause() {
      paused = true
      output.silence()
    },
    resume() {
      paused = false
    },
    setMuted(next) {
      muted = next
      if (muted) output.silence()
    },
    setHidden(next) {
      hidden = next
      if (hidden) output.silence()
    },
    useSounds(next) {
      refuseIncomplete(next)
      sounds = next
      output.prepare(SOUND_LIST.map((name) => sounds[name]))
    },
  }
}
