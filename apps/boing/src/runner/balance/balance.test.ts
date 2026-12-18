import { describe, expect, it } from 'vitest'

import { ARENA, type BoardMap, STEPS_PER_SECOND } from '../../engine/index.ts'
import { PLAIN_STARTER } from '../../maps/index.ts'
import { FIRST_SEED } from '../../testing/seeds.ts'
import {
  formatReport,
  marksBroken,
  type MatchResult,
  type Outcome,
  playSeeds,
  seedCountOf,
  STALL_STEPS,
  summarise,
  swapBuilds,
} from './balance.ts'

const WHOLE_MATCH_TIMEOUT_MS = 30_000

const match = (outcome: Outcome, seconds: number): MatchResult => ({
  outcome,
  steps: seconds * STEPS_PER_SECOND,
})

describe('the stall cap', () => {
  it('is ten minutes at 1x', () => {
    expect(STALL_STEPS).toBe(10 * 60 * STEPS_PER_SECOND)
  })
})

describe('summarise', () => {
  it('counts each outcome and never gives a tie to a side', () => {
    const summary = summarise([
      match('A', 60),
      match('A', 80),
      match('B', 70),
      match('tie', 90),
      match('stall', 600),
    ])
    expect(summary).toMatchObject({ matches: 5, A: 2, B: 1, tie: 1, stall: 1 })
  })

  it('reports the shortest, middle and longest match in seconds', () => {
    const summary = summarise([match('A', 80), match('B', 60), match('A', 70)])
    expect(summary.seconds).toEqual({ shortest: 60, middle: 70, longest: 80 })
  })

  it('leaves out stalled matches when finding match lengths', () => {
    const summary = summarise([match('A', 60), match('stall', 600), match('B', 70)])
    expect(summary.seconds).toEqual({ shortest: 60, middle: 65, longest: 70 })
  })

  it('has no match lengths when nothing ended', () => {
    expect(summarise([match('stall', 600)]).seconds).toBeNull()
  })
})

describe('swapBuilds', () => {
  it('moves every part to the other side of the arena, turned to match, twins kept', () => {
    const map: BoardMap = {
      parts: [
        { id: 1, kind: 'cannon', x: 10, y: 48, turn: 23, size: 0, twin: 2 },
        { id: 2, kind: 'cannon', x: 100, y: 40, turn: 3, size: 0, twin: 1 },
      ],
    }
    expect(swapBuilds(map).parts).toEqual([
      { id: 1, kind: 'cannon', x: ARENA.width - 10, y: 48, turn: 13, size: 0, twin: 2 },
      { id: 2, kind: 'cannon', x: ARENA.width - 100, y: 40, turn: 9, size: 0, twin: 1 },
    ])
  })
})

describe('playSeeds', () => {
  it('plays the map once per seed, in order', async () => {
    const results = await playSeeds(PLAIN_STARTER, [FIRST_SEED])
    expect(results).toHaveLength(1)
    expect(['A', 'B']).toContain(results[0]!.outcome)
    expect(results[0]!.steps).toBeLessThan(STALL_STEPS)
  }, WHOLE_MATCH_TIMEOUT_MS)

  it('calls a match that reaches the cap a stall', async () => {
    const results = await playSeeds({ parts: [] }, [FIRST_SEED], { stallSteps: 120 })
    expect(results).toEqual([{ outcome: 'stall', steps: 120 }])
  })

  it('counts a match that ends on the last step under the cap as ended, one step short as a stall', async () => {
    const [ended] = await playSeeds(PLAIN_STARTER, [FIRST_SEED])
    const lastStep = ended!.steps

    expect(await playSeeds(PLAIN_STARTER, [FIRST_SEED], { stallSteps: lastStep })).toEqual([ended])
    expect(await playSeeds(PLAIN_STARTER, [FIRST_SEED], { stallSteps: lastStep - 1 })).toEqual([
      { outcome: 'stall', steps: lastStep - 1 },
    ])
  }, WHOLE_MATCH_TIMEOUT_MS)
})

describe('seedCountOf', () => {
  it('reads a whole number of seeds above nought', () => {
    expect(seedCountOf('200')).toBe(200)
    expect(seedCountOf('1')).toBe(1)
  })

  it.each(['abc', '0', '-5', '2.5', '', '12abc'])('refuses %j', (text) => {
    expect(seedCountOf(text)).toBeNull()
  })
})

describe('formatReport', () => {
  it('prints the four columns and the lengths, then the same with the builds swapped', () => {
    const report = formatReport('plain', summarise([match('A', 60)]), summarise([match('B', 70)]))
    expect(report).toContain('plain')
    expect(report).toMatch(/side A\s+side B\s+tie\s+stall/)
    expect(report).toMatch(/as built\s+1\s+0\s+0\s+0/)
    expect(report).toMatch(/swapped\s+0\s+1\s+0\s+0/)
    expect(report).toMatch(/shortest 60\.0s, middle 60\.0s, longest 60\.0s/)
    expect(report).toMatch(/shortest 70\.0s/)
  })
})

describe('marksBroken', () => {
  const sides = (A: number, B: number, stall = 0) =>
    summarise([
      ...Array.from({ length: A }, () => match('A', 70)),
      ...Array.from({ length: B }, () => match('B', 70)),
      ...Array.from({ length: stall }, () => match('stall', 600)),
    ])

  it('passes an even split with no stalls', () => {
    expect(marksBroken(sides(100, 100))).toEqual([])
  })

  it('allows exactly 60% and exactly 5%', () => {
    expect(marksBroken(sides(120, 70, 10))).toEqual([])
  })

  it('fails either side winning more than 60%', () => {
    expect(marksBroken(sides(121, 79))).toEqual([expect.stringContaining('side A')])
    expect(marksBroken(sides(79, 121))).toEqual([expect.stringContaining('side B')])
  })

  it('fails more than 5% stalling', () => {
    expect(marksBroken(sides(95, 94, 11))).toEqual([expect.stringContaining('stall')])
  })
})
