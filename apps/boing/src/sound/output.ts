import { type SoundName } from './soundList.ts'
import { type Voice } from './voice.ts'

export interface SoundRequest {
  readonly sound: SoundName
  readonly voice: Voice
  readonly gain: number
  readonly pan: number
  readonly rate: number
  readonly chance: number
}

export interface SoundOutput {
  prepare(voices: readonly Voice[]): void
  play(request: SoundRequest): void
  silence(): void
}
