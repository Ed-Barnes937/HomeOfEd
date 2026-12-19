import { describe, expect, it } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import type { Palette, ToyInstance, World } from '../toy.ts'
import { boopToy } from './boop.ts'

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
const DESKTOP = { width: 1440, height: 800, floorY: 736 }
const PHONE = { width: 390, height: 844, floorY: 788 }

const worldOf = (phone: boolean): World =>
  ({ ...(phone ? PHONE : DESKTOP), phone }) as unknown as World

type Cell = { x: number; y: number; size: number; lit: boolean; colour: string; alpha: number }
type Dot = { x: number; y: number }

class CellRecorder {
  fillStyle = ''
  strokeStyle = ''
  lineWidth = 1
  globalAlpha = 1
  readonly cells: Cell[] = []
  readonly dots: Dot[] = []
  private square: Omit<Cell, 'lit' | 'colour' | 'alpha'> | null = null
  beginPath(): void {
    this.square = null
  }
  roundRect(x: number, y: number, w: number): void {
    this.square = { x: x + w / 2, y: y + w / 2, size: w }
  }
  arc(x: number, y: number): void {
    this.dots.push({ x, y })
  }
  fill(): void {
    if (this.square)
      this.cells.push({
        ...this.square,
        lit: true,
        colour: this.fillStyle,
        alpha: this.globalAlpha,
      })
  }
  stroke(): void {
    if (this.square)
      this.cells.push({ ...this.square, lit: false, colour: this.strokeStyle, alpha: 1 })
  }
}

class FakeAudioContext {
  static opened: FakeAudioContext[] = []
  static startsAs: AudioContextState = 'running'
  state = FakeAudioContext.startsAs
  resumes = 0
  readonly currentTime = 0
  readonly destination = {}
  readonly notes: { frequency: number; startAt: number; stopAt: number; peak: number }[] = []

  constructor() {
    FakeAudioContext.opened.push(this)
  }

  resume(): Promise<void> {
    this.resumes++
    this.state = 'running'
    return Promise.resolve()
  }

  createGain() {
    const levels: number[] = []
    const ramp = (level: number) => levels.push(level)
    return {
      levels,
      gain: { setValueAtTime: ramp, exponentialRampToValueAtTime: ramp },
      connect: (target: unknown) => target,
    }
  }

  createOscillator() {
    const notes = this.notes
    let gainLevels: number[] = []
    const oscillator = {
      type: 'sine',
      frequency: { value: 0 },
      connect: (gain: { levels: number[] }) => {
        gainLevels = gain.levels
        return gain
      },
      start: (startAt: number) =>
        notes.push({ frequency: oscillator.frequency.value, startAt, stopAt: Infinity, peak: 0 }),
      stop: (stopAt: number) =>
        Object.assign(notes.at(-1)!, { stopAt, peak: Math.max(...gainLevels) }),
    }
    return oscillator
  }
}

const boop = APPS.find((app) => app.id === 'boop')!

const make = (phone = false, reducedMotion = false): ToyInstance => {
  FakeAudioContext.opened = []
  FakeAudioContext.startsAs = 'running'
  const world = worldOf(phone)
  const band = world.height - world.floorY
  return boopToy(() => new FakeAudioContext() as unknown as AudioContext).create({
    app: boop,
    slot: { x: world.width / 2, y: world.floorY + band / 2, size: 48 },
    world,
    reducedMotion,
  })
}

const drawn = (instance: ToyInstance): CellRecorder => {
  const ctx = new CellRecorder()
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return ctx
}

const cellsOf = (instance: ToyInstance): Cell[] => drawn(instance).cells

