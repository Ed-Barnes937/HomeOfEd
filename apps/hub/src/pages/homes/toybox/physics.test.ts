import { describe, expect, it } from 'vitest'

import { type Body, dragTo, isResting, roomFor, stepBody, throwVelocity } from './physics.ts'

const ROOM = { x: 0, y: 0, width: 2000, height: 2000 }

function thrown(vx: number, vy = 0): Body {
  return { x: 1000, y: 1000, rotation: 0, vx, vy, spin: vx * 0.35 }
}

function settle(body: Body, frameMs: number, room = ROOM): { body: Body; frames: number } {
  let frames = 0
  while (!isResting(body) && frames < 10_000) {
    body = stepBody(body, frameMs, room)
    frames++
  }
  return { body, frames }
}

describe('a thrown toy', () => {
  it('slides on, slows and comes to rest', () => {
    const start = thrown(1.2, -0.6)
    const first = stepBody(start, 16, ROOM)
    const second = stepBody(first, 16, ROOM)

    expect(first.x).toBeGreaterThan(start.x)
    expect(first.y).toBeLessThan(start.y)
    expect(Math.abs(second.vx)).toBeLessThan(Math.abs(first.vx))
    expect(Math.abs(first.vx)).toBeLessThan(Math.abs(start.vx))

    const { body, frames } = settle(start, 16)
    expect(frames).toBeLessThan(200)
    expect(isResting(body)).toBe(true)
    expect(body).toMatchObject({ vx: 0, vy: 0, spin: 0 })
  })

  it('lands in about the same place at 60Hz and 120Hz', () => {
    const at60 = settle(thrown(1.5, 0.8), 1000 / 60).body
    const at120 = settle(thrown(1.5, 0.8), 1000 / 120).body

    expect(Math.abs(at60.x - at120.x)).toBeLessThan(1)
    expect(Math.abs(at60.y - at120.y)).toBeLessThan(1)
    expect(Math.abs(at60.rotation - at120.rotation)).toBeLessThan(1)
  })

  it('glides about as far as the prototype throw does', () => {
    const { body } = settle(thrown(1), 16)

    expect(body.x - 1000).toBeGreaterThan(140)
    expect(body.x - 1000).toBeLessThan(160)
  })
})

describe('a held toy', () => {
  it('follows the pointer, leaning a little the way it is dragged, and stops gliding', () => {
    const held = dragTo(thrown(1), { x: 1050, y: 980 })

    expect(held).toEqual({ x: 1050, y: 980, rotation: 6, vx: 0, vy: 0, spin: 0 })
    expect(dragTo(held, { x: 1000, y: 980 }).rotation).toBeCloseTo(0)
  })
})

describe('the throw from the last few pointer moves', () => {
  const flick = (dx: number, dy: number, count = 4, every = 16) =>
    Array.from({ length: count }, (_, i) => ({ x: 100 + i * dx, y: 100 + i * dy, time: i * every }))

  it('carries on at the speed the pointer was going, with a twist that follows it', () => {
    const samples = flick(10, -5)

    const velocity = throwVelocity(samples, 50)

    expect(velocity.vx).toBeCloseTo(0.625)
    expect(velocity.vy).toBeCloseTo(-0.3125)
    expect(velocity.spin).toBeCloseTo(0.21875)
  })

  it('is nothing when the pointer stopped before letting go', () => {
    expect(throwVelocity(flick(10, 0), 48 + 81)).toEqual({ vx: 0, vy: 0, spin: 0 })
  })

  it('is nothing for a single sample', () => {
    expect(throwVelocity(flick(10, 0, 1), 5)).toEqual({ vx: 0, vy: 0, spin: 0 })
  })

  it('reads only the most recent moves', () => {
    const slowThenFast = [
      ...flick(1, 0, 6),
      ...flick(10, 0, 6).map((s) => ({ ...s, time: s.time + 96 })),
    ]

    expect(throwVelocity(slowThenFast, 180).vx).toBeCloseTo(0.625)
  })

  it('is capped for a wild fling, keeping its direction', () => {
    const velocity = throwVelocity(flick(300, 400, 2, 8), 9)

    expect(Math.hypot(velocity.vx, velocity.vy)).toBeCloseTo(2.5)
    expect(velocity.vx / velocity.vy).toBeCloseTo(0.75)
  })
})

describe('the edges of the scene', () => {
  const NARROW = { x: 900, y: 900, width: 150, height: 150 }
  const inside = (body: Body, room = NARROW) =>
    body.x >= room.x &&
    body.x <= room.x + room.width &&
    body.y >= room.y &&
    body.y <= room.y + room.height

  it('keep a toy thrown hard at them inside, knocked back off the wall', () => {
    let body = thrown(2.5, 2.5)
    let knockedBack = false
    for (let i = 0; i < 200 && !isResting(body); i++) {
      body = stepBody(body, 16, NARROW)
      expect(inside(body)).toBe(true)
      knockedBack ||= body.vx < 0
    }

    expect(knockedBack).toBe(true)
    expect(isResting(body)).toBe(true)
  })

  it('hold a toy inside even after a long gap between frames', () => {
    const body = stepBody(thrown(-2.5, -2.5), 5000, NARROW)

    expect(inside(body)).toBe(true)
  })

  it('keep the whole toy and the label under it on the floor', () => {
    const floor = { x: 10, y: 10, width: 1000, height: 800 }
    const place = {
      x: 500,
      y: 400,
      toy: { x: 450, y: 375, width: 100, height: 50 },
      label: { x: 420, y: 425, width: 160, height: 20 },
    }

    expect(roomFor(floor, place)).toEqual({ x: 90, y: 35, width: 840, height: 730 })
  })

  it('keep a label that sits above its toy on the floor too', () => {
    const floor = { x: 0, y: 0, width: 1000, height: 800 }
    const place = {
      x: 500,
      y: 400,
      toy: { x: 450, y: 375, width: 100, height: 50 },
      label: { x: 480, y: 355, width: 40, height: 20 },
    }

    expect(roomFor(floor, place)).toEqual({ x: 50, y: 45, width: 900, height: 730 })
  })
})
