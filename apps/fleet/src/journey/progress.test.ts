import { memoryStorage, type StorageLike } from '@hoe/accounts'
import { describe, expect, it } from 'vitest'

import { openProgress, PROGRESS_KEY } from './progress.ts'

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

describe('progress', () => {
  it('starts with no level finished', () => {
    expect([...openProgress(memoryStorage()).finished]).toEqual([])
  })

  it('remembers a finished level the next time it is opened', () => {
    const storage = memoryStorage()
    openProgress(storage).finish(1)

    expect([...openProgress(storage).finished]).toEqual([1])
  })

  it('keeps finished levels in order without repeats', () => {
    const progress = openProgress(memoryStorage())
    progress.finish(2)
    progress.finish(1)

    expect([...progress.finish(2)]).toEqual([1, 2])
  })

  it('reads unreadable stored progress as nothing finished', () => {
    const storage = memoryStorage()
    storage.setItem(PROGRESS_KEY, '{not json')

    expect([...openProgress(storage).finished]).toEqual([])
  })

  it('keeps playing with refused storage: finishes are held for the session', () => {
    const progress = openProgress(refusedStorage())

    expect([...progress.finished]).toEqual([])
    expect([...progress.finish(1)]).toEqual([1])
    expect([...progress.finished]).toEqual([1])
  })

  it('opens with no storage at all', () => {
    expect([...openProgress(null).finish(1)]).toEqual([1])
  })

  it('remembers finished tough levels apart from finished levels', () => {
    const storage = memoryStorage()
    const progress = openProgress(storage)
    progress.finish(2)
    expect([...progress.finishTough(2)]).toEqual([2])

    const reopened = openProgress(storage)
    expect([...reopened.finished]).toEqual([2])
    expect([...reopened.toughFinished]).toEqual([2])
  })

  it('keeps finished levels when a tough level is won, and the other way round', () => {
    const storage = memoryStorage()
    openProgress(storage).finish(1)
    openProgress(storage).finishTough(3)
    openProgress(storage).finish(2)

    expect([...openProgress(storage).finished]).toEqual([1, 2])
    expect([...openProgress(storage).toughFinished]).toEqual([3])
  })

  it('reads a save from before tough levels as no tough level finished', () => {
    const storage = memoryStorage()
    storage.setItem(PROGRESS_KEY, JSON.stringify({ finished: [1, 2] }))

    expect([...openProgress(storage).finished]).toEqual([1, 2])
    expect([...openProgress(storage).toughFinished]).toEqual([])
  })

  it('holds a won tough level for the session with refused storage', () => {
    const progress = openProgress(refusedStorage())

    expect([...progress.finishTough(4)]).toEqual([4])
    expect([...progress.toughFinished]).toEqual([4])
  })
})
