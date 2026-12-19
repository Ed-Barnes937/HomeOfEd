import { describe, expect, it } from 'vitest'

import { APPS } from '../../appRegistry.ts'
import { slotsFor } from './slots.ts'
import { layoutWordmark, type MeasureText } from './wordmark.ts'

const measure: MeasureText = (text, style, fontSize) =>
  text.length * fontSize * (style === 'serif' ? 0.42 : 0.62)

const SIZES = [
  { name: 'desktop', width: 1440, height: 800 },
  { name: 'phone', width: 390, height: 844 },
]

describe('where each toy sits in the sandbox', () => {
  for (const { name, width, height } of SIZES) {
    it(`gives every registry app its own spot inside the stage, below the top bar, on a ${name}`, () => {
      const wordmark = layoutWordmark(width, height, measure)
      const slots = slotsFor(
        APPS.map((app) => app.id),
        { width, height, wordmark },
      )

      const spots = [...slots.values()].map((slot) => `${Math.round(slot.x)},${Math.round(slot.y)}`)
      expect(slots.size).toBe(APPS.length)
      expect(new Set(spots).size).toBe(APPS.length)
      for (const slot of slots.values()) {
        expect(slot.x).toBeGreaterThan(0)
        expect(slot.x).toBeLessThan(width)
        expect(slot.y).toBeGreaterThan(72)
        expect(slot.y).toBeLessThan(height)
      }
    })

    it(`gives apps with no spot of their own a spare one, clear of the others, on a ${name}`, () => {
      const wordmark = layoutWordmark(width, height, measure)
      const ids = [...APPS.map((app) => app.id), 'new-one', 'new-two']
      const slots = slotsFor(ids, { width, height, wordmark })

      for (const id of ['new-one', 'new-two']) {
        const spare = slots.get(id)!
        for (const [otherId, other] of slots) {
          if (otherId === id) continue
          expect(Math.hypot(spare.x - other.x, spare.y - other.y)).toBeGreaterThan(40)
        }
      }
    })
  }
})
