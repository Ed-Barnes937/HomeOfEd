import type { SoundName, SoundRecipe, Tone } from '../themes/theme.ts'
import type { SoundDriver } from './sound.ts'

const MASTER_GAIN = 0.5
const ATTACK_SECONDS = 0.012
const SILENCE = 0.0001
const NOISE_SECONDS = 1
const NOISE_Q = 1.4

export function createWebAudioDriver(): SoundDriver {
  let context: AudioContext | null = null
  let master: GainNode | null = null
  let noise: AudioBuffer | null = null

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
        const envelope = context.createGain()
        envelope.gain.setValueAtTime(SILENCE, begin)
        envelope.gain.linearRampToValueAtTime(tone.gain, begin + ATTACK_SECONDS)
        envelope.gain.exponentialRampToValueAtTime(SILENCE, end)
        envelope.connect(master)
        if (tone.wave === 'noise') {
          noise ??= whiteNoise(context)
          hiss(context, noise, tone, begin, end).connect(envelope)
        } else {
          const oscillator = context.createOscillator()
          oscillator.type = tone.wave
          oscillator.frequency.setValueAtTime(tone.from, begin)
          oscillator.frequency.exponentialRampToValueAtTime(tone.to, end)
          oscillator.connect(envelope)
          oscillator.start(begin)
          oscillator.stop(end + 0.02)
        }
      }
    },
  }
}

function whiteNoise(context: AudioContext) {
  const length = Math.round(context.sampleRate * NOISE_SECONDS)
  const buffer = context.createBuffer(1, length, context.sampleRate)
  const samples = buffer.getChannelData(0)
  for (let i = 0; i < length; i++) samples[i] = Math.random() * 2 - 1
  return buffer
}

function hiss(context: AudioContext, buffer: AudioBuffer, tone: Tone, begin: number, end: number) {
  const source = context.createBufferSource()
  source.buffer = buffer
  const band = context.createBiquadFilter()
  band.type = 'bandpass'
  band.Q.value = NOISE_Q
  band.frequency.setValueAtTime(tone.from, begin)
  band.frequency.exponentialRampToValueAtTime(tone.to, end)
  source.connect(band)
  source.start(begin)
  source.stop(end + 0.02)
  return band
}

function resumeIfSuspended(context: AudioContext) {
  if (context.state === 'suspended') void context.resume()
}
