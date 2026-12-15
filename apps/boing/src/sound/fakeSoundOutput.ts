import { type SoundOutput, type SoundRequest } from './output.ts'
import { SOUND_LIST, type SoundName } from './soundList.ts'
import { type Voice } from './voice.ts'

export class FakeSoundOutput implements SoundOutput {
  readonly played: SoundRequest[] = []
  silences = 0
  prepared: readonly Voice[] = []

  prepare(voices: readonly Voice[]): void {
    this.prepared = voices
  }

  play(request: SoundRequest): void {
    this.played.push(request)
  }

  silence(): void {
    this.silences += 1
  }

  playedNames(): SoundName[] {
    return this.played.map(({ sound }) => sound)
  }
}

const SILENT_VOICE: Voice = { kind: 'made', make: () => {} }

export function fakeSoundSet(): Record<SoundName, Voice> {
  return Object.fromEntries(SOUND_LIST.map((name) => [name, SILENT_VOICE])) as Record<
    SoundName,
    Voice
  >
}
