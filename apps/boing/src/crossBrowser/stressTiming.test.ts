import { describe, expect, it } from 'vitest'

import { median, meanOfWindows, tripwireLimit } from './stressTiming.ts'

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