describe('the boop toy', () => {
  it('lays a row of sixteen cells along the floor band, some lit, each one a poke target', () => {
    const instance = make()
    const cells = cellsOf(instance)

    expect(cells).toHaveLength(16)
    expect(cells.filter((cell) => cell.lit).length).toBeGreaterThan(3)
    expect(cells.filter((cell) => !cell.lit).length).toBeGreaterThan(3)
    for (const cell of cells) {
      expect(cell.y).toBe(768)
      expect(cell.y - cell.size / 2).toBeGreaterThan(DESKTOP.floorY)
      expect(instance.hits(cell.x, cell.y)).toBe(true)
    }
    expect(cells[0]!.x).toBeGreaterThan(100)
    expect(cells.at(-1)!.x).toBeLessThan(DESKTOP.width - 28)
    expect(instance.hits(cells[0]!.x, DESKTOP.floorY - 20)).toBe(false)
  })

  it('toggles the cell under a poke and plays one short, quiet blip for it', () => {
    const instance = make()
    const before = cellsOf(instance)
    const litIndex = before.findIndex((cell) => cell.lit)
    const darkIndex = before.findIndex((cell) => !cell.lit)
    expect(FakeAudioContext.opened).toHaveLength(0)

    instance.poke(before[litIndex]!.x, before[litIndex]!.y)

    const after = cellsOf(instance)
    expect(after[litIndex]!.lit).toBe(false)
    expect(after.filter((cell) => cell.lit)).toHaveLength(
      before.filter((cell) => cell.lit).length - 1,
    )
    expect(FakeAudioContext.opened).toHaveLength(1)
    const [note] = FakeAudioContext.opened[0]!.notes
    expect(FakeAudioContext.opened[0]!.notes).toHaveLength(1)
    expect(note!.stopAt - note!.startAt).toBeLessThanOrEqual(0.3)
    expect(note!.peak).toBeLessThanOrEqual(0.12)

    instance.poke(before[darkIndex]!.x, before[darkIndex]!.y)

    expect(cellsOf(instance)[darkIndex]!.lit).toBe(true)
    expect(FakeAudioContext.opened).toHaveLength(1)
    expect(FakeAudioContext.opened[0]!.notes).toHaveLength(2)
  })

  it('wakes a sound context that the browser started suspended, once, and still blips', () => {
    const instance = make()
    FakeAudioContext.startsAs = 'suspended'
    const [first, second] = cellsOf(instance)

    instance.poke(first!.x, first!.y)
    instance.poke(second!.x, second!.y)

    const [audio] = FakeAudioContext.opened
    expect(audio!.resumes).toBe(1)
    expect(audio!.state).toBe('running')
    expect(audio!.notes).toHaveLength(2)
  })

  it('walks a playhead along the row that pulses the lit cells it passes and never makes a sound', () => {
    const instance = make()
    const settled = cellsOf(instance)
    const litIndex = settled.findIndex((cell, i) => i > 0 && cell.lit)

    instance.step(0, 1)
    expect(drawn(instance).dots.map((dot) => dot.x)).toEqual([settled[0]!.x])

    instance.step(litIndex * 210, 1)
    const passing = drawn(instance)
    expect(passing.dots.map((dot) => dot.x)).toEqual([settled[litIndex]!.x])
    expect(passing.dots[0]!.y).toBeGreaterThan(settled[litIndex]!.y + settled[litIndex]!.size / 2)
    expect(passing.cells[litIndex]!.size).toBeGreaterThan(settled[litIndex]!.size)
    expect(passing.cells[litIndex]!.alpha).toBeGreaterThan(settled[litIndex]!.alpha)

    for (let i = 1; i < 60; i++) instance.step(litIndex * 210 + (i * 1000) / 60, 1)
    expect(cellsOf(instance)[litIndex]!.size).toBeCloseTo(settled[litIndex]!.size, 0)
    for (let i = 0; i < 200; i++) instance.step(i * 50, 1)
    expect(FakeAudioContext.opened).toHaveLength(0)
  })

  it('pulses and fades the lit cells at the same speed at 60 and at 120 steps per second', () => {
    const cellsOverASecond = (stepsPerSecond: number): Cell[][] => {
      const instance = make()
      const frames = []
      for (let i = 1; i <= stepsPerSecond; i++) {
        instance.step((i * 1000) / stepsPerSecond, 60 / stepsPerSecond)
        if ((i * 20) % stepsPerSecond === 0) frames.push(cellsOf(instance))
      }
      return frames
    }
    const settled = cellsOf(make())
    const at60 = cellsOverASecond(60)
    const at120 = cellsOverASecond(120)

    expect(at60).toHaveLength(20)
    expect(at60.some((cells) => cells.some((cell, i) => cell.size > settled[i]!.size + 2))).toBe(
      true,
    )
    at120.forEach((cells, frame) =>
      cells.forEach((cell, i) => {
        expect(cell.size).toBeCloseTo(at60[frame]![i]!.size, 2)
        expect(cell.alpha).toBeCloseTo(at60[frame]![i]!.alpha, 2)
      }),
    )
  })

  it('under reduced motion shows one silent settled frame that a poke changes without stepping', () => {
    const instance = make(false, true)
    const settled = drawn(instance)
    expect(settled.dots).toHaveLength(0)
    const darkIndex = settled.cells.findIndex((cell) => !cell.lit)
    const dark = settled.cells[darkIndex]!

    instance.poke(dark.x, dark.y)

    const poked = drawn(instance)
    expect(poked.cells[darkIndex]).toMatchObject({ lit: true, size: dark.size, alpha: 0.55 })
    expect(poked.dots).toHaveLength(0)
    expect(drawn(instance)).toEqual(poked)
    expect(FakeAudioContext.opened).toHaveLength(0)
  })

  it('on a phone lays eight cells', () => {
    const cells = cellsOf(make(true))
    expect(cells).toHaveLength(8)
    for (const cell of cells) expect(cell.y).toBe(816)
  })

  it('puts its label at the left end of the row, reading towards the cells', () => {
    const instance = make()
    const anchor = instance.label()
    expect(anchor).toMatchObject({ y: 768, side: 'right' })
    expect(anchor.x).toBeLessThan(cellsOf(instance)[0]!.x - 40)
    expect(make(true).label().x).toBeLessThan(anchor.x)
  })

  it('keeps the cells it was poked into across a resize, spread over the new width', () => {
    const world = worldOf(false)
    const instance = boopToy(() => new FakeAudioContext() as unknown as AudioContext).create({
      app: boop,
      slot: { x: 720, y: 768, size: 48 },
      world,
      reducedMotion: true,
    })
    const dark = cellsOf(instance).findIndex((cell) => !cell.lit)
    const before = cellsOf(instance)
    instance.poke(before[dark]!.x, before[dark]!.y)

    world.width = 1200
    instance.resize!({ x: 600, y: 768, size: 48 })

    const after = cellsOf(instance)
    expect(after.map((cell) => cell.lit)).toEqual(
      before.map((cell, i) => cell.lit !== (i === dark)),
    )
    expect(after.at(-1)!.x).toBeLessThan(1200 - 28)
  })
})
