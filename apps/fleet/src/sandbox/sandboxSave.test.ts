import { memoryStorage, type StorageLike } from '@hoe/accounts'
import { describe, expect, it } from 'vitest'

import { defaultSettings, openSandbox, SANDBOX_KEY } from './sandboxSave.ts'

function refusedStorage(): StorageLike {
  const refuse = () => {
    throw new DOMException('storage refused', 'SecurityError')
  }
  return {
    getItem: refuse,
    setItem: refuse,
    removeItem: refuse,
    key: refuse,
    get length() {
      return refuse()
    },
    clear: refuse,
  }
}

describe('the sandbox save', () => {
  it('starts on the default settings with no streak and the challenge not met', () => {
    const sandbox = openSandbox(memoryStorage())

    expect(sandbox.settings).toEqual(defaultSettings)
    expect(sandbox.challenge).toEqual({ streak: 0, met: false })
  })

  it('remembers chosen settings and the challenge the next time it is opened', () => {
    const storage = memoryStorage()
    const sandbox = openSandbox(storage)
    sandbox.choose({ cut: 3, size: 'large' })
    sandbox.choose({ readout: 'ships', foe: 'toughest' })
    sandbox.record('toughest', 'won')

    const reopened = openSandbox(storage)
    expect(reopened.settings).toEqual({ cut: 3, readout: 'ships', foe: 'toughest', size: 'large' })
    expect(reopened.challenge).toEqual({ streak: 1, met: false })
  })

  it('reads unreadable or unknown stored values as the defaults', () => {
    const storage = memoryStorage()
    storage.setItem(SANDBOX_KEY, '{not json')
    expect(openSandbox(storage).settings).toEqual(defaultSettings)

    storage.setItem(
      SANDBOX_KEY,
      JSON.stringify({
        settings: { cut: 5, readout: 'ships', foe: 'fierce', size: 'large' },
        challenge: { streak: 'two', met: 'yes' },
      }),
    )
    const sandbox = openSandbox(storage)
    expect(sandbox.settings).toEqual({ ...defaultSettings, readout: 'ships', size: 'large' })
    expect(sandbox.challenge).toEqual({ streak: 0, met: false })
  })

  it('reads a stored streak outside 0 to the challenge length as the nearest end', () => {
    const storage = memoryStorage()
    const storeStreak = (streak: number) =>
      storage.setItem(SANDBOX_KEY, JSON.stringify({ challenge: { streak, met: false } }))

    storeStreak(99)
    expect(openSandbox(storage).challenge.streak).toBe(3)

    storeStreak(-3)
    expect(openSandbox(storage).challenge.streak).toBe(0)
  })

  it('keeps playing with refused storage: choices and the streak are held for the session', () => {
    const sandbox = openSandbox(refusedStorage())

    expect(sandbox.settings).toEqual(defaultSettings)
    expect(sandbox.choose({ cut: 2 })).toEqual({ ...defaultSettings, cut: 2 })
    expect(sandbox.record('toughest', 'won')).toEqual({ streak: 1, met: false })
    expect(sandbox.challenge).toEqual({ streak: 1, met: false })
  })
})
