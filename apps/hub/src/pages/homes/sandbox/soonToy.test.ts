import { describe, expect, it } from 'vitest'

import { createToy, drawnFrame } from '../../../testing/fakeToyWorld.ts'
import { soonToy } from './soonToy.ts'
import type { ToyInstance } from './toy.ts'

const SLOT = { x: 1340, y: 320, size: 60 }

const ringRadius = (instance: ToyInstance): number =>
  drawnFrame(instance).find((call) => call.name === 'arc')!.args[2] as number

const radiiOverASecondAfterAPoke = (stepsPerSecond: number): number[] => {
  const instance = createToy(soonToy, 'heig', SLOT)
  instance.poke(SLOT.x, SLOT.y)
  const radii = []
  for (let i = 1; i <= stepsPerSecond; i++) {
    instance.step((i * 1000) / stepsPerSecond, 60 / stepsPerSecond)
    if ((i * 20) % stepsPerSecond === 0) radii.push(ringRadius(instance))
  }
  return radii
}

describe('the "?" toy', () => {
  it('settles its wobble at the same speed at 60 and at 120 steps per second', () => {
    const at60 = radiiOverASecondAfterAPoke(60)
    const at120 = radiiOverASecondAfterAPoke(120)

    expect(at60).toHaveLength(20)
    expect(at60[0]).toBeGreaterThan(at60.at(-1)! + 3)
    at120.forEach((radius, i) => expect(radius).toBeCloseTo(at60[i]!, 2))
  })
})
