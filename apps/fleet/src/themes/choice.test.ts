import { describe, expect, it } from 'vitest'

import { deepSpace } from './deepSpace.ts'
import { themeChoices, themeToUse } from './choice.ts'
import type { BuiltTheme } from './registry.ts'

const entries: readonly BuiltTheme[] = [
  { id: 'deep-space', unlock: { kind: 'start' }, theme: deepSpace },
  { id: 'chalkboard', unlock: { kind: 'level', level: 3 }, theme: deepSpace },
  { id: 'crayon', unlock: { kind: 'challenge' }, theme: deepSpace },
]
const noTough = { levels: new Set<number>(), finished: new Set<number>() }
const fresh = { finished: new Set<number>(), challengeMet: false, tough: noTough }

describe('theme choices', () => {
  it('lists every built theme in order, open or locked with the rule that opens it', () => {
    expect(themeChoices(entries, fresh)).toEqual([
      { id: 'deep-space', unlocked: true, unlock: { kind: 'start' } },
      { id: 'chalkboard', unlocked: false, unlock: { kind: 'level', level: 3 } },
      { id: 'crayon', unlocked: false, unlock: { kind: 'challenge' } },
    ])
  })

  it('opens a theme when its rule is met', () => {
    const progress = { finished: new Set([3]), challengeMet: true, tough: noTough }
    expect(themeChoices(entries, progress).map((c) => c.unlocked)).toEqual([true, true, true])
  })
})

describe('the theme to use', () => {
  const progress = { finished: new Set([3]), challengeMet: false, tough: noTough }

  it('is the chosen one when it is open', () => {
    expect(themeToUse(entries, 'chalkboard', progress).id).toBe('chalkboard')
  })

  it('falls back to the default when nothing is chosen, it is unknown, or it is still locked', () => {
    expect(themeToUse(entries, null, progress).id).toBe('deep-space')
    expect(themeToUse(entries, 'neon', progress).id).toBe('deep-space')
    expect(themeToUse(entries, 'crayon', progress).id).toBe('deep-space')
  })
})
