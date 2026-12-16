import { describe, expect, it } from 'vitest'

import { EDITOR_SOUNDS, MATCH_SOUNDS } from '../../sound/index.ts'
import { toyBox } from '../toyBox/index.ts'
import { neon } from './index.ts'

describe("neon's sounds", () => {
  it.each(MATCH_SOUNDS)('makes its own %s in code, not toy box voice', (name) => {
    expect(neon.sounds[name].kind).toBe('made')
    expect(neon.sounds[name]).not.toBe(toyBox.sounds[name])
  })

  it.each(EDITOR_SOUNDS)('plays the shared %s recording with a treatment of its own', (name) => {
    const shared = toyBox.sounds[name]
    const own = neon.sounds[name]
    if (shared.kind !== 'recorded' || own.kind !== 'recorded') throw new Error('not recorded')
    expect(own.file).toBe(shared.file)
    expect(own.takes).toEqual(shared.takes)
    expect(own.treatment).toBeDefined()
    expect(own.treatment).not.toEqual(shared.treatment)
  })
})
