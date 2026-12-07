import { describe, expect, it } from 'vitest'

import { createRandom } from './random.ts'

function draw(seed: number, count: number): number[] {
  const next = createRandom(seed)
  return Array.from({ length: count }, next)
}

describe('the seeded random source', () => {
  it('gives the same sequence for the same seed', () => {
    expect(draw(7, 20)).toEqual(draw(7, 20))
  })

  it('gives a different sequence for a different seed', () => {
    expect(draw(7, 20)).not.toEqual(draw(8, 20))
  })

  it('stays within 0 up to but not including 1', () => {
    for (const value of draw(3, 1000)) {
      expect(value).toBeGreaterThanOrEqual(0)
      expect(value).toBeLessThan(1)
    }
  })
})
