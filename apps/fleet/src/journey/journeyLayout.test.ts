import { describe, expect, it } from 'vitest'

import { journeyLayout, stopAt, toughLayout, type StopDisc } from './journeyLayout.ts'

const STOPS = 10
const SCREENS = [
  { name: 'a landscape tablet', width: 1180, height: 820 },
  { name: 'a portrait tablet', width: 820, height: 1180 },
  { name: 'a portrait phone', width: 390, height: 844 },
  { name: 'a landscape phone', width: 844, height: 390 },
  { name: 'a small landscape phone', width: 667, height: 375 },
  { name: 'a small portrait phone', width: 320, height: 568 },
]

interface Point {
  x: number
  y: number
}

function fromSegment(p: Point, a: Point, b: Point): number {
  const dx = b.x - a.x
  const dy = b.y - a.y
  const t = Math.max(0, Math.min(1, ((p.x - a.x) * dx + (p.y - a.y) * dy) / (dx * dx + dy * dy)))
  return Math.hypot(p.x - (a.x + t * dx), p.y - (a.y + t * dy))
}

function pointsInside(disc: StopDisc): Point[] {
  const points: Point[] = [{ x: disc.x, y: disc.y }]
  for (let ring = 1; ring <= 3; ring++)
    for (let step = 0; step < 16; step++) {
      const angle = (step / 16) * Math.PI * 2
      const r = (disc.radius * ring) / 3 - 0.5
      points.push({ x: disc.x + Math.cos(angle) * r, y: disc.y + Math.sin(angle) * r })
    }
  return points
}

describe.each(SCREENS)('the tough stops on $name', ({ width, height }) => {
  const stops = journeyLayout(width, height, STOPS)
  const toughs = toughLayout(width, height, STOPS)
  const levels = stops.slice(0, -1)

  it('sit beside each level stop, smaller than it, and inside the screen', () => {
    expect(toughs).toHaveLength(STOPS)
    toughs.forEach((tough, i) => {
      const stop = stops[i]!
      expect(tough.radius).toBeLessThan(stop.radius)
      expect(Math.hypot(tough.x - stop.x, tough.y - stop.y)).toBeGreaterThan(
        stop.radius + tough.radius,
      )
      expect(tough.x - tough.radius).toBeGreaterThanOrEqual(0)
      expect(tough.x + tough.radius).toBeLessThanOrEqual(width)
      expect(tough.y - tough.radius).toBeGreaterThanOrEqual(0)
      expect(tough.y + tough.radius).toBeLessThanOrEqual(height)
    })
  })

  it('stay off the path between stops', () => {
    levels.forEach((_, i) => {
      const tough = toughs[i]!
      for (let j = 0; j < stops.length - 1; j++)
        expect(fromSegment(tough, stops[j]!, stops[j + 1]!)).toBeGreaterThan(tough.radius * 1.5)
    })
  })

  it('hit every stop where it is drawn, and no tap meant for a level or the sandbox goes to a tough stop', () => {
    const discs = [...stops, ...toughs.slice(0, -1)]
    discs.forEach((disc, i) => {
      for (const point of pointsInside(disc)) expect(stopAt(discs, point)).toBe(i)
    })
  })

  it('give a tough stop a tap reach comfortable for a finger', () => {
    const discs = [...stops, ...toughs.slice(0, -1)]
    toughs.slice(0, -1).forEach((tough, i) => {
      const stop = stops[i]!
      const away = Math.atan2(tough.y - stop.y, tough.x - stop.x)
      const reach = 22
      const tap = { x: tough.x + Math.cos(away) * reach, y: tough.y + Math.sin(away) * reach }
      expect(stopAt(discs, tap)).toBe(stops.length + i)
    })
  })
})
