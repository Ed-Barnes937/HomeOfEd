import { describe, expect, it } from 'vitest'

import { fixedSteps } from './fixedSteps.ts'
import { frameClock } from './frameClock.ts'

const total = (stepsFor: (frames: number) => number, frames: number[]): number =>
  frames.reduce((sum, elapsed) => sum + stepsFor(elapsed), 0)

describe('fixedSteps', () => {
  it('runs one whole step per 60Hz frame', () => {
    const stepsFor = fixedSteps()

    expect([1, 1, 1, 1].map(stepsFor)).toEqual([1, 1, 1, 1])
  })

  it('carries part frames over until they make a whole step', () => {
    const stepsFor = fixedSteps()

    expect([0.5, 0.5, 0.5, 0.5].map(stepsFor)).toEqual([1, 0, 1, 0])
    expect(total(fixedSteps(), Array<number>(120).fill(0.5))).toBe(60)
    expect(total(fixedSteps(), Array<number>(60).fill(0.4))).toBe(24)
  })

  it('keeps one step a frame when 60Hz frame times jitter either side of a frame', () => {
    const stepsFor = fixedSteps()

    expect([0, 0.9, 1.1, 0.95, 1.05, 1.1, 0.9].map(stepsFor)).toEqual([0, 1, 1, 1, 1, 1, 1])
  })

  it('runs no more than three steps after a long pause and drops the rest', () => {
    const stepsFor = fixedSteps()

    expect(stepsFor(300)).toBe(3)
    expect([1, 1].map(stepsFor)).toEqual([1, 1])
  })

  it('runs no more than three steps after a 5 second gap on the stage clock', () => {
    const framesSince = frameClock()
    const stepsFor = fixedSteps()
    stepsFor(framesSince(0))

    expect(stepsFor(framesSince(5000))).toBe(3)
  })
})
