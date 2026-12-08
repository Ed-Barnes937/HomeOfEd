import { describe, expect, it } from 'vitest'

import { isUnlocked, type PlayerProgress } from './unlock.ts'

const fresh: PlayerProgress = { finished: new Set(), challengeMet: false }

describe('a theme unlock rule against a player progress', () => {
  it('opens a start theme for a brand new player', () => {
    expect(isUnlocked({ kind: 'start' }, fresh)).toBe(true)
  })

  it('opens a level theme once that level is won, and not before', () => {
    const rule = { kind: 'level', level: 3 } as const
    expect(isUnlocked(rule, fresh)).toBe(false)
    expect(isUnlocked(rule, { ...fresh, finished: new Set([1, 2]) })).toBe(false)
    expect(isUnlocked(rule, { ...fresh, finished: new Set([1, 2, 3]) })).toBe(true)
  })

  it('counts the level won even when it was won out of order', () => {
    const rule = { kind: 'level', level: 6 } as const
    expect(isUnlocked(rule, { ...fresh, finished: new Set([6]) })).toBe(true)
    expect(isUnlocked(rule, { ...fresh, finished: new Set([5, 7]) })).toBe(false)
  })

  it('opens the challenge theme only once the challenge is met', () => {
    const rule = { kind: 'challenge' } as const
    const everyLevel = new Set([1, 2, 3, 4, 5, 6, 7, 8, 9])
    expect(isUnlocked(rule, { finished: everyLevel, challengeMet: false })).toBe(false)
    expect(isUnlocked(rule, { finished: everyLevel, challengeMet: true })).toBe(true)
  })
})
