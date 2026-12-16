import { type FakeSoundOutput } from '../sound/index.ts'
import { type Theme } from '../themes/index.ts'

export const BOING_SOUND_KEY = '__boingSound'

export interface BoingSoundHook {
  readonly output: FakeSoundOutput
  readonly themes: readonly Theme[]
}
