import { afterEach, describe, expect, it } from 'vitest'

import type { Level } from '../game/game.ts'
import { levels, toughFoes } from '../game/levels.ts'
import { journeyLevels, TEST_LEVELS_KEY } from './journeyLevels.ts'

const seam = globalThis as unknown as Record<string, unknown>

afterEach(() => {
  delete seam[TEST_LEVELS_KEY]
})

describe('the journey levels', () => {
  it('gives every level but the first a tough level: its map, cut and readout against its tough foe', () => {
    const { tough } = journeyLevels()

    expect(tough[0]).toBeUndefined()
    expect(tough[2]).toEqual({ ...levels[2], foe: toughFoes[2] })
    expect(tough.filter(Boolean)).toHaveLength(8)
  })

  it('lets a test swap the levels and their tough foes together', () => {
    const map: Level = { ...levels[0]!, foe: toughFoes[1] }
    seam[TEST_LEVELS_KEY] = { levels: [map, map], toughFoes: [toughFoes[8], null] }

    const swapped = journeyLevels()
    expect(swapped.levels).toEqual([map, map])
    expect(swapped.tough).toEqual([{ ...map, foe: toughFoes[8] }, undefined])
  })

  it('gives swapped levels no tough levels unless the test asks for them', () => {
    seam[TEST_LEVELS_KEY] = { levels: [levels[1]] }

    expect(journeyLevels().tough).toEqual([undefined])
  })
})
