import { describe, expect, it } from 'vitest'

import { ARENA, type Point } from '../../engine/index.ts'
import { ringLayout } from './ringLayout.ts'

const BUTTON = 6.7
const CANNON_RADIUS = 2
const CANNON_RING = [180, 0, 240, 120]

describe('the ring in a corner', () => {
  for (const at of [
    { x: 2, y: 2 },
    { x: ARENA.width - 2, y: 2 },
    { x: 2, y: ARENA.height - 2 },
    { x: ARENA.width - 2, y: ARENA.height - 2 },
  ]) {
    it(`hugs a part at ${at.x},${at.y} with its nearest buttons and keeps the rest close`, () => {
      const spots = ringLayout({
        at,
        button: BUTTON,
        angles: CANNON_RING,
        gapToPart: (spot) => Math.max(0, distance(spot, at) - CANNON_RADIUS),
      }).map((offset) => ({ x: at.x + offset.x, y: at.y + offset.y }))

      const reaches = spots.map((spot) => distance(spot, at))
      expect(Math.min(...reaches)).toBeLessThanOrEqual(1.25 * BUTTON)
      expect(Math.max(...reaches)).toBeLessThanOrEqual(2.25 * BUTTON)
      for (const spot of spots) {
        expect(distance(spot, at) - CANNON_RADIUS).toBeGreaterThanOrEqual(BUTTON / 2)
        expect(spot.x - BUTTON / 2).toBeGreaterThanOrEqual(0)
        expect(spot.y - BUTTON / 2).toBeGreaterThanOrEqual(0)
        expect(spot.x + BUTTON / 2).toBeLessThanOrEqual(ARENA.width)
        expect(spot.y + BUTTON / 2).toBeLessThanOrEqual(ARENA.height)
        for (const other of spots) {
          if (other !== spot) expect(distance(spot, other)).toBeGreaterThanOrEqual(BUTTON)
        }
      }
    })
  }
})

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
