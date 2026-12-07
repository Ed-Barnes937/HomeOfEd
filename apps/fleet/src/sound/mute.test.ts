import { memoryStorage } from '@hoe/accounts'
import { describe, expect, it } from 'vitest'

import { MUTE_KEY, openMute } from './mute.ts'

describe('mute', () => {
  it('starts with sound on', () => {
    expect(openMute(memoryStorage()).muted).toBe(false)
  })

  it('remembers the choice the next time it is opened', () => {
    const storage = memoryStorage()
    openMute(storage).set(true)
    expect(openMute(storage).muted).toBe(true)
    expect(storage.getItem(MUTE_KEY)).toBe('true')
  })

  it('keeps the choice in memory when storage is missing', () => {
    const mute = openMute(null)
    mute.set(true)
    expect(mute.muted).toBe(true)
  })
})
