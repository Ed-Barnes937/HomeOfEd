import { describe, expect, it } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import type { Palette, Slot, ToyInstance, World } from '../toy.ts'
import { toy } from './fleet.ts'

const PALETTE: Palette = {
  dark: false,
  fg: '#2c322e',
  muted: '#6b716d',
  faint: '#a9aea9',
  accent: '#f28c28',
  line: '#d9dcd6',
  card: '#ffffff',
  bg: '#f6f4ee',
}
const DESKTOP_SLOT: Slot = { x: 200, y: 200, size: 130 }
const STAGE = { width: 1440, height: 800, phone: false, floorY: 736 } as World
const BIG_PLANET = { x: 148, y: 210 }

type Dot = { x: number; y: number; r: number; colour: string }

class DotRecorder {
  fillStyle = ''
  strokeStyle = ''
  lineWidth = 1
  readonly dots: Dot[] = []
  private path: Omit<Dot, 'colour'>[] = []
  beginPath(): void {
    this.path = []
  }
  arc(x: number, y: number, r: number): void {
    this.path.push({ x, y, r })
  }
  fill(): void {
    for (const arc of this.path) this.dots.push({ ...arc, colour: this.fillStyle })
  }
  save(): void {}
  restore(): void {}
  setLineDash(): void {}
  moveTo(): void {}
  lineTo(): void {}
  stroke(): void {}
}

const fleet = APPS.find((app) => app.id === 'fleet')!

const make = (reducedMotion = false, slot = DESKTOP_SLOT): ToyInstance =>
  toy.create({ app: fleet, slot, world: STAGE, reducedMotion })

const shipsIn = (instance: ToyInstance): Dot[] => {
  const ctx = new DotRecorder()
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return ctx.dots.filter((dot) => dot.r < 4)
}

const run = (instance: ToyInstance, steps: number): void => {
  for (let i = 0; i < steps; i++) instance.step(i * 16)
}

describe('the Fleet toy', () => {
  it('is hit on a planet and not in the empty space between them', () => {
    const instance = make()
    expect(instance.hits(BIG_PLANET.x, BIG_PLANET.y)).toBe(true)
    expect(instance.hits(DESKTOP_SLOT.x, DESKTOP_SLOT.y)).toBe(false)
  })

  it('puts a fleet in flight when a planet is poked', () => {
    const instance = make()
    run(instance, 2)
    expect(shipsIn(instance)).toHaveLength(0)

    instance.poke(BIG_PLANET.x, BIG_PLANET.y)
    run(instance, 100)

    expect(shipsIn(instance).length).toBeGreaterThanOrEqual(14)
  })

  it('sends fleets on its own that land and leave the sky', () => {
    const instance = make()
    let mostInFlight = 0
    for (let i = 0; i < 3000; i++) {
      instance.step(i * 16)
      if (i % 25 === 0) mostInFlight = Math.max(mostInFlight, shipsIn(instance).length)
    }
    expect(mostInFlight).toBeGreaterThan(0)
    expect(mostInFlight).toBeLessThanOrEqual(10)
  })

  it('under reduced motion shows one settled frame that a poke changes without stepping', () => {
    const instance = make(true)
    const settled = shipsIn(instance)
    expect(shipsIn(instance)).toEqual(settled)

    instance.poke(BIG_PLANET.x, BIG_PLANET.y)
    const poked = shipsIn(instance)

    expect(poked.length).toBeGreaterThanOrEqual(14)
    expect(shipsIn(instance)).toEqual(poked)
  })

  it('puts its label below the lowest planet', () => {
    const anchor = make().label()
    expect(anchor).toMatchObject({ x: DESKTOP_SLOT.x, side: 'below' })
    expect(anchor.y).toBeGreaterThan(DESKTOP_SLOT.y + 51)
  })

  it('shrinks with a smaller slot, as on a phone', () => {
    const instance = make(false, { x: 200, y: 200, size: 104 })
    expect(make().hits(120, 210)).toBe(true)
    expect(instance.hits(120, 210)).toBe(false)
    expect(instance.hits(200 - 52 * 0.8, 200 + 8)).toBe(true)
  })
})
