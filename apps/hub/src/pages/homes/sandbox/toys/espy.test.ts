import { describe, expect, it } from 'vitest'

import {
  createToy,
  type DrawCall,
  drawnFrame,
  fakeWorld,
} from '../../../../testing/fakeToyWorld.ts'
import { toy } from './espy.ts'

const SLOT = { x: 108, y: 448, size: 80 }

describe('espy', () => {
  it('under reduced motion a poke leaves an ink splat in the very next frame, up to six', () => {
    const blot = createToy(toy, 'espy', SLOT, { reducedMotion: true })
    expect(splats(drawnFrame(blot))).toBe(0)

    blot.poke(SLOT.x, SLOT.y)
    expect(splats(drawnFrame(blot))).toBe(1)
    expect(drawnFrame(blot)).toEqual(drawnFrame(blot))

    for (let i = 0; i < 9; i++) blot.poke(SLOT.x, SLOT.y)
    expect(splats(drawnFrame(blot))).toBe(6)
  })

  it('squashes when poked and springs back as it steps', () => {
    const blot = createToy(toy, 'espy', SLOT)
    blot.step(0, 1)
    const resting = scale(drawnFrame(blot))

    blot.poke(SLOT.x, SLOT.y)
    blot.step(0, 1)
    const squashed = scale(drawnFrame(blot))
    for (let i = 0; i < 90; i++) blot.step(0, 1)

    expect(squashed[0]).toBeGreaterThan(resting[0]! * 1.1)
    expect(squashed[1]).toBeLessThan(resting[1]! * 0.9)
    expect(scale(drawnFrame(blot))[0]).toBeCloseTo(resting[0]!, 3)
  })

  it('springs back and blinks at the same speed at 60 and at 120 steps per second', () => {
    const at60 = posesOverThreeSecondsAfterAPoke(60)
    const at120 = posesOverThreeSecondsAfterAPoke(120)

    expect(at60).toHaveLength(60)
    expect(at60.filter((pose) => pose.blinking).length).toBeGreaterThan(2)
    at120.forEach((pose, i) => {
      expect(pose.squash).toBeCloseTo(at60[i]!.squash, 3)
      expect(pose.blinking).toBe(at60[i]!.blinking)
    })
  })

  it('looks toward the pointer', () => {
    const world = fakeWorld()
    const blot = createToy(toy, 'espy', SLOT, { world, reducedMotion: true })
    Object.assign(world.pointer, { x: SLOT.x + 400, y: SLOT.y, inside: true })
    const lookingRight = pupils(drawnFrame(blot))

    Object.assign(world.pointer, { x: SLOT.x - 400, y: SLOT.y })
    const lookingLeft = pupils(drawnFrame(blot))

    expect(lookingRight.every((x, i) => x > lookingLeft[i]!)).toBe(true)
  })

  it('is poked anywhere on the blot but not far from it, and keeps its splats when its room moves', () => {
    const blot = createToy(toy, 'espy', SLOT, { reducedMotion: true })
    expect(blot.hits(SLOT.x + 30, SLOT.y)).toBe(true)
    expect(blot.hits(SLOT.x + 80, SLOT.y)).toBe(false)
    blot.poke(SLOT.x, SLOT.y)

    blot.resize({ ...SLOT, y: SLOT.y - 30 })

    expect(blot.hits(SLOT.x, SLOT.y - 60)).toBe(true)
    expect(splats(drawnFrame(blot))).toBe(1)
    expect(blot.label()).toEqual({ x: SLOT.x, y: SLOT.y - 30 + 45, side: 'below' })
  })
})

const EYE_PARTS = 4

function posesOverThreeSecondsAfterAPoke(stepsPerSecond: number) {
  const blot = createToy(toy, 'espy', SLOT)
  blot.poke(SLOT.x, SLOT.y)
  const poses = []
  for (let i = 1; i <= stepsPerSecond * 3; i++) {
    blot.step((i * 1000) / stepsPerSecond, 60 / stepsPerSecond)
    if ((i * 20) % stepsPerSecond === 0) {
      const frame = drawnFrame(blot)
      const [body, eye] = frame.filter((call) => call.name === 'scale')
      const [x, y] = body!.args as number[]
      poses.push({ squash: x! / y!, blinking: (eye!.args[1] as number) < 1 })
    }
  }
  return poses
}

function arcs(frame: DrawCall[]): DrawCall[] {
  return frame.filter((call) => call.name === 'arc')
}

function splats(frame: DrawCall[]): number {
  return arcs(frame).length - EYE_PARTS
}

function pupils(frame: DrawCall[]): number[] {
  return arcs(frame)
    .slice(-EYE_PARTS)
    .filter((_, i) => i % 2 === 1)
    .map((call) => call.args[0] as number)
}

function scale(frame: DrawCall[]): number[] {
  return frame.find((call) => call.name === 'scale')!.args as number[]
}
