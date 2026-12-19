import { describe, expect, it } from 'vitest'

import { builtThemes, defaultTheme, themeRegistry } from './registry.ts'
import { isUnlocked } from './unlock.ts'

const fresh = {
  finished: new Set<number>(),
  challengeMet: false,
  tough: { levels: new Set([2, 3]), finished: new Set<number>() },
}

describe('the theme registry', () => {
  it('defines every theme of the foundation, themes and difficulty epics with its unlock rule', () => {
    const rules = Object.fromEntries(themeRegistry.map((entry) => [entry.id, entry.unlock]))
    expect(rules).toEqual({
      'deep-space': { kind: 'start' },
      'solar-system': { kind: 'start' },
      pencil: { kind: 'start' },
      chalkboard: { kind: 'level', level: 3 },
      neon: { kind: 'level', level: 6 },
      islands: { kind: 'level', level: 9 },
      crayon: { kind: 'challenge' },
      aurora: { kind: 'tough' },
    })
  })

  it('makes Deep space the default: built and open to a brand new player', () => {
    expect(defaultTheme.id).toBe('deep-space')
    expect(builtThemes).toContain(defaultTheme)
    expect(isUnlocked(defaultTheme.unlock, fresh)).toBe(true)
  })

  it('opens Solar system to a brand new player', () => {
    const solar = builtThemes.find((entry) => entry.id === 'solar-system')
    expect(solar && isUnlocked(solar.unlock, fresh)).toBe(true)
  })

  it('lists only the themes that are built, so an unbuilt theme can never be shown', () => {
    expect(builtThemes.map((entry) => entry.id)).toEqual([
      'deep-space',
      'solar-system',
      'pencil',
      'chalkboard',
    ])
    for (const entry of builtThemes) expect(entry.theme).not.toBeNull()
  })

  it('keeps Chalkboard locked until level 3 is won', () => {
    const chalkboard = builtThemes.find((entry) => entry.id === 'chalkboard')!
    expect(isUnlocked(chalkboard.unlock, fresh)).toBe(false)
    expect(isUnlocked(chalkboard.unlock, { ...fresh, finished: new Set([1, 2]) })).toBe(false)
    expect(isUnlocked(chalkboard.unlock, { ...fresh, finished: new Set([1, 2, 3]) })).toBe(true)
  })
})
