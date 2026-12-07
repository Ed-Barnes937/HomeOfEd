import { describe, expect, it } from 'vitest'

import { MAP_HEIGHT, MAP_WIDTH, type LevelPlanet, type Owner } from './game.ts'
import { generateMap, mapSizes } from './mapGenerator.ts'

const SEEDS = Array.from({ length: 30 }, (_, i) => i + 1)

const mirrorOwner: Record<Owner, Owner> = { you: 'foe', foe: 'you', neutral: 'neutral' }

function twinOf(map: readonly LevelPlanet[], p: LevelPlanet): LevelPlanet | undefined {
  return map.find(
    (q) =>
      Math.abs(q.x - (1 - p.x)) < 1e-9 &&
      Math.abs(q.y - (1 - p.y)) < 1e-9 &&
      q.radius === p.radius &&
      q.ships === p.ships &&
      q.owner === mirrorOwner[p.owner],
  )
}

const inMapUnits = (p: LevelPlanet) => ({ x: p.x * MAP_WIDTH, y: p.y * MAP_HEIGHT, r: p.radius })

describe.each(mapSizes)('a generated %s map', (size) => {
  it('gives you one home planet and the foe its mirror image', () => {
    for (const seed of SEEDS) {
      const map = generateMap(size, seed)
      expect(map.filter((p) => p.owner === 'you')).toHaveLength(1)
      expect(map.filter((p) => p.owner === 'foe')).toHaveLength(1)
    }
  })

  it('mirrors every planet through the middle for the other side', () => {
    for (const seed of SEEDS) {
      const map = generateMap(size, seed)
      for (const p of map) expect(twinOf(map, p)).toBeDefined()
    }
  })

  it('adds neutrals around the middle', () => {
    for (const seed of SEEDS) {
      const middle = generateMap(size, seed).filter(
        (p) => p.owner === 'neutral' && Math.abs(p.x - 0.5) < 0.15,
      )
      expect(middle.length).toBeGreaterThanOrEqual(2)
    }
  })

  it('keeps every planet inside the map and clear of the others', () => {
    for (const seed of SEEDS) {
      const planets = generateMap(size, seed).map(inMapUnits)
      planets.forEach((p, i) => {
        expect(p.x - p.r).toBeGreaterThanOrEqual(0)
        expect(p.x + p.r).toBeLessThanOrEqual(MAP_WIDTH)
        expect(p.y - p.r).toBeGreaterThanOrEqual(0)
        expect(p.y + p.r).toBeLessThanOrEqual(MAP_HEIGHT)
        for (const q of planets.slice(i + 1)) {
          expect(Math.hypot(p.x - q.x, p.y - q.y)).toBeGreaterThan(p.r + q.r)
        }
      })
    }
  })

  it('is the same map for the same seed and a different map for another seed', () => {
    expect(generateMap(size, 7)).toEqual(generateMap(size, 7))
    expect(generateMap(size, 7)).not.toEqual(generateMap(size, 8))
  })
})

it('puts more planets on bigger maps', () => {
  const counts = mapSizes.map((size) => generateMap(size, 1).length)
  expect(counts).toEqual([...counts].sort((a, b) => a - b))
  expect(new Set(counts).size).toBe(mapSizes.length)
})
