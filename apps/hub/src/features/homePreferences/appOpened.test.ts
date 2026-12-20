import { describe, expect, it } from 'vitest'

import { appOpenedBy } from './appOpened.ts'

const apps = [
  { id: 'boop', href: 'https://boop.homeofed.com' },
  { id: 'silt', href: 'https://silt.homeofed.com/play' },
  { id: 'heig', href: null },
]

describe('appOpenedBy', () => {
  it('names the app whose address the link goes to', () => {
    expect(appOpenedBy('https://boop.homeofed.com/', apps)).toBe('boop')
    expect(appOpenedBy('https://silt.homeofed.com/play', apps)).toBe('silt')
  })

  it('names nothing for a link to anywhere else', () => {
    expect(appOpenedBy('https://example.com/', apps)).toBeUndefined()
    expect(appOpenedBy('https://boop.homeofed.com/other', apps)).toBeUndefined()
    expect(appOpenedBy('https://homeofed.com/account', apps)).toBeUndefined()
  })
})
