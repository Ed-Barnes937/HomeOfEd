import { describe, expect, it } from 'vitest'

import { coreDestructionMapContext, loadMap } from '../maps/index.ts'
import { HAND_BUILT_MAP } from './handBuiltMap.ts'

describe('the page map', () => {
  it('is a saved map that loads through the same checks, unchanged', () => {
    expect(loadMap(HAND_BUILT_MAP, coreDestructionMapContext)).toEqual({
      ok: true,
      upgraded: false,
      map: HAND_BUILT_MAP,
    })
  })
})
