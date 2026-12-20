import { describe, expect, it } from 'vitest'

import { EMPTY_ARENA } from './starters.ts'
import { named, typedName } from './mapName.ts'

describe('typing a map name', () => {
  it('takes at most 24 characters, counting each emoji as one', () => {
    expect(typedName('Big red castle on a hills')).toBe('Big red castle on a hill')
    expect(typedName('🏰'.repeat(30))).toBe('🏰'.repeat(24))
  })

  it('leaves out control characters and keeps spaces while typing', () => {
    expect(typedName('Big\ncastle\u0000 ')).toBe('Bigcastle ')
  })
})

describe('naming a map', () => {
  it('gives the map the typed name, trimmed', () => {
    expect(named(EMPTY_ARENA, '  Castle ')).toEqual({ ...EMPTY_ARENA, name: 'Castle' })
  })

  it('takes the name away when the typed name is blank', () => {
    expect(named({ ...EMPTY_ARENA, name: 'Castle' }, '  ')).toEqual(EMPTY_ARENA)
    expect(named({ ...EMPTY_ARENA, name: 'Castle' }, undefined)).toEqual(EMPTY_ARENA)
  })
})
