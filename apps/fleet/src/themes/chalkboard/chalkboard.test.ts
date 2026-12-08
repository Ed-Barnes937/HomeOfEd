import { describe, expect, it } from 'vitest'

import { recordDrawing, type Point } from '../../testing/recordingCanvas.ts'
import { chalkboard } from './chalkboard.ts'

const UNIT = 1

const ringOf = (x: number, y: number) =>
  recordDrawing((ctx) =>
    chalkboard.drawPlanet(ctx, { x, y, radius: 30, owner: 'you', ships: null }, UNIT),
  )
    .filter((paint) => paint.kind === 'stroke')
    .map((paint) => paint.points)
    .find((points) => points.some((p) => Math.hypot(p.x - x, p.y - y) > 31))!

const reachOf = (points: Point[], x: number, y: number) =>
  points.map((p) => Math.round(Math.hypot(p.x - x, p.y - y) * 100) / 100)

describe('Chalkboard draws by hand', () => {
  it('draws a planet ring with a chalk wobble, not a perfect circle', () => {
    const reach = reachOf(ringOf(400, 300), 400, 300)
    expect(Math.max(...reach) - Math.min(...reach)).toBeGreaterThan(0.5)
  })

  it('gives each planet its own wobble, seeded from the planet', () => {
    expect(reachOf(ringOf(400, 300), 400, 300)).not.toEqual(reachOf(ringOf(200, 120), 200, 120))
  })
})
