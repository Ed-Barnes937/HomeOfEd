import { describe, expect, it } from 'vitest'

import { foePresets, foeStrengths } from '../game/foePresets.ts'
import { sandboxLevel } from './sandboxLevel.ts'
import { defaultSettings } from './sandboxSave.ts'

describe('a sandbox level', () => {
  it.each(foeStrengths)('plays the %s foe when that strength is chosen', (foe) => {
    expect(sandboxLevel({ ...defaultSettings, foe }, 1).foe).toEqual(foePresets[foe])
  })
})
