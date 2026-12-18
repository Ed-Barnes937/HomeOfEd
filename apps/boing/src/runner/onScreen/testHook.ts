import { type BoardMap, type Snapshot } from '../../engine/index.ts'
import { type Ghost } from '../../themes/index.ts'

export const BOING_TEST_HOOK_KEY = '__boingTestHook'

export interface BoingTestHook {
  readonly seed: number | null
  snapshot(): Snapshot
  ghost?(): Ghost | null
  build?(): BoardMap
  redraw?(): void
}
