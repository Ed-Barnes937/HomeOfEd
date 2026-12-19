import { describe, expect, it } from 'vitest'

import { journeyStops } from './journey.ts'

const states = (levels: number, finished: number[]) =>
  journeyStops(levels, new Set(finished)).map((stop) => stop.state)

describe('the journey', () => {
  it('opens level 1 and locks the rest, with the sandbox locked at the end', () => {
    expect(journeyStops(3, new Set())).toEqual([
      { kind: 'level', level: 1, state: 'next' },
      { kind: 'level', level: 2, state: 'locked' },
      { kind: 'level', level: 3, state: 'locked' },
      { kind: 'sandbox', state: 'locked' },
    ])
  })

  it('lights each finished level and opens the one after it', () => {
    expect(states(3, [1])).toEqual(['done', 'next', 'locked', 'locked'])
    expect(states(3, [1, 2])).toEqual(['done', 'done', 'next', 'locked'])
  })

  it('keeps every level lit and opens the sandbox once all are finished', () => {
    expect(states(2, [1])).toEqual(['done', 'next', 'locked'])
    expect(states(2, [1, 2])).toEqual(['done', 'done', 'next'])
  })
})

describe('the tough stops', () => {
  const toughOf = (finished: number[], toughFinished: number[]) =>
    journeyStops(3, new Set(finished), {
      levels: new Set([2, 3]),
      finished: new Set(toughFinished),
    }).map((stop) => (stop.kind === 'level' ? stop.tough : 'sandbox'))

  it('gives only the levels with a tough level a tough stop, locked until the level is finished', () => {
    expect(toughOf([], [])).toEqual([undefined, 'locked', 'locked', 'sandbox'])
    expect(toughOf([1], [])).toEqual([undefined, 'locked', 'locked', 'sandbox'])
  })

  it('opens a tough stop once its level is finished, and lights it once the tough level is won', () => {
    expect(toughOf([1, 2], [])).toEqual([undefined, 'open', 'locked', 'sandbox'])
    expect(toughOf([1, 2, 3], [2])).toEqual([undefined, 'done', 'open', 'sandbox'])
  })
})
