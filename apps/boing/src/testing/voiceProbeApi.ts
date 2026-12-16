import { type EditorSoundName, type MatchSoundName } from '../sound/index.ts'

export const VOICE_PROBE_KEY = '__boingVoiceProbe'

export interface VoiceMeasure {
  readonly durationMs: number
  readonly peak: number
  readonly dominantHz: number
  readonly highShare: number
}

export interface VoiceProbeApi {
  measure(theme: string, name: MatchSoundName, rate: number): Promise<VoiceMeasure>
  measureRecording(
    theme: string,
    name: EditorSoundName,
    bytes: string,
    treated: boolean,
  ): Promise<VoiceMeasure>
}
