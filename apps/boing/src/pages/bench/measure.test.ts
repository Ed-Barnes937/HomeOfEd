import { describe, expect, it } from 'vitest'

import { type Snapshot } from '../../engine/index.ts'
import { type SteppingEngine } from '../../runner/onScreen/index.ts'
import { createMeasurement } from './measure.ts'

function fakeClock() {
  let now = 0
  return {
    read: () => now,
    advance(ms: number) {
      now += ms
    },
  }
}

function fakeRunner(clock: ReturnType<typeof fakeClock>, stepMillis: number[]) {
  let taken = 0
  const engine: SteppingEngine = {
    step() {
      clock.advance(stepMillis[taken++]!)
      return []
    },
    snapshot: () => ({ step: taken }) as unknown as Snapshot,
  }
  return engine
}

describe('measuring a run', () => {
  it('works out percentiles and the shares of frames within 40 ms and 20 ms from frame gaps', () => {
    const clock = fakeClock()
    const measurement = createMeasurement(clock.read, 1)
    const gaps = [10, 10, 10, 10, 10, 10, 10, 30, 30, 90]
    measurement.frame(0)
    for (const gap of gaps) {
      clock.advance(gap)
      measurement.frame(0)
    }

    const { frames } = measurement.result()

    expect(frames).toMatchObject({ count: 10, p50: 10, p90: 30, p95: 90, p99: 90, max: 90 })
    expect(frames.shareWithin20).toBeCloseTo(0.7)
    expect(frames.shareWithin40).toBeCloseTo(0.9)
  })

  it('times each step through the engine it wraps for the mean and the longest', () => {
    const clock = fakeClock()
    const measurement = createMeasurement(clock.read, 1)
    const engine = measurement.timeSteps(fakeRunner(clock, [2, 4, 9, 1]))

    for (let each = 0; each < 4; each++) engine.step()

    expect(measurement.result()).toMatchObject({ steps: 4, meanStepMs: 4, longestStepMs: 9 })
  })

  it('counts the sim time lost as what the speed owed over the frames minus the steps run', () => {
    const clock = fakeClock()
    const measurement = createMeasurement(clock.read, 2)
    const engine = measurement.timeSteps(fakeRunner(clock, new Array<number>(60).fill(0)))
    measurement.frame(0)
    clock.advance(1000)
    for (let each = 0; each < 60; each++) engine.step()
    measurement.frame(60)

    expect(measurement.result().simSecondsLost).toBeCloseTo(1)
  })

  it('does not count the gap while a match restarts as lost time or as a long frame', () => {
    const clock = fakeClock()
    const measurement = createMeasurement(clock.read, 1)
    measurement.frame(0)
    clock.advance(16)
    measurement.frame(0)
    measurement.matchRestarted()
    clock.advance(800)
    measurement.frame(0)
    clock.advance(16)
    measurement.frame(0)

    const result = measurement.result()

    expect(result.frames.count).toBe(2)
    expect(result.frames.max).toBe(16)
  })

  it('times Play to the first frame that shows the match stepped', () => {
    const clock = fakeClock()
    const measurement = createMeasurement(clock.read, 1)
    clock.advance(500)
    measurement.playPressed()
    clock.advance(300)
    measurement.frame(0)
    clock.advance(40)
    measurement.frame(1)
    clock.advance(16)
    measurement.frame(2)

    expect(measurement.result().playToFirstMovingFrameMs).toBe(340)
  })

  it('has no first moving frame when the match never stepped', () => {
    const measurement = createMeasurement(fakeClock().read, 1)
    measurement.playPressed()
    measurement.frame(0)

    expect(measurement.result().playToFirstMovingFrameMs).toBeNull()
  })
})
