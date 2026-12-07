import { describe, expect, it } from 'vitest'

import { MAP_HEIGHT, MAP_WIDTH } from '../game/game.ts'
import { fitBoard, toScreen } from './layout.ts'

const corners = [
  { x: 0, y: 0 },
  { x: MAP_WIDTH, y: 0 },
  { x: 0, y: MAP_HEIGHT },
  { x: MAP_WIDTH, y: MAP_HEIGHT },
]

function bounds(width: number, height: number) {
  const view = fitBoard(width, height)
  const points = corners.map((c) => toScreen(view, c))
  return {
    view,
    left: Math.min(...points.map((p) => p.x)),
    right: Math.max(...points.map((p) => p.x)),
    top: Math.min(...points.map((p) => p.y)),
    bottom: Math.max(...points.map((p) => p.y)),
  }
}

describe('fitBoard', () => {
  it('keeps a landscape map unturned and centred', () => {
    const { view, left, right, top, bottom } = bounds(1180, 820)
    expect(view.turned).toBe(false)
    expect(toScreen(view, { x: 0, y: 0 })).toEqual({ x: left, y: top })
    expect(left + right).toBeCloseTo(1180)
    expect(top + bottom).toBeCloseTo(820)
  })

  it.each([
    { name: 'a phone', width: 390, height: 844 },
    { name: 'a tablet', width: 820, height: 1180 },
    { name: 'a small phone', width: 320, height: 568 },
  ])('turns the map in portrait and fits $name with room for the readout', ({ width, height }) => {
    const { view, left, right, top, bottom } = bounds(width, height)
    expect(view.turned).toBe(true)
    expect(left).toBeGreaterThan(0)
    expect(right).toBeLessThan(width)
    expect(top).toBeGreaterThan(0)
    expect(bottom).toBeLessThan(height)
    expect(bottom - top).toBeGreaterThan(right - left)
  })

  it('turns a quarter: the map left edge becomes the bottom, its top edge the left', () => {
    const view = fitBoard(390, 844)
    const origin = toScreen(view, { x: 0, y: 0 })
    const along = toScreen(view, { x: 100, y: 0 })
    const down = toScreen(view, { x: 0, y: 100 })
    expect(along.x).toBeCloseTo(origin.x)
    expect(along.y).toBeLessThan(origin.y)
    expect(down.y).toBeCloseTo(origin.y)
    expect(down.x).toBeGreaterThan(origin.x)
  })

  it('treats a square window as landscape', () => {
    expect(fitBoard(700, 700).turned).toBe(false)
  })
})
