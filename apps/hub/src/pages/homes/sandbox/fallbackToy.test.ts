import { describe, expect, it } from 'vitest'

import { createToy, drawnFrame } from '../../../testing/fakeToyWorld.ts'
import { fallbackToy } from './fallbackToy.ts'
import type { ToyInstance } from './toy.ts'

const SLOT = { x: 400, y: 300, size: 60 }

const pose = (instance: ToyInstance): { top: number; turn: number } => {
  const calls = drawnFrame(instance)
  const top = calls.find((call) => call.name === 'translate')!.args[1] as number
  const turn = calls.find((call) => call.name === 'rotate')!.args[0] as number
  return { top, turn }
}

const posesOverASecondAfterAPoke = (stepsPerSecond: number) => {
  const instance = createToy(fallbackToy, 'boids', SLOT)
  instance.poke(SLOT.x, SLOT.y)
  const poses = []
  for (let i = 1; i <= stepsPerSecond; i++) {
    instance.step((i * 1000) / stepsPerSecond, 60 / stepsPerSecond)
    if ((i * 20) % stepsPerSecond === 0) poses.push(pose(instance))
  }
  return poses
}

describe('the fallback toy', () => {
  it('jumps, bounces and wobbles at the same speed at 60 and at 120 steps per second', () => {
    const at60 = posesOverASecondAfterAPoke(60)
    const at120 = posesOverASecondAfterAPoke(120)

    expect(at60).toHaveLength(20)
    expect(Math.min(...at60.map((p) => p.top))).toBeLessThan(SLOT.y - 40)
    at120.forEach((p, i) => {
      expect(p.top).toBeCloseTo(at60[i]!.top, 1)
      expect(p.turn).toBeCloseTo(at60[i]!.turn, 2)
    })
  })
})
