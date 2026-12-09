import { describe, expect, it } from 'vitest'

import { contrastRatio } from './contrast.ts'

describe('contrastRatio (WCAG relative luminance)', () => {
  it('gives 21:1 for white on black, either way round', () => {
    expect(contrastRatio('#ffffff', '#000000')).toBeCloseTo(21, 5)
    expect(contrastRatio('#000000', '#ffffff')).toBeCloseTo(21, 5)
  })

  it('gives 1:1 for a colour on itself', () => {
    expect(contrastRatio('#5ec2ff', '#5ec2ff')).toBe(1)
  })

  it('matches published ratios for grey and blue on white', () => {
    expect(contrastRatio('#777777', '#ffffff')).toBeCloseTo(4.48, 2)
    expect(contrastRatio('#0000ff', '#ffffff')).toBeCloseTo(8.59, 2)
  })
})
