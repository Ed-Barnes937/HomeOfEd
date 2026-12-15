import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { CORE_DESTRUCTION, type MapContext } from './savedMap.ts'

export const coreDestructionMapContext: MapContext = {
  mode: CORE_DESTRUCTION,
  kinds: partKindsFor(coreDestruction()),
}
