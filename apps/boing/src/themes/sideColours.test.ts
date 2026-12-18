import { describe, expect, it } from 'vitest'

import { allowedPairs, canTake, sidePairOf } from './sideColours.ts'

describe('the neighbour rule', () => {
  it('lets a side take a colour two or more steps round the wheel from the other side', () => {
    expect(canTake('orange', 'teal')).toBe(true)
    expect(canTake('orange', 'green')).toBe(true)
    expect(canTake('red', 'yellow')).toBe(true)
  })

  it('blocks the other side colour and the colours either side of it, round the wrap', () => {
    expect(canTake('teal', 'teal')).toBe(false)
    expect(canTake('green', 'teal')).toBe(false)
    expect(canTake('blue', 'teal')).toBe(false)
    expect(canTake('red', 'orange')).toBe(false)
    expect(canTake('orange', 'red')).toBe(false)
    expect(canTake('pink', 'red')).toBe(false)
  })

  it('leaves 20 pairs', () => {
    expect(allowedPairs()).toEqual([
      ['orange', 'green'],
      ['orange', 'teal'],
      ['orange', 'blue'],
      ['orange', 'purple'],
      ['orange', 'pink'],
      ['yellow', 'teal'],
      ['yellow', 'blue'],
      ['yellow', 'purple'],
      ['yellow', 'pink'],
      ['yellow', 'red'],
      ['green', 'blue'],
      ['green', 'purple'],
      ['green', 'pink'],
      ['green', 'red'],
      ['teal', 'purple'],
      ['teal', 'pink'],
      ['teal', 'red'],
      ['blue', 'pink'],
      ['blue', 'red'],
      ['purple', 'red'],
    ])
  })
})

describe('the stored side colours', () => {
  it('keeps a stored pair the rule allows, either way round', () => {
    expect(sidePairOf(['blue', 'orange'])).toEqual(['blue', 'orange'])
    expect(sidePairOf(['yellow', 'pink'])).toEqual(['yellow', 'pink'])
  })

  it('opens as orange and teal when nothing is stored or the stored pair breaks the rule', () => {
    expect(sidePairOf(null)).toEqual(['orange', 'teal'])
    expect(sidePairOf(['red', 'pink'])).toEqual(['orange', 'teal'])
    expect(sidePairOf(['blue', 'blue'])).toEqual(['orange', 'teal'])
    expect(sidePairOf(['orange', 'gold'])).toEqual(['orange', 'teal'])
    expect(sidePairOf(['orange', 'teal', 'blue'])).toEqual(['orange', 'teal'])
  })
})
