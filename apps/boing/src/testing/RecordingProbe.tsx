import { useEffect } from 'react'

import { type EditorSoundName, treatmentInto } from '../sound/index.ts'
import { type Theme, THEMES } from '../themes/index.ts'
import { RECORDING_PROBE_KEY, type RecordingProbeApi } from './recordingProbeApi.ts'
import { measureSamples } from './VoiceProbe.tsx'
import { type VoiceMeasure } from './voiceProbeApi.ts'

const SAMPLE_RATE = 44100
const LONGEST_SECONDS = 3

async function measure(
  theme: Theme,
  name: EditorSoundName,
  bytes: string,
  treated: boolean,
): Promise<VoiceMeasure> {
  const voice = theme.sounds[name]
  if (voice.kind !== 'recorded') throw new Error(`"${name}" is not a recording`)
  const context = new OfflineAudioContext(1, SAMPLE_RATE * LONGEST_SECONDS, SAMPLE_RATE)
  const data = Uint8Array.from(atob(bytes), (char) => char.charCodeAt(0))
  const source = context.createBufferSource()
  source.buffer = await context.decodeAudioData(data.buffer)
  if (treated) {
    source.playbackRate.value = voice.treatment?.pitch ?? 1
    source.connect(treatmentInto(context, voice.treatment, context.destination))
  } else {
    source.connect(context.destination)
  }
  const take = voice.takes[0]!
  source.start(0, take.start, take.duration)
  const rendered = await context.startRendering()
  return measureSamples(rendered.getChannelData(0))
}

export function RecordingProbe({ themeName }: { readonly themeName: string }) {
  useEffect(() => {
    const theme = THEMES.find(({ name }) => name === themeName)
    if (!theme) throw new Error(`no theme called "${themeName}"`)
    const api: RecordingProbeApi = {
      measure: (name, bytes, treated) => measure(theme, name, bytes, treated),
    }
    ;(window as unknown as Record<string, RecordingProbeApi>)[RECORDING_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, RecordingProbeApi | undefined>)[
        RECORDING_PROBE_KEY
      ]
    }
  }, [themeName])

  return <div data-testid="recording-probe" />
}
