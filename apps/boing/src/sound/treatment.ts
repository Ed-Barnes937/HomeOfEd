import { type Treatment } from './voice.ts'

const CRUSH_POINTS = 4097

const crushCurves = new Map<number, Float32Array<ArrayBuffer>>()

function crushCurve(levels: number): Float32Array<ArrayBuffer> {
  const made = crushCurves.get(levels)
  if (made) return made
  const curve = Float32Array.from({ length: CRUSH_POINTS }, (_, at) => {
    const x = (at / (CRUSH_POINTS - 1)) * 2 - 1
    return (Math.sign(x) * Math.floor(Math.abs(x) * levels)) / levels
  })
  crushCurves.set(levels, curve)
  return curve
}

export function treatmentInto(
  context: BaseAudioContext,
  treatment: Treatment | undefined,
  destination: AudioNode,
): AudioNode {
  let first = destination
  if (treatment?.trim !== undefined) {
    const trim = context.createGain()
    trim.gain.value = treatment.trim
    trim.connect(first)
    first = trim
  }
  if (treatment?.muffleHz !== undefined) {
    const muffle = context.createBiquadFilter()
    muffle.type = 'lowpass'
    muffle.frequency.value = treatment.muffleHz
    muffle.connect(first)
    first = muffle
  }
  if (treatment?.crushLevels !== undefined) {
    const crush = context.createWaveShaper()
    crush.curve = crushCurve(treatment.crushLevels)
    crush.oversample = 'none'
    crush.connect(first)
    first = crush
  }
  return first
}
