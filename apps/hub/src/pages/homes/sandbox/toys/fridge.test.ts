import { describe, expect, it } from 'vitest'

import {
  createToy,
  drag,
  type DrawCall,
  drawnFrame,
  fakeWorld,
  tap,
} from '../../../../testing/fakeToyWorld.ts'
import { toy } from './fridge.ts'

const SLOT = { x: 920, y: 136, size: 140 }

describe('fridge magnets', () => {
  it('a dragged magnet is found where it was dropped and its label follows', () => {
    const magnets = createToy(toy, 'fridge', SLOT)
    const labelBefore = magnets.label()

    drag(magnets, [SLOT.x, SLOT.y - 6], [600, 500])

    expect(magnets.hits(600, 500)).toBe(true)
    expect(magnets.hits(SLOT.x, SLOT.y - 6)).toBe(false)
    expect(magnets.label().y).toBeGreaterThan(labelBefore.y + 300)
    expect(magnets.label().side).toBe('below')
  })

  it('a magnet dragged past the floor or the edge stays on the fridge', () => {
    const world = fakeWorld(1440, 800)
    const magnets = createToy(toy, 'fridge', SLOT, { world })

    drag(magnets, [SLOT.x, SLOT.y - 6], [1500, 790])

    expect(magnets.hits(1420, world.floorY - 20)).toBe(true)
  })

  it('under reduced motion a poked magnet is drawn at its new tilt straight away, and stays put', () => {
    const magnets = createToy(toy, 'fridge', SLOT, { reducedMotion: true })
    const before = tilts(drawnFrame(magnets))

    tap(magnets, SLOT.x, SLOT.y - 6)

    const after = tilts(drawnFrame(magnets))
    expect(after).toHaveLength(3)
    expect(after.filter((tilt) => !before.includes(tilt))).toHaveLength(1)
    expect(tilts(drawnFrame(magnets))).toEqual(after)
  })

  it('settles its tilt and wobble at the same speed at 60 and at 120 steps per second', () => {
    const at60 = tiltsOverASecondAfterAPoke(60)
    const at120 = tiltsOverASecondAfterAPoke(120)

    expect(at60).toHaveLength(20)
    expect(at60[0]).not.toEqual(at60.at(-1))
    at120.forEach((frame, i) =>
      frame.forEach((tilt, j) => expect(tilt).toBeCloseTo(at60[i]![j]!, 3)),
    )
  })

  it('keeps its arrangement when its room moves, as a phone address bar does', () => {
    const magnets = createToy(toy, 'fridge', SLOT)
    drag(magnets, [SLOT.x, SLOT.y - 6], [600, 500])

    magnets.resize({ ...SLOT, y: SLOT.y - 20 })

    expect(magnets.hits(600, 480)).toBe(true)
    expect(magnets.hits(SLOT.x, SLOT.y - 26)).toBe(false)
  })
})

function tiltsOverASecondAfterAPoke(stepsPerSecond: number): number[][] {
  const magnets = createToy(toy, 'fridge', SLOT)
  magnets.poke(SLOT.x, SLOT.y - 6)
  const frames: number[][] = []
  for (let i = 1; i <= stepsPerSecond; i++) {
    magnets.step((i * 1000) / stepsPerSecond, 60 / stepsPerSecond)
    if ((i * 20) % stepsPerSecond === 0) frames.push(tilts(drawnFrame(magnets)) as number[])
  }
  return frames
}

function tilts(frame: DrawCall[]): unknown[] {
  return frame.filter((call) => call.name === 'rotate').map((call) => call.args[0])
}
