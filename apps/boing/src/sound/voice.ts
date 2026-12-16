import { type SoundName } from './soundList.ts'

export interface VoiceTools {
  readonly context: BaseAudioContext
  readonly destination: AudioNode
  readonly at: number
  readonly rate: number
}

export interface MadeVoice {
  readonly kind: 'made'
  make(tools: VoiceTools): void
}

export interface Take {
  readonly start: number
  readonly duration: number
}

export interface Treatment {
  readonly rate?: number
  readonly filter?: {
    readonly type: 'lowpass' | 'highpass' | 'bandpass'
    readonly hz: number
    readonly q?: number
  }
}

export interface RecordedVoice {
  readonly kind: 'recorded'
  readonly file: string
  readonly takes: readonly Take[]
  readonly treatment?: Treatment
}

export type Voice = MadeVoice | RecordedVoice

export type SoundSet = Readonly<Record<SoundName, Voice>>
