import { type EditorSoundName } from '../sound/index.ts'
import { type VoiceMeasure } from './voiceProbeApi.ts'

export const RECORDING_PROBE_KEY = '__boingRecordingProbe'

export interface RecordingProbeApi {
  measure(name: EditorSoundName, bytes: string, treated: boolean): Promise<VoiceMeasure>
}
