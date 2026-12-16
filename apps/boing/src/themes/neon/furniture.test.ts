import { describe, expect, it } from 'vitest'

import { contrastRatio, type Rgb } from '../tellApart.ts'
import { toyBox } from '../toyBox/index.ts'
import { neon } from './index.ts'

function rgbOf(colour: string): Rgb {
  const hex = /#([0-9a-f]{6})/i.exec(colour)
  if (!hex) throw new Error(`no hex colour in "${colour}"`)
  const value = parseInt(hex[1]!, 16)
  return [(value >> 16) & 255, (value >> 8) & 255, value & 255]
}

const BLACK: Rgb = [0, 0, 0]
const WHITE: Rgb = [255, 255, 255]

describe("neon's page furniture", () => {
  const { page, face, ink, shelf, iconPlate } = neon.furniture

  it('is its own, not toy box', () => {
    for (const key of ['page', 'face', 'ink', 'shelf', 'iconPlate'] as const) {
      expect(neon.furniture[key]).not.toBe(toyBox.furniture[key])
    }
  })

  it('is a near-black page', () => {
    for (const dark of [page, face, shelf]) {
      expect(contrastRatio(rgbOf(dark), BLACK)).toBeLessThan(1.3)
    }
  })

  it('draws its outlines and the shared icons in a glow that reads on every dark surface', () => {
    for (const under of [page, face, shelf]) {
      expect(contrastRatio(rgbOf(ink), rgbOf(under))).toBeGreaterThan(7)
    }
  })

  it('sits each light-on-dark tray icon on a plate as dark as its night', () => {
    expect(contrastRatio(rgbOf(iconPlate), WHITE)).toBeGreaterThan(18)
  })
})
