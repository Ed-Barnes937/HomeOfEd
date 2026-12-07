import { describe, expect, it } from 'vitest'

import { deepSpace } from './deepSpace.ts'
import { SOUND_GAIN_BUDGET } from './theme.ts'

describe('the Deep space theme', () => {
  it('marks owners by outline: solid for you, dashed for the foe, none for neutrals', () => {
    expect(deepSpace.outlines).toEqual({ you: 'solid', foe: 'dashed', neutral: 'none' })
  })

  it('colours each owner differently', () => {
    const { you, foe, neutral } = deepSpace.colours
    expect(new Set([you, foe, neutral]).size).toBe(3)
  })
})

describe('theme sounds', () => {
  const names = ['launch', 'arrival', 'capture'] as const

  it('brings a launch, an arrival and a capture sound', () => {
    for (const name of names) expect(deepSpace.sounds[name].length).toBeGreaterThan(0)
  })

  it('keeps every sound gentle: summed tone gain stays under the budget, each short', () => {
    for (const name of names) {
      const tones = deepSpace.sounds[name]
      expect(tones.reduce((sum, tone) => sum + tone.gain, 0)).toBeLessThanOrEqual(SOUND_GAIN_BUDGET)
      for (const tone of tones) expect(tone.start + tone.duration).toBeLessThanOrEqual(0.6)
    }
  })
})
