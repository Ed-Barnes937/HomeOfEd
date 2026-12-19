import { describe, expect, it } from 'vitest'

import { type Field, type Flock, centreOf, createFlock, scatter, stepFlock } from './flock.ts'

const openField = (occupied: (x: number, y: number) => boolean = () => false): Field => ({
  width: 600,
  floorY: 400,
  occupied,
})

const flockAt = (points: readonly [number, number][], heading: [number, number]): Flock => {
  const flock = createFlock(points.length)
  points.forEach(([x, y], i) => {
    flock.x[i] = x
    flock.y[i] = y
    flock.vx[i] = heading[0]
    flock.vy[i] = heading[1]
  })
  return flock
}

const run = (flock: Flock, field: Field, goal: Parameters<typeof stepFlock>[2], frames: number) => {
  for (let frame = 0; frame < frames; frame++) stepFlock(flock, field, goal)
}

describe('stepFlock', () => {
  it('swirls round the pointer it follows, from 300px away', () => {
    const flock = flockAt(
      [
        [100, 100],
        [110, 104],
        [96, 112],
        [120, 96],
        [104, 120],
      ],
      [1, 0],
    )
    const pointer = { x: 380, y: 220, eager: true }

    run(flock, openField(), pointer, 300)
    let distance = 0
    for (let frame = 0; frame < 100; frame++) {
      stepFlock(flock, openField(), pointer)
      const centre = centreOf(flock)
      distance += Math.hypot(centre.x - pointer.x, centre.y - pointer.y) / 100
    }

    expect(distance).toBeLessThan(100)
  })

  it('turns away from a solid block in its path and flies round it', () => {
    const block = (x: number, y: number) => x >= 200 && x < 260 && y >= 60 && y < 140
    const field = openField(block)
    const flock = flockAt([[120, 100]], [2.6, 0])
    const beyond = { x: 420, y: 100, eager: false }
    let entered = false

    for (let frame = 0; frame < 200; frame++) {
      stepFlock(flock, field, beyond)
      if (block(flock.x[0]!, flock.y[0]!)) entered = true
    }

    expect(entered).toBe(false)
    expect(flock.x[0]).toBeGreaterThan(280)
  })

  it('scatters away from a poke, leaving distant boids alone', () => {
    const flock = flockAt(
      [
        [300, 200],
        [312, 204],
        [292, 190],
        [306, 214],
        [560, 40],
      ],
      [0, -1.2],
    )
    const spread = () => {
      let sum = 0
      for (let i = 0; i < 4; i++) sum += Math.hypot(flock.x[i]! - 300, flock.y[i]! - 200)
      return sum / 4
    }
    const before = spread()

    scatter(flock, 300, 200)
    expect([flock.vx[4], flock.vy[4]]).toEqual([0, expect.closeTo(-1.2)])
    run(flock, openField(), { x: 300, y: 200, eager: false }, 12)

    expect(spread()).toBeGreaterThan(before + 20)
  })
})
