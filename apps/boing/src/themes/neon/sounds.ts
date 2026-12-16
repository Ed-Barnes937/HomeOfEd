import {
  BIN_RECORDING,
  CLICK_RECORDING,
  type MadeVoice,
  NONE_LEFT_RECORDING,
  type SoundSet,
  STAMP_RECORDING,
  type VoiceTools,
} from '../../sound/index.ts'

const QUIET = 0.0001
const ATTACK = 0.003
const TAIL = 0.02
const HISS_SECONDS = 0.5
const TUBE_Q = 0.9

interface Zap {
  readonly wave: OscillatorType
  readonly from: number
  readonly to?: number
  readonly start?: number
  readonly length: number
  readonly level: number
  readonly glow: number
  readonly glowTo?: number
  readonly buzz?: { readonly hz: number; readonly depth: number }
}

interface Hiss {
  readonly hz: number
  readonly start?: number
  readonly length: number
  readonly level: number
}

type Sound = (tools: VoiceTools) => void

function fade(tools: VoiceTools, begin: number, length: number, level: number): GainNode {
  const gain = tools.context.createGain()
  gain.gain.setValueAtTime(QUIET, begin)
  gain.gain.linearRampToValueAtTime(level, begin + ATTACK)
  gain.gain.exponentialRampToValueAtTime(QUIET, begin + length)
  gain.connect(tools.destination)
  return gain
}

function zap(part: Zap): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const end = begin + part.length
    const oscillator = context.createOscillator()
    oscillator.type = part.wave
    oscillator.frequency.setValueAtTime(part.from * rate, begin)
    oscillator.frequency.exponentialRampToValueAtTime((part.to ?? part.from) * rate, end)
    if (part.buzz) {
      const lfo = context.createOscillator()
      lfo.type = 'square'
      lfo.frequency.value = part.buzz.hz
      const depth = context.createGain()
      depth.gain.value = part.buzz.depth * rate
      lfo.connect(depth).connect(oscillator.frequency)
      lfo.start(begin)
      lfo.stop(end + TAIL)
    }
    const tube = context.createBiquadFilter()
    tube.type = 'lowpass'
    tube.Q.value = TUBE_Q
    tube.frequency.setValueAtTime(part.glow * rate, begin)
    tube.frequency.exponentialRampToValueAtTime((part.glowTo ?? part.glow) * rate, end)
    oscillator.connect(tube).connect(fade(tools, begin, part.length, part.level))
    oscillator.start(begin)
    oscillator.stop(end + TAIL)
  }
}

const hissOf = new WeakMap<BaseAudioContext, AudioBuffer>()

function hissBuffer(context: BaseAudioContext): AudioBuffer {
  const made = hissOf.get(context)
  if (made) return made
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * HISS_SECONDS),
    context.sampleRate,
  )
  const samples = buffer.getChannelData(0)
  let seed = 0x6e656f6e
  for (let at = 0; at < samples.length; at++) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
    samples[at] = (seed / 0x100000000) * 2 - 1
  }
  hissOf.set(context, buffer)
  return buffer
}

function hiss(part: Hiss): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const source = context.createBufferSource()
    source.buffer = hissBuffer(context)
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = part.hz * rate
    band.Q.value = 3
    source.connect(band).connect(fade(tools, begin, part.length, part.level))
    source.start(begin)
    source.stop(begin + part.length + TAIL)
  }
}

function made(...sounds: (Sound | Sound[])[]): MadeVoice {
  const all = sounds.flat()
  return { kind: 'made', make: (tools) => all.forEach((sound) => sound(tools)) }
}

const POWER_DOWN_SPARKS = [
  { hz: 1245, start: 0.04 },
  { hz: 932, start: 0.12 },
  { hz: 698, start: 0.22 },
  { hz: 523, start: 0.34 },
]

const WIN_RUN = [523, 659, 784, 1047]
const WIN_CHORD = [523, 659, 784]
const WIN_NOTE_GAP = 0.09

