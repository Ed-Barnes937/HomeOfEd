import { describe, expect, it } from 'vitest'

import { pickModeFor } from './pickMode.ts'

describe('pickModeFor', () => {
  const rows = [
    { does: 'a phone in portrait counts up', width: 390, height: 844, mode: 'count-up' },
    { does: 'a phone in landscape counts up', width: 844, height: 390, mode: 'count-up' },
    { does: 'a tablet in portrait toggles', width: 820, height: 1180, mode: 'toggle' },
    { does: 'a tablet in landscape toggles', width: 1180, height: 820, mode: 'toggle' },
    { does: 'a desktop toggles', width: 1440, height: 900, mode: 'toggle' },
    { does: 'a short side of 599 counts up', width: 599, height: 900, mode: 'count-up' },
    { does: 'a short side of 600 toggles', width: 600, height: 900, mode: 'toggle' },
  ] as const
  it.each(rows)('$does', ({ width, height, mode }) => {
    expect(pickModeFor(width, height)).toBe(mode)
  })
})
