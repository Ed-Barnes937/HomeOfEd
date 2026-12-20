import { describe, expect, it } from 'vitest'

import { ARENA, type Point } from '../../engine/index.ts'
import { coreDestruction } from '../../modes/index.ts'
import { partKindsFor } from '../../parts/index.ts'
import { gapTo, keepInside, ringOf } from './build.ts'
import { ringLayout } from './ringLayout.ts'

const BUTTON = 6.7
const CANNON_RADIUS = 2
const CANNON_RING = [180, 0, 240, 120]
const PROPERTY_MS = 60_000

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

describe('every ring, wherever its part stands', () => {
  const xs = [0, 5, 9, 30, 60, 111, 115, ARENA.width]
  const ys = [0, 5, 9, 36, 63, 67, ARENA.height]
  const buttons = [6.5, 10]

  for (const kind of partKindsFor(coreDestruction())) {
    const sizes = kind.sizes
      ? [kind.startSize ?? kind.sizes.smallest, kind.sizes.largest]
      : [kind.startSize ?? 0]
    const turns = kind.turns ? [0, 3, 6, 9] : [0]
    const angles = ringOf(kind).map((_, i) => i * 60)
    const parts = [...new Set(sizes)].flatMap((size) =>
      turns.flatMap((turn) =>
        xs.flatMap((x) =>
          ys.map((y) => {
            const placement = { x, y, turn, size }
            return { id: 1, kind: kind.name, turn, size, ...keepInside(kind, placement) }
          }),
        ),
      ),
    )

    it(
      `keeps a ${kind.name}'s ring inside the arena, its buttons apart and off the part`,
      () => {
        for (const button of buttons) {
          for (const part of parts) {
            const gapToPart = (spot: Point) => gapTo(kind, part, spot)
            const spots = ringLayout({ at: part, button, angles, gapToPart }).map((offset) => ({
              x: part.x + offset.x,
              y: part.y + offset.y,
            }))
            const where = `button ${button}, size ${part.size}, turn ${part.turn} at ${part.x},${part.y}`
            for (const spot of spots) {
              expect(spot.x - button / 2, where).toBeGreaterThan(0)
              expect(spot.y - button / 2, where).toBeGreaterThan(0)
              expect(spot.x + button / 2, where).toBeLessThan(ARENA.width)
              expect(spot.y + button / 2, where).toBeLessThan(ARENA.height)
              expect(gapToPart(spot), where).toBeGreaterThanOrEqual(button / 2)
              for (const other of spots) {
                if (other !== spot)
                  expect(distance(spot, other), where).toBeGreaterThanOrEqual(button)
              }
            }
          }
        }
      },
      PROPERTY_MS,
    )
  }
})

function distance(a: Point, b: Point): number {
  return Math.hypot(a.x - b.x, a.y - b.y)
}
