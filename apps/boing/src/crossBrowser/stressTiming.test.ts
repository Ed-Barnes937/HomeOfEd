import { describe, expect, it } from 'vitest'

import { judgeStress, median, meanOfWindows, tripwireLimit } from './stressTiming.ts'

describe('timing the stress map', () => {
  it('takes the mean of each whole window of steps and drops a short tail', () => {
    expect(meanOfWindows([1, 3, 5, 7, 100], 2)).toEqual([2, 6])
  })

  it('takes the median, so one slow window cannot decide the run', () => {
    expect(median([9, 1, 4])).toBe(4)
    expect(median([8, 1, 4, 2])).toBe(3)
  })

  it('trips at twice the recorded figure', () => {
    expect(tripwireLimit(4)).toBe(8)
  })
})

describe('judging the stress map against the calibration', () => {
  it('gives the same ratio on a machine twice as slow', () => {
    const fast = judgeStress({ windowMeans: [4, 4], calibrationMeans: [2, 2, 2] }, 2)
    const slow = judgeStress({ windowMeans: [8, 8], calibrationMeans: [4, 4, 4] }, 2)
    expect(fast.ratio).toBe(2)
    expect(slow.ratio).toBe(2)
    expect(slow.stressMillis).toBe(8)
    expect(slow.calibrationMillis).toBe(4)
  })

  it('divides each window by the quicker of the calibrations timed either side of it', () => {
    const judged = judgeStress({ windowMeans: [6, 3], calibrationMeans: [2, 4, 3] }, 1)
    expect(judged.windowRatios).toEqual([3, 1])
  })

  it('keeps the ratio within 5% when one inner calibration burst runs twice as slow', () => {
    const windowMeans = [8, 8.4, 7.6, 8.2]
    const clean = judgeStress({ windowMeans, calibrationMeans: [1, 1, 1, 1, 1] }, 4)
    const oneSlowBurst = judgeStress({ windowMeans, calibrationMeans: [1, 1, 2, 1, 1] }, 4)
    expect(clean.ratio).toBe(8.1)
    expect(Math.abs(oneSlowBurst.ratio - clean.ratio) / clean.ratio).toBeLessThan(0.05)
  })

  it('takes the median ratio, so one noisy window cannot decide the run', () => {
    const judged = judgeStress({ windowMeans: [4, 4, 40], calibrationMeans: [2, 2, 2, 2] }, 2)
    expect(judged.ratio).toBe(2)
  })

  it('trips above twice the recorded ratio and not at it', () => {
    const atTheLine = judgeStress({ windowMeans: [6], calibrationMeans: [2, 2] }, 1.5)
    const overTheLine = judgeStress({ windowMeans: [6.2], calibrationMeans: [2, 2] }, 1.5)
    expect(atTheLine.tripsAbove).toBe(3)
    expect(atTheLine.trips).toBe(false)
    expect(overTheLine.trips).toBe(true)
  })

  it('trips when the ratio cannot be measured', () => {
    const unmeasured = judgeStress({ windowMeans: [Number.NaN], calibrationMeans: [2, 2] }, 1.5)
    expect(unmeasured.ratio).toBeNaN()
    expect(unmeasured.trips).toBe(true)
  })

  it('needs one calibration either side of every window', () => {
    expect(() => judgeStress({ windowMeans: [4, 4], calibrationMeans: [2, 2] }, 2)).toThrow()
  })
})
