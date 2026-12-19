import { describe, expect, it } from 'vitest'

import { type Field, addMarble, createMarbles, stepMarbles, type Marbles } from './marbles.ts'

const RADIUS = 9.5

const fieldWith = (occupied: (x: number, y: number) => boolean = () => false): Field => ({
  width: 600,
  floorY: 400,
  occupied,
})

const run = (marbles: Marbles, field: Field, frames: number): void => {
  for (let frame = 0; frame < frames; frame++) stepMarbles(marbles, field)
}

const speedOf = (marbles: Marbles, i: number): number => Math.hypot(marbles.vx[i]!, marbles.vy[i]!)

describe('stepMarbles', () => {
  it('drops a marble onto a letter where it comes to rest on top', () => {
    const letterTop = 200
    const letter = fieldWith((x, y) => x >= 250 && x < 350 && y >= letterTop && y < 300)
    const marbles = createMarbles(4)
    addMarble(marbles, { x: 300, y: 60, vx: 0, vy: 0, r: RADIUS, colour: 0 })

    run(marbles, letter, 400)

    expect(speedOf(marbles, 0)).toBe(0)
    expect(marbles.y[0]).toBeGreaterThan(letterTop - RADIUS - 3)
    expect(marbles.y[0]).toBeLessThanOrEqual(letterTop - RADIUS + 1)
    const restingAt = marbles.y[0]
    run(marbles, letter, 60)
    expect(marbles.y[0]).toBe(restingAt)
  })

  it('rolls down a sand pile and comes to rest in the sand at its foot', () => {
    const CELL = 4
    const bedTop = 360
    const sand = (x: number, y: number) => {
      const cellY = Math.floor(y / CELL) * CELL
      const pileTop = 280 + Math.abs(Math.floor(x / CELL) * CELL - 300)
      return cellY >= Math.min(bedTop, pileTop)
    }
    const marbles = createMarbles(4)
    addMarble(marbles, { x: 290, y: 100, vx: 0, vy: 0, r: RADIUS, colour: 0 })

    run(marbles, fieldWith(sand), 900)

    expect(speedOf(marbles, 0)).toBe(0)
    expect(Math.abs(marbles.x[0]! - 300)).toBeGreaterThan(80 - RADIUS)
    expect(marbles.y[0]).toBeLessThanOrEqual(bedTop - RADIUS + 1)
    expect(marbles.y[0]).toBeGreaterThan(bedTop - RADIUS - 3)
  })

  it('knocks two marbles apart when they roll into each other', () => {
    const marbles = createMarbles(4)
    addMarble(marbles, { x: 200, y: 400 - RADIUS, vx: 4, vy: 0, r: RADIUS, colour: 0 })
    addMarble(marbles, { x: 260, y: 400 - RADIUS, vx: -4, vy: 0, r: RADIUS, colour: 1 })

    run(marbles, fieldWith(), 12)

    expect(marbles.vx[0]).toBeLessThan(0)
    expect(marbles.vx[1]).toBeGreaterThan(0)
    expect(marbles.x[1]! - marbles.x[0]!).toBeGreaterThanOrEqual(RADIUS * 2 - 0.01)
  })
})

describe('addMarble', () => {
  it('drops the oldest marble once the cap is reached', () => {
    const marbles = createMarbles(3)
    for (const x of [10, 20, 30, 40])
      addMarble(marbles, { x, y: 0, vx: 0, vy: 0, r: RADIUS, colour: 0 })

    expect(marbles.count).toBe(3)
    expect([...marbles.x]).toEqual([20, 30, 40])
  })
})