export const neonSounds: SoundSet = {
  marbleCollected: made(
    zap({ wave: 'square', from: 1568, to: 1661, length: 0.09, level: 0.3, glow: 2600 }),
  ),
  marbleDoubled: made(
    zap({ wave: 'square', from: 1047, length: 0.05, level: 0.22, glow: 2400 }),
    zap({
      wave: 'square',
      from: 2093,
      to: 2150,
      start: 0.05,
      length: 0.13,
      level: 0.28,
      glow: 3200,
    }),
  ),
  cannonFired: made(
    zap({
      wave: 'sawtooth',
      from: 900,
      to: 130,
      length: 0.12,
      level: 0.45,
      glow: 2400,
      glowTo: 500,
    }),
    hiss({ hz: 1800, length: 0.03, level: 0.25 }),
  ),
  shotsMet: made(
    zap({ wave: 'square', from: 2637, to: 2400, length: 0.05, level: 0.22, glow: 3400 }),
    hiss({ hz: 3000, length: 0.02, level: 0.2 }),
  ),
  blockCracked: made(
    zap({
      wave: 'sawtooth',
      from: 466,
      length: 0.09,
      level: 0.4,
      glow: 1800,
      glowTo: 700,
      buzz: { hz: 60, depth: 20 },
    }),
  ),
  blockBroke: made(
    zap({ wave: 'sawtooth', from: 622, length: 0.08, level: 0.35, glow: 2000, glowTo: 900 }),
    zap({
      wave: 'sawtooth',
      from: 466,
      start: 0.05,
      length: 0.09,
      level: 0.32,
      glow: 1800,
      glowTo: 800,
    }),
    zap({
      wave: 'sawtooth',
      from: 370,
      start: 0.11,
      length: 0.11,
      level: 0.3,
      glow: 1600,
      glowTo: 600,
    }),
    hiss({ hz: 1200, length: 0.06, level: 0.2 }),
  ),
  coreCracked: made(
    zap({
      wave: 'sawtooth',
      from: 110,
      to: 104,
      length: 0.32,
      level: 0.45,
      glow: 2200,
      glowTo: 300,
      buzz: { hz: 50, depth: 4 },
    }),
    zap({ wave: 'square', from: 880, length: 0.07, level: 0.12, glow: 2000 }),
  ),
  coreBroke: made(
    zap({
      wave: 'sawtooth',
      from: 196,
      to: 41,
      length: 0.55,
      level: 0.45,
      glow: 2400,
      glowTo: 200,
    }),
    hiss({ hz: 900, length: 0.05, level: 0.3 }),
    ...POWER_DOWN_SPARKS.map(({ hz, start }) =>
      zap({ wave: 'square', from: hz, to: hz * 0.9, start, length: 0.08, level: 0.12, glow: 2400 }),
    ),
  ),
  matchWon: made(
    ...WIN_RUN.map((hz, note) =>
      zap({
        wave: 'square',
        from: hz,
        start: note * WIN_NOTE_GAP,
        length: 0.2,
        level: 0.22,
        glow: 2600,
      }),
    ),
    ...WIN_CHORD.map((hz) =>
      zap({
        wave: 'sawtooth',
        from: hz,
        start: WIN_RUN.length * WIN_NOTE_GAP,
        length: 1.1,
        level: 0.14,
        glow: 2800,
        glowTo: 600,
      }),
    ),
  ),
  bumperBoing: made(
    zap({
      wave: 'square',
      from: 200,
      to: 260,
      length: 0.26,
      level: 0.35,
      glow: 600,
      glowTo: 2400,
      buzz: { hz: 24, depth: 40 },
    }),
  ),
  stamp: { ...STAMP_RECORDING, treatment: { rate: 1.15, filter: { type: 'highpass', hz: 250 } } },
  bin: {
    ...BIN_RECORDING,
    treatment: { rate: 1.2, filter: { type: 'bandpass', hz: 1400, q: 0.8 } },
  },
  noneLeft: {
    ...NONE_LEFT_RECORDING,
    treatment: { rate: 0.85, filter: { type: 'lowpass', hz: 700, q: 0.7 } },
  },
  click: { ...CLICK_RECORDING, treatment: { rate: 1.3, filter: { type: 'highpass', hz: 700 } } },
}
