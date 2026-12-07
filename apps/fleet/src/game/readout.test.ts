import { describe, expect, it } from 'vitest'

import { createGame, type Cut, type Level, type ReadoutForm } from './game.ts'
import { readoutText, refusalProgress, REFUSAL_SECONDS } from './readout.ts'

function levelWith(cut: Cut, readout: ReadoutForm, ships: number): Level {
  return { cut, readout, planets: [{ x: 0.5, y: 0.5, radius: 30, owner: 'you', ships }] }
}

describe('pick values and send sizes for each cut', () => {
  const sendSizes: [Cut, number, number[]][] = [
    [2, 20, [10, 20]],
    [3, 20, [7, 13, 20]],
    [4, 20, [5, 10, 15, 20]],
    [8, 20, [3, 5, 8, 10, 13, 15, 18, 20]],
  ]
  it.each(sendSizes)('a %i-cut of 20 ships picks %j ships for 1..n slices', (cut, ships, sizes) => {
    const game = createGame(levelWith(cut, 'ships', ships), 1)
    const values = Array.from({ length: cut }, (_, i) => game.pickValue(0, i + 1))
    expect(values.slice(0, sizes.length)).toEqual(sizes.slice(0, values.length))
  })

  it('sends exactly the picked value and leaves the rest', () => {
    const game = createGame(levelWith(3, 'ships', 20), 1)
    expect(game.send(0, 0, 1)).toBe('sent')
    expect(game.fleets[0]?.ships).toBe(7)
    expect(game.planet(0).ships).toBe(13)
  })
})

describe('readout text', () => {
  it('ships form shows only the ship count', () => {
    expect(readoutText('ships', 8, 2, 5)).toEqual({ ships: 5, fraction: null, percent: null })
  })

  it('fraction form adds the unsimplified fraction', () => {
    expect(readoutText('fraction', 4, 2, 10)).toEqual({
      ships: 10,
      fraction: { numerator: 2, denominator: 4 },
      percent: null,
    })
    expect(readoutText('fraction', 8, 4, 10).fraction).toEqual({ numerator: 4, denominator: 8 })
  })

  it('percent form adds a whole-number percent, rounded', () => {
    expect(readoutText('percent', 3, 1, 7)).toEqual({
      ships: 7,
      fraction: { numerator: 1, denominator: 3 },
      percent: 33,
    })
    expect(readoutText('percent', 3, 2, 7).percent).toBe(67)
    expect(readoutText('percent', 8, 3, 7).percent).toBe(38)
    expect(readoutText('percent', 8, 8, 7).percent).toBe(100)
  })
})

describe('the refusal sign', () => {
  it('runs from 0 to 1 over its duration and then ends', () => {
    expect(refusalProgress(1000, 1000)).toBe(0)
    expect(refusalProgress(1000, 1000 + (REFUSAL_SECONDS * 1000) / 2)).toBeCloseTo(0.5)
    expect(refusalProgress(1000, 1000 + REFUSAL_SECONDS * 1000 + 1)).toBeNull()
  })

  it('is absent when nothing was refused', () => {
    expect(refusalProgress(null, 5000)).toBeNull()
  })
})
