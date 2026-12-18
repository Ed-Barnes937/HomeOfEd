import { describe, expect, it } from 'vitest'

import { winnerOf } from './winnerOf.ts'

describe('the winner of a finished match', () => {
  it('is the one side in first place', () => {
    expect(winnerOf([[0], [1]])).toBe(0)
    expect(winnerOf([[1], [0]])).toBe(1)
  })

  it('is no side when the first place is shared, a tie', () => {
    expect(winnerOf([[0, 1]])).toBeNull()
  })
})
