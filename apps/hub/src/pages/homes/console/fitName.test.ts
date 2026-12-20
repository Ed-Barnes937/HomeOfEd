import { describe, expect, it } from 'vitest'

import { fittedNameSize, largestNameSize } from './fitName.ts'

describe('the hero name size', () => {
  it('starts at 108px on a wide screen, 84px on a short wide one and 54px on a phone', () => {
    expect(largestNameSize({ width: 1440, height: 800 })).toBe(108)
    expect(largestNameSize({ width: 1280, height: 700 })).toBe(84)
    expect(largestNameSize({ width: 390, height: 844 })).toBe(54)
  })

  it('keeps the largest size when the name fits', () => {
    expect(fittedNameSize(108, () => true)).toBe(108)
  })

  it('shrinks two pixels at a time until the name fits', () => {
    expect(fittedNameSize(108, (size) => size <= 81)).toBe(80)
  })

  it('stops shrinking at 28px even when the name still does not fit', () => {
    expect(fittedNameSize(54, () => false)).toBe(28)
  })
})
