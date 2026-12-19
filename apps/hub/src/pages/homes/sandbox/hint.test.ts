import { describe, expect, it } from 'vitest'

import { hintText } from './hint.ts'

describe('the sandbox hint', () => {
  it('names the marble tap and the sand drag on a desktop', () => {
    expect(hintText({ phone: false, marbles: true, sand: true })).toBe(
      'poke anything - tap empty space for a marble, drag for sand',
    )
  })

  it('is shorter on a phone', () => {
    expect(hintText({ phone: true, marbles: true, sand: true })).toBe(
      'tap for a marble, drag for sand',
    )
  })

  it('leaves out what the stage cannot do', () => {
    expect(hintText({ phone: false, marbles: true, sand: false })).toBe(
      'poke anything - tap empty space for a marble',
    )
    expect(hintText({ phone: true, marbles: false, sand: true })).toBe('drag for sand')
    expect(hintText({ phone: false, marbles: false, sand: false })).toBe('poke anything')
    expect(hintText({ phone: true, marbles: false, sand: false })).toBe('poke anything')
  })
})
