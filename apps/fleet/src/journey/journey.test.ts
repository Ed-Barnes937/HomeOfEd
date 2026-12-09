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
