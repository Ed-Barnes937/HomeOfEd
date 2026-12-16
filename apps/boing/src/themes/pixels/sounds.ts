import {
  BIN_RECORDING,
  CLICK_RECORDING,
  type MadeVoice,
  NONE_LEFT_RECORDING,
  type RecordedVoice,
  type SoundSet,
  STAMP_RECORDING,
  type VoiceTools,
} from '../../sound/index.ts'

const QUIET = 0.0001
const ATTACK = 0.003
const TAIL = 0.02
const SPEAKER_HZ = 3000
const NOISE_SECONDS = 0.5
const NOISE_HOLD = 6
const CRUSH_LEVELS = 32
const CRUSH_POINTS = 4097
const RECORDING_SPEAKER_HZ = 2600
const RECORDING_TRIM = 0.9

interface Note {
  readonly wave?: 'square' | 'triangle'
  readonly steps: readonly number[]
  readonly stepLength: number
  readonly start?: number
  readonly length: number
  readonly level: number
}

interface Hiss {
  readonly hz: number
  readonly start?: number
  readonly length: number
  readonly level: number
}

type Sound = (tools: VoiceTools) => void

function envelope(tools: VoiceTools, begin: number, length: number, level: number) {
  const gain = tools.context.createGain()
  gain.gain.setValueAtTime(QUIET, begin)
  gain.gain.linearRampToValueAtTime(level, begin + ATTACK)
  gain.gain.exponentialRampToValueAtTime(QUIET, begin + length)
  gain.connect(tools.destination)
  return gain
}

function note(part: Note): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const oscillator = context.createOscillator()
    oscillator.type = part.wave ?? 'square'
    part.steps.forEach((hz, step) =>
      oscillator.frequency.setValueAtTime(hz * rate, begin + step * part.stepLength),
    )
    oscillator.connect(envelope(tools, begin, part.length, part.level))
    oscillator.start(begin)
    oscillator.stop(begin + part.length + TAIL)
  }
}

const noiseOf = new WeakMap<BaseAudioContext, AudioBuffer>()

function chipNoise(context: BaseAudioContext): AudioBuffer {
  const made = noiseOf.get(context)
  if (made) return made
  const buffer = context.createBuffer(
    1,
    Math.ceil(context.sampleRate * NOISE_SECONDS),
    context.sampleRate,
  )
  const samples = buffer.getChannelData(0)
  let seed = 0x7ffe
  for (let at = 0; at < samples.length; at++) {
    if (at % NOISE_HOLD === 0) seed = ((seed >> 1) | (((seed ^ (seed >> 1)) & 1) << 14)) & 0x7fff
    samples[at] = seed & 1 ? 1 : -1
  }
  noiseOf.set(context, buffer)
  return buffer
}

function hiss(part: Hiss): Sound {
  return (tools) => {
    const { context, at, rate } = tools
    const begin = at + (part.start ?? 0)
    const source = context.createBufferSource()
    source.buffer = chipNoise(context)
    source.playbackRate.value = rate
    const band = context.createBiquadFilter()
    band.type = 'bandpass'
    band.frequency.value = part.hz * rate
    band.Q.value = 1.5
    source.connect(band).connect(envelope(tools, begin, part.length, part.level))
    source.start(begin)
    source.stop(begin + part.length + TAIL)
  }
}

function made(...sounds: Sound[]): MadeVoice {
  return {
    kind: 'made',
    make: (tools) => {
      const speaker = tools.context.createBiquadFilter()
      speaker.type = 'lowpass'
      speaker.frequency.value = SPEAKER_HZ
      speaker.connect(tools.destination)
      sounds.forEach((sound) => sound({ ...tools, destination: speaker }))
    },
  }
}

const crushCurve = Float32Array.from({ length: CRUSH_POINTS }, (_, at) => {
  const x = (at / (CRUSH_POINTS - 1)) * 2 - 1
  return (Math.sign(x) * Math.floor(Math.abs(x) * CRUSH_LEVELS)) / CRUSH_LEVELS
})

function lofi(recording: RecordedVoice): RecordedVoice {
  return {
    ...recording,
    treat: ({ context, destination }) => {
      const crush = context.createWaveShaper()
      crush.curve = crushCurve
      crush.oversample = 'none'
      const speaker = context.createBiquadFilter()
      speaker.type = 'lowpass'
      speaker.frequency.value = RECORDING_SPEAKER_HZ
      const trim = context.createGain()
      trim.gain.value = RECORDING_TRIM
      crush.connect(speaker).connect(trim).connect(destination)
      return crush
    },
  }
}

const WIN_RUN = [523, 659, 784, 1047]
const WIN_NOTE = 0.11

export const pixelsSounds: SoundSet = {
  marbleCollected: made(note({ steps: [988, 1319], stepLength: 0.04, length: 0.13, level: 0.22 })),
  marbleDoubled: made(
    note({ steps: [1047, 1319, 1568, 2093], stepLength: 0.045, length: 0.21, level: 0.2 }),
  ),
  cannonFired: made(
    note({ steps: [880, 659, 440, 330, 220], stepLength: 0.022, length: 0.12, level: 0.3 }),
    hiss({ hz: 1500, length: 0.05, level: 0.4 }),
  ),
  shotsMet: made(
    note({ wave: 'triangle', steps: [1760, 1397], stepLength: 0.025, length: 0.06, level: 0.4 }),
    hiss({ hz: 2500, length: 0.03, level: 0.3 }),
  ),
  blockCracked: made(
    note({ steps: [262, 196], stepLength: 0.03, length: 0.09, level: 0.3 }),
    hiss({ hz: 1200, length: 0.06, level: 0.5 }),
  ),
  blockBroke: made(
    note({ steps: [392, 294, 220, 147], stepLength: 0.045, length: 0.2, level: 0.28 }),
    hiss({ hz: 900, length: 0.16, level: 0.55 }),
  ),
  coreCracked: made(
    note({ steps: [110, 104, 110, 104], stepLength: 0.06, length: 0.32, level: 0.35 }),
    note({ wave: 'triangle', steps: [220], stepLength: 0.1, length: 0.15, level: 0.3 }),
    hiss({ hz: 700, length: 0.06, level: 0.45 }),
  ),
  coreBroke: made(
    note({
      steps: [523, 466, 392, 349, 311, 262, 233, 196],
      stepLength: 0.08,
      length: 0.75,
      level: 0.25,
    }),
    note({ wave: 'triangle', steps: [98, 73], stepLength: 0.3, length: 0.7, level: 0.3 }),
    hiss({ hz: 500, length: 0.35, level: 0.35 }),
  ),
  matchWon: made(
    ...WIN_RUN.map((hz, step) =>
      note({ steps: [hz], stepLength: WIN_NOTE, start: step * WIN_NOTE, length: 0.1, level: 0.2 }),
    ),
    note({
      steps: [1047, 1319, 1568, 1319],
      stepLength: 0.06,
      start: WIN_RUN.length * WIN_NOTE,
      length: 1,
      level: 0.18,
    }),
    note({
      wave: 'triangle',
      steps: [131, 196, 262],
      stepLength: 0.15,
      start: WIN_RUN.length * WIN_NOTE,
      length: 1,
      level: 0.35,
    }),
  ),
  bumperBoing: made(
    note({
      steps: [294, 440, 330, 494, 370, 554],
      stepLength: 0.035,
      length: 0.24,
      level: 0.3,
    }),
  ),
  stamp: lofi(STAMP_RECORDING),
  bin: lofi(BIN_RECORDING),
  noneLeft: lofi(NONE_LEFT_RECORDING),
  click: lofi(CLICK_RECORDING),
}
