import { memoryStorage } from '@hoe/accounts'
import { describe, expect, it } from 'vitest'

import { openChosenTheme, THEME_KEY } from './chosenTheme.ts'

describe('the chosen theme', () => {
  it('is nothing until the player chooses', () => {
    expect(openChosenTheme(memoryStorage()).id).toBeNull()
  })

  it('remembers the choice the next time it is opened', () => {
    const storage = memoryStorage()
    openChosenTheme(storage).set('pencil')
    expect(openChosenTheme(storage).id).toBe('pencil')
    expect(storage.getItem(THEME_KEY)).toBe('"pencil"')
  })

  it('keeps the choice in memory when storage is missing', () => {
    const chosen = openChosenTheme(null)
    chosen.set('pencil')
    expect(chosen.id).toBe('pencil')
  })

  it('ignores a stored value that is not an id', () => {
    const storage = memoryStorage()
    storage.setItem(THEME_KEY, '{"oops":1}')
    expect(openChosenTheme(storage).id).toBeNull()
  })
})
