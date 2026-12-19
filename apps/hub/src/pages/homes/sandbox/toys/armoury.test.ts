import { describe, expect, it, vi } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import { frameClock } from '../frameClock.ts'
import type { Palette, Slot, ToyInstance, World } from '../toy.ts'
import { toy } from './armoury.ts'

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
const CELL = 4
const STEM = { left: 184, right: 216, top: 300 }
const DESKTOP_SLOT: Slot = { x: 200, y: 255, size: 90 }
const GEM = { x: 200, y: STEM.top - 88 }

const worldWithLetterStem = (phone = false): World =>
  ({
    width: phone ? 390 : 1440,
    height: 800,
    phone,
    floorY: 736,
    cell: CELL,
    wordmark: { fontSize: 200 },
    isSolid: (x: number, y: number) => x >= STEM.left && x < STEM.right && y >= STEM.top,
  }) as unknown as World

type Mark = { x: number; y: number; w: number; h: number; colour: string; alpha: number }

class MarkRecorder {
  fillStyle = ''
  globalAlpha = 1
  readonly marks: Mark[] = []
  private path: Omit<Mark, 'colour' | 'alpha'>[] = []
  beginPath(): void {
    this.path = []
  }
  arc(x: number, y: number, r: number): void {
    this.path.push({ x, y, w: r * 2, h: r * 2 })
  }
  fill(): void {
    for (const shape of this.path)
      this.marks.push({ ...shape, colour: this.fillStyle, alpha: this.globalAlpha })
  }
  fillRect(x: number, y: number, w: number, h: number): void {
    this.marks.push({ x, y, w, h, colour: this.fillStyle, alpha: this.globalAlpha })
  }
  roundRect(): void {}
  moveTo(): void {}
  lineTo(): void {}
  closePath(): void {}
  save(): void {}
  restore(): void {}
}

const armoury = APPS.find((app) => app.id === 'armoury')!

const make = (reducedMotion = false): ToyInstance =>
  toy.create({ app: armoury, slot: DESKTOP_SLOT, world: worldWithLetterStem(), reducedMotion })

const drawn = (instance: ToyInstance): Mark[] => {
  const ctx = new MarkRecorder()
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return ctx.marks
}

const sparksIn = (instance: ToyInstance): Mark[] =>
  drawn(instance).filter((mark) => mark.w === 3 && mark.h === 3)

const gemCore = (instance: ToyInstance): Mark =>
  drawn(instance).find((mark) => mark.w === mark.h && mark.w > 3 && mark.alpha === 1)!

const run = (instance: ToyInstance, steps: number): void => {
  for (let i = 0; i < steps; i++) instance.step(i * 16, 1)
}

const seededRandom = (): (() => number) => {
  let seed = 7
  return () => {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
}

const drawnAfterPokeAndWallTime = (intervalMs: number, wallMs: number): Mark[] => {
  vi.spyOn(Math, 'random').mockImplementation(seededRandom())
  const instance = make()
  instance.poke(GEM.x, GEM.y)
  const framesSince = frameClock()
  for (let now = 0; now <= wallMs; now += intervalMs) instance.step(now, framesSince(now))
  vi.restoreAllMocks()
  return drawn(instance)
}

describe('the Armoury toy', () => {
  it('throws sparks and pulses its glow at the same speed whatever the display refresh rate', () => {
    const at120Hz = drawnAfterPokeAndWallTime(8, 640)
    const at60Hz = drawnAfterPokeAndWallTime(16, 640)

    expect(at60Hz.filter((mark) => mark.w === 3).length).toBeGreaterThanOrEqual(30)
    expect(at120Hz).toHaveLength(at60Hz.length)
    at120Hz.forEach((mark, i) => {
      expect(Math.abs(mark.x - at60Hz[i]!.x)).toBeLessThan(0.1)
      expect(Math.abs(mark.y - at60Hz[i]!.y)).toBeLessThan(0.1)
      expect(mark.alpha).toBeCloseTo(at60Hz[i]!.alpha, 2)
    })
  })

  it('stands its sword on the letter under its slot, the gem on top', () => {
    const instance = make()
    expect(gemCore(instance)).toMatchObject({ x: GEM.x, y: GEM.y })
    expect(instance.hits(GEM.x, GEM.y)).toBe(true)
    expect(instance.hits(GEM.x, STEM.top - 30)).toBe(true)
    expect(instance.hits(GEM.x + 40, GEM.y)).toBe(false)
    expect(instance.hits(GEM.x, GEM.y - 40)).toBe(false)
  })

  it('throws a burst of sparks from the gem and turns the gem a new colour when poked', () => {
    const instance = make()
    const before = gemCore(instance).colour

    instance.poke(GEM.x, GEM.y)
    run(instance, 1)

    const sparks = sparksIn(instance)
    expect(sparks.length).toBeGreaterThanOrEqual(30)
    for (const spark of sparks)
      expect(Math.hypot(spark.x - GEM.x, spark.y - GEM.y)).toBeLessThan(12)
    expect(gemCore(instance).colour).not.toBe(before)
  })

  it('lets a few sparks fly on its own and lets every spark burn out', () => {
    const instance = make()
    instance.poke(GEM.x, GEM.y)
    let mostSparks = 0
    for (let i = 0; i < 300; i++) {
      instance.step(i * 16, 1)
      if (i > 120) mostSparks = Math.max(mostSparks, sparksIn(instance).length)
    }
    expect(mostSparks).toBeGreaterThan(0)
    expect(mostSparks).toBeLessThanOrEqual(6)
  })

  it('under reduced motion shows one settled frame that a poke changes without stepping', () => {
    const instance = make(true)
    const settled = drawn(instance)
    expect(sparksIn(instance)).toHaveLength(0)
    expect(drawn(instance)).toEqual(settled)

    instance.poke(GEM.x, GEM.y)
    const poked = drawn(instance)

    expect(sparksIn(instance).length).toBeGreaterThanOrEqual(30)
    expect(gemCore(instance).colour).not.toBe(gemCore(make(true)).colour)
    expect(drawn(instance)).toEqual(poked)
  })

  it('puts its label above the gem', () => {
    const anchor = make().label()
    expect(anchor).toMatchObject({ x: GEM.x, side: 'above' })
    expect(anchor.y).toBeLessThan(GEM.y - 13)
  })

  it('on a phone puts its label up and to the right of the gem, off the screen edge', () => {
    const phoneSlot = { ...DESKTOP_SLOT, size: 70 }
    const instance = toy.create({
      app: armoury,
      slot: phoneSlot,
      world: worldWithLetterStem(true),
      reducedMotion: false,
    })
    const gem = gemCore(instance)
    const anchor = instance.label()
    expect(anchor.side).toBe('right')
    expect(anchor.x).toBeGreaterThan(gem.x)
    expect(anchor.y).toBeLessThan(gem.y - 20)
  })
})
