import { describe, expect, it } from 'vitest'

import { STARTERS } from '../../maps/index.ts'
import { FIRST_SEED } from '../../testing/seeds.ts'
import { marksBroken, playSeeds, seedsFrom, summarise } from './balance.ts'

const SEEDS = seedsFrom(FIRST_SEED, 200)

describe('every starter, over 200 fixed seeds', () => {
  it.each(Object.entries(STARTERS))('%s stays within the marks', async (_name, starter) => {
    const summary = summarise(await playSeeds(starter, SEEDS))
    expect(marksBroken(summary)).toEqual([])
  })
})
