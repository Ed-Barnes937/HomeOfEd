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
const TONE_ATTACK = 0.005
const KNOCK_ATTACK = 0.002
const TAIL = 0.02
const NOISE_SECONDS = 0.5
const WOOD_OVERTONE = 2.76

interface Tone {
  readonly wave?: OscillatorType
  readonly from: number
  readonly to?: number
  readonly start?: number
  readonly length: number
  readonly level: number
  readonly wobble?: { readonly hz: number; readonly depth: number }
}

interface Knock {
  readonly hz: number
  readonly q?: number
  readonly start?: number
  readonly length: number
  readonly level: number
}

type Sound = (tools: VoiceTools) => void

function envelope(tools: VoiceTools, begin: number, attack: number, length: number, level: number) {
  const gain = tools.context.createGain()
  gain.gain.setValueAtTime(QUIET, begin)
  gain.gain.linearRampToValueAtTime(level, begin + attack)
  gain.gain.exponentialRampToValueAtTime(QUIET, begin + length)
  gain.connect(tools.destination)
  return gain
}

function tone(part: Tone): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const end = begin + part.length
    const oscillator = context.createOscillator()
    oscillator.type = part.wave ?? 'sine'
    oscillator.frequency.setValueAtTime(part.from * rate, begin)
    oscillator.frequency.exponentialRampToValueAtTime((part.to ?? part.from) * rate, end)
    if (part.wobble) {
      const lfo = context.createOscillator()
      lfo.frequency.value = part.wobble.hz * rate
      const depth = context.createGain()
      depth.gain.value = part.wobble.depth * rate
      lfo.connect(depth).connect(oscillator.frequency)
      lfo.start(begin)
      lfo.stop(end + TAIL)
    }
    oscillator.connect(envelope(tools, begin, TONE_ATTACK, part.length, part.level))
    oscillator.start(begin)
    oscillator.stop(end + TAIL)
  }
}

const noiseOf = new WeakMap<BaseAudioContext, AudioBuffer>()

function noise(context: BaseAudioContext): AudioBuffer {
  const made = noiseOf.get(context)
  if (made) return made
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * NOISE_SECONDS),
    context.sampleRate,
  )
  const samples = buffer.getChannelData(0)
  let seed = 0x2545f491
  for (let at = 0; at < samples.length; at++) {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0
    samples[at] = (seed / 0x100000000) * 2 - 1
  }
  noiseOf.set(context, buffer)
  return buffer
}

function knock(part: Knock): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const source = context.createBufferSource()
    source.buffer = noise(context)
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = part.hz * rate
    band.Q.value = part.q ?? 2
    source.connect(band).connect(envelope(tools, begin, KNOCK_ATTACK, part.length, part.level))
    source.start(begin)
    source.stop(begin + part.length + TAIL)
  }
}

function wood(hz: number, start: number, length: number, level: number): Sound[] {
  return [
    tone({ from: hz, to: hz * 0.97, start, length, level }),
    tone({ from: hz * WOOD_OVERTONE, start, length: length / 2, level: level * 0.3 }),
    knock({ hz: hz * 2, start, length: 0.012, level: level * 0.4 }),
  ]
}

function made(...sounds: (Sound | Sound[])[]): MadeVoice {
  const all = sounds.flat()
  return { kind: 'made', make: (tools) => all.forEach((sound) => sound(tools)) }
}

const SCATTER = [
  { hz: 523, start: 0.05 },
  { hz: 440, start: 0.13 },
  { hz: 392, start: 0.21 },
  { hz: 330, start: 0.31 },
  { hz: 294, start: 0.43 },
]

const WIN_RUN = [523, 659, 784]
const WIN_CHORD = [1047, 1319, 1568]
const WIN_NOTE_GAP = 0.13

function mallet(hz: number, start: number, length: number, level: number): Sound[] {
  return [
    tone({ from: hz, start, length, level }),
    tone({ from: hz * 4, start, length: 0.06, level: level * 0.12 }),
  ]
}

export const toyBoxSounds: SoundSet = {
  marbleCollected: made(
    tone({ from: 1175, to: 1210, length: 0.11, level: 0.35 }),
    tone({ from: 2350, length: 0.05, level: 0.08 }),
  ),
  marbleDoubled: made(
    tone({ from: 1175, length: 0.08, level: 0.28 }),
    tone({ from: 1760, to: 1800, start: 0.06, length: 0.12, level: 0.35 }),
    tone({ from: 3520, start: 0.06, length: 0.04, level: 0.06 }),
  ),
  cannonFired: made(
    tone({ from: 380, to: 120, length: 0.12, level: 0.5 }),
    knock({ hz: 700, q: 1.5, length: 0.03, level: 0.35 }),
  ),
  shotsMet: made(
    tone({ wave: 'triangle', from: 2093, to: 1900, length: 0.06, level: 0.25 }),
    knock({ hz: 2400, q: 4, length: 0.025, level: 0.3 }),
  ),
  blockCracked: made(wood(700, 0, 0.09, 0.45)),
  blockBroke: made(
    wood(587, 0, 0.09, 0.4),
    wood(466, 0.045, 0.1, 0.35),
    wood(392, 0.1, 0.11, 0.3),
    knock({ hz: 500, q: 1, length: 0.06, level: 0.25 }),
  ),
  coreCracked: made(
    tone({ from: 220, to: 200, length: 0.32, level: 0.45 }),
    tone({ from: 607, length: 0.12, level: 0.2 }),
    knock({ hz: 900, q: 1.5, length: 0.02, level: 0.3 }),
  ),
  coreBroke: made(
    tone({ from: 140, to: 55, length: 0.5, level: 0.5 }),
    knock({ hz: 400, q: 1, length: 0.04, level: 0.35 }),
    ...SCATTER.map(({ hz, start }) => wood(hz, start, 0.1, 0.22)),
  ),
  matchWon: made(
    ...WIN_RUN.map((hz, note) => mallet(hz, note * WIN_NOTE_GAP, 0.3, 0.35)),
    ...WIN_CHORD.map((hz) => mallet(hz, WIN_RUN.length * WIN_NOTE_GAP, 1.1, 0.18)),
  ),
  bumperBoing: made(
    tone({ from: 300, to: 380, length: 0.26, level: 0.45, wobble: { hz: 22, depth: 50 } }),
    knock({ hz: 600, q: 2, length: 0.015, level: 0.2 }),
  ),
  stamp: STAMP_RECORDING,
  bin: BIN_RECORDING,
  noneLeft: NONE_LEFT_RECORDING,
  click: CLICK_RECORDING,
}
