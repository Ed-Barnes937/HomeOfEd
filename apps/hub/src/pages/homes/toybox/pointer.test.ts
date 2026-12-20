import { describe, expect, it } from 'vitest'

import { createToyPointer } from './pointer.ts'

describe('the pointer a toy can read', () => {
  it('is nowhere until the pointer moves over the toy box', () => {
    expect(createToyPointer().current()).toBeNull()
  })

  it('tells every listener where the pointer is, and when it leaves', () => {
    const pointer = createToyPointer()
    const heard: unknown[] = []
    pointer.subscribe((at) => heard.push(at))

    pointer.move(120, 340)
    pointer.leave()

    expect(heard).toEqual([{ x: 120, y: 340 }, null])
    expect(pointer.current()).toBeNull()
  })

  it('stops telling a listener once it unsubscribes', () => {
    const pointer = createToyPointer()
    const heard: unknown[] = []
    const unsubscribe = pointer.subscribe((at) => heard.push(at))

    unsubscribe()
    pointer.move(1, 2)

    expect(heard).toEqual([])
    expect(pointer.current()).toEqual({ x: 1, y: 2 })
  })
})
