import type { SoundName, SoundRecipe } from '../themes/theme.ts'
import type { SoundDriver } from './sound.ts'

const MASTER_GAIN = 0.5
const ATTACK_SECONDS = 0.012
const SILENCE = 0.0001

export function createWebAudioDriver(): SoundDriver {
  let context: AudioContext | null = null
  let master: GainNode | null = null

  return {
    unlock() {
      if (!context) {
        context = new AudioContext()
        master = context.createGain()
        master.gain.value = MASTER_GAIN
        const limiter = context.createDynamicsCompressor()
        master.connect(limiter).connect(context.destination)
      }
      resumeIfSuspended(context)
    },
    play(_name: SoundName, recipe: SoundRecipe) {
      if (!context || !master) return
      resumeIfSuspended(context)
      const now = context.currentTime
      for (const tone of recipe) {
        const begin = now + tone.start
        const end = begin + tone.duration
        const oscillator = context.createOscillator()
        const envelope = context.createGain()
        oscillator.type = tone.wave
        oscillator.frequency.setValueAtTime(tone.from, begin)
        oscillator.frequency.exponentialRampToValueAtTime(tone.to, end)
        envelope.gain.setValueAtTime(SILENCE, begin)
        envelope.gain.linearRampToValueAtTime(tone.gain, begin + ATTACK_SECONDS)
        envelope.gain.exponentialRampToValueAtTime(SILENCE, end)
        oscillator.connect(envelope).connect(master)
        oscillator.start(begin)
        oscillator.stop(end + 0.02)
      }
    },
  }
}

function resumeIfSuspended(context: AudioContext) {
  if (context.state === 'suspended') void context.resume()
}
