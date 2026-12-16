import { useEffect } from 'react'

import { type MatchSoundName } from '../sound/index.ts'
import { THEMES } from '../themes/index.ts'
import { VOICE_PROBE_KEY, type VoiceMeasure, type VoiceProbeApi } from './voiceProbeApi.ts'

const SAMPLE_RATE = 44100
const LONGEST_SECONDS = 3
const SILENT = 0.001
const WINDOW = 8192
const HIGH_HZ = 4000

function spectrum(samples: Float32Array, from: number): Float64Array {
  const real = new Float64Array(WINDOW)
  const imag = new Float64Array(WINDOW)
  for (let at = 0; at < WINDOW && from + at < samples.length; at++) {
    const hann = 0.5 - 0.5 * Math.cos((2 * Math.PI * at) / (WINDOW - 1))
    real[at] = samples[from + at]! * hann
  }
  for (let at = 1, swap = 0; at < WINDOW; at++) {
    let bit = WINDOW >> 1
    for (; swap & bit; bit >>= 1) swap ^= bit
    swap ^= bit
    if (at < swap) {
      ;[real[at], real[swap]] = [real[swap]!, real[at]!]
      ;[imag[at], imag[swap]] = [imag[swap]!, imag[at]!]
    }
  }
  for (let size = 2; size <= WINDOW; size <<= 1) {
    const turn = (-2 * Math.PI) / size
    for (let start = 0; start < WINDOW; start += size) {
      for (let at = 0; at < size / 2; at++) {
        const cos = Math.cos(turn * at)
        const sin = Math.sin(turn * at)
        const even = start + at
        const odd = even + size / 2
        const oddReal = real[odd]! * cos - imag[odd]! * sin
        const oddImag = real[odd]! * sin + imag[odd]! * cos
        real[odd] = real[even]! - oddReal
        imag[odd] = imag[even]! - oddImag
        real[even] = real[even]! + oddReal
        imag[even] = imag[even]! + oddImag
      }
    }
  }
  const power = new Float64Array(WINDOW / 2)
  for (let bin = 0; bin < WINDOW / 2; bin++) power[bin] = real[bin]! ** 2 + imag[bin]! ** 2
  return power
}

function measureSamples(samples: Float32Array): VoiceMeasure {
  let peak = 0
  let onset = -1
  let last = 0
  samples.forEach((sample, at) => {
    const size = Math.abs(sample)
    peak = Math.max(peak, size)
    if (size > SILENT) {
      if (onset < 0) onset = at
      last = at
    }
  })
  const power = spectrum(samples, Math.max(onset, 0))
  const hzPerBin = SAMPLE_RATE / WINDOW
  let loudest = 1
  let total = 0
  let high = 0
  for (let bin = 1; bin < power.length; bin++) {
    total += power[bin]!
    if (bin * hzPerBin >= HIGH_HZ) high += power[bin]!
    if (power[bin]! > power[loudest]!) loudest = bin
  }
  return {
    durationMs: ((last + 1) / SAMPLE_RATE) * 1000,
    peak,
    dominantHz: loudest * hzPerBin,
    highShare: total > 0 ? high / total : 0,
  }
}

async function measure(theme: string, name: MatchSoundName, rate: number): Promise<VoiceMeasure> {
  const sounds = THEMES.find((each) => each.name === theme)?.sounds
  if (!sounds) throw new Error(`there is no theme called "${theme}"`)
  const voice = sounds[name]
  if (voice.kind !== 'made') throw new Error(`"${name}" is not made in code`)
  const context = new OfflineAudioContext(1, SAMPLE_RATE * LONGEST_SECONDS, SAMPLE_RATE)
  voice.make({ context, destination: context.destination, at: 0, rate })
  const rendered = await context.startRendering()
  return measureSamples(rendered.getChannelData(0))
}

export function VoiceProbe() {
  useEffect(() => {
    const api: VoiceProbeApi = { measure }
    ;(window as unknown as Record<string, VoiceProbeApi>)[VOICE_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, VoiceProbeApi | undefined>)[VOICE_PROBE_KEY]
    }
  }, [])

  return <div data-testid="voice-probe" />
}
