import {
  BIN_RECORDING,
  CLICK_RECORDING,
  type MadeVoice,
  NONE_LEFT_RECORDING,
  type RecordedVoice,
  type SoundSet,
  STAMP_RECORDING,
  type Treatment,
  type VoiceTools,
} from '../../sound/index.ts'

const QUIET = 0.0001
const TONE_ATTACK = 0.004
const RUSTLE_ATTACK = 0.003
const TAIL = 0.02
const NOISE_SECONDS = 0.6
const TUBE_OVERTONE = 2

interface Tone {
  readonly wave?: OscillatorType
  readonly from: number
  readonly to?: number
  readonly start?: number
  readonly length: number
  readonly level: number
  readonly wobble?: { readonly hz: number; readonly depth: number }
}

interface Rustle {
  readonly filter?: BiquadFilterType
  readonly from: number
  readonly to?: number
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
  let seed = 0x6b8b4567
  for (let at = 0; at < samples.length; at++) {
    seed = (Math.imul(seed, 1103515245) + 12345) >>> 0
    samples[at] = (seed / 0x100000000) * 2 - 1
  }
  noiseOf.set(context, buffer)
  return buffer
}

function rustle(part: Rustle): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const end = begin + part.length
    const source = context.createBufferSource()
    source.buffer = noise(context)
    const filter = context.createBiquadFilter()
    filter.type = part.filter ?? 'bandpass'
    filter.frequency.setValueAtTime(part.from * rate, begin)
    filter.frequency.exponentialRampToValueAtTime((part.to ?? part.from) * rate, end)
    filter.Q.value = part.q ?? 1
    source.connect(filter).connect(envelope(tools, begin, RUSTLE_ATTACK, part.length, part.level))
    source.start(begin)
    source.stop(end + TAIL)
  }
}

function tube(hz: number, start: number, length: number, level: number): Sound[] {
  return [
    tone({ from: hz, to: hz * 0.985, start, length, level }),
    tone({ from: hz * TUBE_OVERTONE, start, length: length / 3, level: level * 0.2 }),
    rustle({ from: hz * 1.5, q: 5, start, length: 0.015, level: level * 0.5 }),
  ]
}

function thud(hz: number, start: number, length: number, level: number): Sound[] {
  return [
    tone({ from: hz * 1.3, to: hz, start, length, level }),
    rustle({
      filter: 'lowpass',
      from: 900,
      q: 0.7,
      start,
      length: length * 0.4,
      level: level * 0.6,
    }),
  ]
}

function made(...sounds: (Sound | Sound[])[]): MadeVoice {
  const all = sounds.flat()
  return { kind: 'made', make: (tools) => all.forEach((sound) => sound(tools)) }
}

function throughCard(recording: RecordedVoice, treatment: Treatment): RecordedVoice {
  return { ...recording, treatment }
}

const FLUTTER = [
  { hz: 784, start: 0.07 },
  { hz: 659, start: 0.15 },
  { hz: 587, start: 0.24 },
  { hz: 494, start: 0.35 },
  { hz: 392, start: 0.48 },
]

const WIN_RUN = [392, 494, 587]
const WIN_CHORD = [784, 988, 1175]
const WIN_NOTE_GAP = 0.12

export const cardboardSounds: SoundSet = {
  marbleCollected: made(
    tube(1245, 0, 0.08, 0.32),
    rustle({ from: 2600, q: 3, length: 0.02, level: 0.12 }),
  ),
  marbleDoubled: made(tube(1109, 0, 0.07, 0.22), tube(1661, 0.07, 0.11, 0.32)),
  cannonFired: made(
    tone({ from: 330, to: 110, length: 0.13, level: 0.5 }),
    rustle({ filter: 'lowpass', from: 700, to: 300, q: 0.8, length: 0.06, level: 0.35 }),
  ),
  shotsMet: made(
    tone({ wave: 'triangle', from: 1760, to: 1500, length: 0.05, level: 0.3 }),
    rustle({ from: 2200, q: 1.5, length: 0.04, level: 0.25 }),
  ),
  blockCracked: made(
    tone({ wave: 'triangle', from: 740, to: 700, length: 0.08, level: 0.3 }),
    rustle({ from: 900, to: 2400, q: 4, length: 0.09, level: 0.35 }),
  ),
  blockBroke: made(
    thud(330, 0, 0.09, 0.4),
    thud(262, 0.05, 0.1, 0.35),
    thud(208, 0.11, 0.11, 0.3),
    rustle({ from: 1200, q: 0.8, start: 0.02, length: 0.14, level: 0.25 }),
  ),
  coreCracked: made(
    thud(147, 0, 0.3, 0.45),
    tone({ from: 440, length: 0.1, level: 0.15 }),
    rustle({ from: 600, to: 1800, q: 3, start: 0.02, length: 0.18, level: 0.2 }),
  ),
  coreBroke: made(
    tone({ from: 110, to: 45, length: 0.5, level: 0.45 }),
    rustle({ filter: 'lowpass', from: 800, to: 250, q: 0.7, length: 0.3, level: 0.3 }),
    ...FLUTTER.map(({ hz, start }) => tube(hz, start, 0.09, 0.2)),
  ),
  matchWon: made(
    ...WIN_RUN.map((hz, note) => tube(hz, note * WIN_NOTE_GAP, 0.28, 0.35)),
    ...WIN_CHORD.map((hz) => tube(hz, WIN_RUN.length * WIN_NOTE_GAP, 1.0, 0.17)),
    rustle({ from: 1500, q: 0.7, start: WIN_RUN.length * WIN_NOTE_GAP, length: 0.12, level: 0.25 }),
  ),
  bumperBoing: made(
    tone({
      wave: 'triangle',
      from: 240,
      to: 310,
      length: 0.22,
      level: 0.45,
      wobble: { hz: 16, depth: 45 },
    }),
    rustle({ from: 1400, q: 2, length: 0.03, level: 0.15 }),
  ),
  stamp: throughCard(STAMP_RECORDING, { pitch: 0.8, muffleHz: 1800 }),
  bin: throughCard(BIN_RECORDING, { pitch: 0.88, muffleHz: 2400 }),
  noneLeft: throughCard(NONE_LEFT_RECORDING, { pitch: 0.75, muffleHz: 1400 }),
  click: throughCard(CLICK_RECORDING, { pitch: 0.85, muffleHz: 2600 }),
}
