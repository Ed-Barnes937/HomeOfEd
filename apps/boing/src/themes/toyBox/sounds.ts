import {
  BIN_RECORDING,
  CLICK_RECORDING,
  type MadeVoice,
  NONE_LEFT_RECORDING,
  type SoundSet,
  STAMP_RECORDING,
  type VoiceTools,
} from '../../sound/index.ts'

const ATTACK_SECONDS = 0.008

interface Blip {
  readonly wave: OscillatorType
  readonly from: number
  readonly to: number
  readonly start: number
  readonly length: number
  readonly level: number
}

function blip(tools: VoiceTools, { wave, from, to, start, length, level }: Blip): void {
  const { context, destination, at, rate } = tools
  const begin = at + start
  const end = begin + length
  const oscillator = context.createOscillator()
  oscillator.type = wave
  oscillator.frequency.setValueAtTime(from * rate, begin)
  oscillator.frequency.exponentialRampToValueAtTime(to * rate, end)
  const envelope = context.createGain()
  envelope.gain.setValueAtTime(0.0001, begin)
  envelope.gain.linearRampToValueAtTime(level, begin + ATTACK_SECONDS)
  envelope.gain.exponentialRampToValueAtTime(0.0001, end)
  oscillator.connect(envelope).connect(destination)
  oscillator.start(begin)
  oscillator.stop(end + 0.02)
}

function made(...blips: Blip[]): MadeVoice {
  return { kind: 'made', make: (tools) => blips.forEach((one) => blip(tools, one)) }
}

const WIN_NOTES = [523, 659, 784, 1047]

export const toyBoxSounds: SoundSet = {
  marbleCollected: made({ wave: 'sine', from: 660, to: 880, start: 0, length: 0.09, level: 0.7 }),
  marbleDoubled: made(
    { wave: 'sine', from: 523, to: 523, start: 0, length: 0.08, level: 0.7 },
    { wave: 'sine', from: 784, to: 784, start: 0.07, length: 0.1, level: 0.7 },
  ),
  cannonFired: made({ wave: 'square', from: 240, to: 90, start: 0, length: 0.13, level: 0.4 }),
  shotsMet: made({ wave: 'triangle', from: 1100, to: 700, start: 0, length: 0.07, level: 0.6 }),
  blockCracked: made({ wave: 'sawtooth', from: 320, to: 210, start: 0, length: 0.06, level: 0.35 }),
  blockBroke: made({ wave: 'sawtooth', from: 420, to: 70, start: 0, length: 0.22, level: 0.4 }),
  coreCracked: made({ wave: 'square', from: 160, to: 100, start: 0, length: 0.2, level: 0.45 }),
  coreBroke: made(
    { wave: 'sawtooth', from: 320, to: 40, start: 0, length: 0.55, level: 0.5 },
    { wave: 'square', from: 120, to: 30, start: 0.05, length: 0.5, level: 0.4 },
  ),
  matchWon: made(
    ...WIN_NOTES.map((from, note) => ({
      wave: 'triangle' as const,
      from,
      to: from,
      start: note * 0.16,
      length: note === WIN_NOTES.length - 1 ? 0.9 : 0.3,
      level: 0.6,
    })),
  ),
  bumperBoing: made(
    { wave: 'sine', from: 180, to: 520, start: 0, length: 0.12, level: 0.7 },
    { wave: 'sine', from: 520, to: 240, start: 0.1, length: 0.16, level: 0.6 },
  ),
  stamp: STAMP_RECORDING,
  bin: BIN_RECORDING,
  noneLeft: NONE_LEFT_RECORDING,
  click: CLICK_RECORDING,
}
