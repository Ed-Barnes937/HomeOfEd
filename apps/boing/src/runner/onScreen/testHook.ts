import { type Snapshot } from '../../engine/index.ts'

export const BOING_TEST_HOOK_KEY = '__boingTestHook'

export interface BoingTestHook {
  snapshot(): Snapshot
}
