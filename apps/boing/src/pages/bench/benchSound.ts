import { type Moment } from '../../engine/index.ts'
import { browserSound } from '../soundContext.ts'

export interface BenchSound {
  readonly hear: (moments: readonly Moment[]) => void
  readonly restart: () => void
  readonly stop: () => void
}

export function switchOnSoundForBench(): BenchSound {
  const sound = browserSound()
  sound.setMuted(false)
  sound.startMatch()
  return {
    hear: (moments) => sound.hear(moments),
    restart: () => sound.startMatch(),
    stop: () => sound.endMatch(),
  }
}
