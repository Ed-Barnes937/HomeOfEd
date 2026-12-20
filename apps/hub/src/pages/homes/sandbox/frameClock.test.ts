import { describe, expect, it } from 'vitest'

import { frameClock } from './frameClock.ts'

describe('frameClock', () => {
  it('counts no time on its first reading', () => {
    expect(frameClock()(5000)).toBe(0)
  })

  it('counts elapsed time in 60Hz frames, whatever the display refresh rate', () => {
    const at60Hz = frameClock()
    const at120Hz = frameClock()
    at60Hz(0)
    at120Hz(0)

    expect(at60Hz(1000 / 60)).toBeCloseTo(1)
    expect(at120Hz(1000 / 120)).toBeCloseTo(0.5)
    expect(at120Hz(1000 / 60)).toBeCloseTo(0.5)
  })

  it('counts at most three frames after a long pause, as when the tab was hidden', () => {
    const framesSince = frameClock()
    framesSince(0)

    expect(framesSince(5000)).toBe(3)
  })

  it('counts no time when the clock steps backwards', () => {
    const framesSince = frameClock()
    framesSince(1000)

    expect(framesSince(900)).toBe(0)
  })
})
