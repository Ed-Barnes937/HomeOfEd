import { describe, expect, it } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import type { Palette, Slot, ToyInstance, World } from '../toy.ts'
import { seededRandom } from '../seededRandom.ts'
import { createBoingToy } from './boing.ts'

const CELL = 4
const MARBLE_COLOURS = new Set(['#f28c28', '#1fa99c', '#ffc83a'])
const PALETTE: Palette = {
  dark: false,
  fg: '#2c322e',
  muted: '#777',
  faint: '#aaa',
  accent: '#c87a35',
  line: '#ccc',
  card: '#fff',
  bg: '#eee',
}

const fakeWorld = ({ width = 800, height = 600, phone = false } = {}): World => {
  const floorY = height - 64
  const columns = width / CELL
  const rows = floorY / CELL
  const world: World = {
    width,
    height,
    phone,
    floorY,
    wordmark: { phone, fontSize: 100, segments: [], lastBaseline: 300 },
    cell: CELL,
    columns,
    rows,
    solid: new Uint8Array(columns * rows),
    sand: new Uint8Array(columns * rows),
    cellAt(x, y) {
      if (x < 0 || x >= world.width || y < 0 || y >= world.floorY) return -1
      return Math.floor(y / CELL) * world.columns + Math.floor(x / CELL)
    },
    isSolid(x, y) {
      const i = world.cellAt(x, y)
      return i >= 0 && world.solid[i] === 1
    },
    occupied(x, y) {
      const i = world.cellAt(x, y)
      return i >= 0 && (world.solid[i] === 1 || world.sand[i]! > 0)
    },
    pointer: { x: -999, y: -999, inside: false, down: false, grabbed: false, movedAt: -Infinity },
  }
  return world
}

interface Disc {
  x: number
  y: number
  r: number
  fill: string
}

const marblesDrawn = (instance: ToyInstance): Disc[] => {
  const discs: Disc[] = []
  let fill = ''
  const ignore = () => {}
  const ctx = {
    set fillStyle(value: string) {
      fill = value
    },
    save: ignore,
    restore: ignore,
    translate: ignore,
    rotate: ignore,
    beginPath: ignore,
    roundRect: ignore,
    fillRect: ignore,
    lineTo: ignore,
    fill: ignore,
    arc(x: number, y: number, r: number) {
      if (MARBLE_COLOURS.has(fill) && r > 5) discs.push({ x, y, r, fill })
    },
  }
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return discs
}

const boing = APPS.find((app) => app.id === 'boing')!

const cannonSlot = (world: World): Slot => ({ x: 44, y: world.floorY - 18, size: 70 })

const unitRandom = (): (() => number) => {
  const random = seededRandom('boing')
  return () => random(0, 1)
}

const make = (world: World, reducedMotion = false): ToyInstance =>
  createBoingToy(unitRandom()).create({ app: boing, slot: cannonSlot(world), world, reducedMotion })

const run = (instance: ToyInstance, frames: number): void => {
  for (let frame = 0; frame < frames; frame++) instance.step(frame * 16, 1)
}

describe('boing toy', () => {
  it('comes back under reduced motion with a few marbles already at rest on the floor', () => {
    const world = fakeWorld()
    const marbles = marblesDrawn(make(world, true))

    expect(marbles.length).toBeGreaterThanOrEqual(3)
    for (const marble of marbles)
      expect(Math.abs(marble.y - (world.floorY - marble.r))).toBeLessThan(1.5)
  })

  it('is hit at the cannon, and a poke fires a marble up and away from it', () => {
    const world = fakeWorld()
    const instance = make(world)
    const cannon = cannonSlot(world)

    expect(instance.hits(cannon.x, cannon.y - 10)).toBe(true)
    expect(instance.hits(cannon.x + 200, cannon.y - 200)).toBe(false)
    instance.poke(cannon.x, cannon.y - 10)
    run(instance, 8)

    const fired = marblesDrawn(instance)
    expect(fired).toHaveLength(1)
    expect(fired[0]!.x).toBeGreaterThan(cannon.x + 60)
    expect(fired[0]!.y).toBeLessThan(cannon.y - 60)
  })

  it('fires a marble on its own after a short wait', () => {
    const instance = make(fakeWorld())

    run(instance, 60)
    expect(marblesDrawn(instance)).toHaveLength(0)
    run(instance, 200)
    expect(marblesDrawn(instance)).toHaveLength(1)
  })

  it('flies a fired marble the same way over one second at 60 and at 120 frames per second', () => {
    const world = fakeWorld()
    const cannon = cannonSlot(world)
    const sixty = make(world)
    const oneTwenty = make(world)
    sixty.poke(cannon.x, cannon.y - 10)
    oneTwenty.poke(cannon.x, cannon.y - 10)
    const fired = marblesDrawn(sixty)

    for (let frame = 0; frame < 60; frame++) sixty.step(frame * (1000 / 60), 1)
    for (let frame = 0; frame < 120; frame++) oneTwenty.step(frame * (1000 / 120), 0.5)

    expect(marblesDrawn(sixty)).not.toEqual(fired)
    expect(marblesDrawn(oneTwenty)).toEqual(marblesDrawn(sixty))
  })

  it('runs no more than three steps after a 5 second gap between frames', () => {
    const world = fakeWorld()
    const cannon = cannonSlot(world)
    const [gapped, threeSteps, fourSteps] = [make(world), make(world), make(world)]
    for (const instance of [gapped, threeSteps, fourSteps]) instance.poke(cannon.x, cannon.y - 10)

    gapped.step(5000, 300)
    run(threeSteps, 3)
    run(fourSteps, 4)

    expect(marblesDrawn(gapped)).toEqual(marblesDrawn(threeSteps))
    expect(marblesDrawn(gapped)).not.toEqual(marblesDrawn(fourSteps))
  })

  it('keeps at most 14 marbles however often it is poked', () => {
    const world = fakeWorld()
    const instance = make(world)
    const cannon = cannonSlot(world)
    for (let poke = 0; poke < 30; poke++) instance.poke(cannon.x, cannon.y - 10)

    expect(marblesDrawn(instance)).toHaveLength(14)
  })

  it('drops a marble where empty space is tapped, but not on the floor band', () => {
    const world = fakeWorld()
    const instance = make(world)

    instance.pokeEmpty!(400, world.floorY + 20)
    expect(marblesDrawn(instance)).toHaveLength(0)
    instance.pokeEmpty!(400, 200)
    expect(marblesDrawn(instance)).toMatchObject([{ x: 400, y: 200, r: 9.5 }])
  })

  it('settles a tapped marble straight away under reduced motion', () => {
    const world = fakeWorld()
    const instance = make(world, true)
    const before = marblesDrawn(instance).length

    instance.pokeEmpty!(600, 200)

    const after = marblesDrawn(instance)
    expect(after).toHaveLength(before + 1)
    for (const marble of after)
      expect(Math.abs(marble.y - (world.floorY - marble.r))).toBeLessThan(1.5)
  })

  it('under reduced motion a cannon poke leaves one new marble at rest just past the row, and the row stays put', () => {
    const world = fakeWorld()
    const instance = make(world, true)
    const cannon = cannonSlot(world)
    const row = marblesDrawn(instance)

    instance.poke(cannon.x, cannon.y - 10)

    const after = marblesDrawn(instance)
    const fired = after.at(-1)!
    const rowEnd = Math.max(...row.map((marble) => marble.x))
    expect(after).toHaveLength(row.length + 1)
    expect(after.slice(0, -1)).toEqual(row)
    expect(fired.x).toBeGreaterThan(rowEnd + fired.r * 2)
    expect(fired.x).toBeLessThan(rowEnd + 80)
    expect(Math.abs(fired.y - (world.floorY - fired.r))).toBeLessThan(1.5)
  })

  it('under reduced motion a cannon poke rests its marble on clear floor, not inside a sand pile', () => {
    const world = fakeWorld()
    const instance = make(world, true)
    const cannon = cannonSlot(world)
    const rowEnd = Math.max(...marblesDrawn(instance).map((marble) => marble.x))
    for (let x = rowEnd + 30; x < rowEnd + 110; x += CELL)
      for (let y = world.floorY - 24; y < world.floorY; y += CELL)
        world.sand[world.cellAt(x, y)] = 1

    instance.poke(cannon.x, cannon.y - 10)

    const fired = marblesDrawn(instance).at(-1)!
    expect(world.occupied(fired.x, fired.y)).toBe(false)
    expect(world.occupied(fired.x, fired.y + fired.r - 2)).toBe(false)
  })

  it('under reduced motion keeps every marble clear of the cannon however often it is poked, even with no room left', () => {
    const world = fakeWorld({ width: 400, height: 800, phone: true })
    const instance = make(world, true)
    const cannon = cannonSlot(world)

    for (let i = 0; i < 20; i++) instance.poke(cannon.x, cannon.y - 10)

    const marbles = marblesDrawn(instance)
    expect(marbles.length).toBeGreaterThan(4)
    for (const marble of marbles) {
      expect(marble.x - marble.r).toBeGreaterThan(cannon.x + 14)
      expect(marble.x + marble.r).toBeLessThanOrEqual(world.width)
      expect(Math.abs(marble.y - (world.floorY - marble.r))).toBeLessThan(1.5)
    }
  })

  it('draws the same settled frame every time under reduced motion', () => {
    const world = fakeWorld()

    expect(marblesDrawn(make(world, true))).toEqual(marblesDrawn(make(world, true)))
  })

  it('keeps its marbles through a resize and moves the cannon to the new slot', () => {
    const world = fakeWorld()
    const instance = make(world, true)
    const before = marblesDrawn(instance)
    const moved = { x: 60, y: world.floorY - 18, size: 70 }

    instance.resize(moved)

    expect(marblesDrawn(instance)).toEqual(before)
    expect(instance.hits(moved.x, moved.y - 10)).toBe(true)
    expect(instance.hits(44 - 20, moved.y - 10)).toBe(false)
  })

  it('labels above the cannon on a desktop and to its right on a phone', () => {
    const desktop = fakeWorld()
    const phone = fakeWorld({ width: 400, height: 800, phone: true })
    const desktopLabel = make(desktop).label()
    const phoneLabel = make(phone).label()

    expect(desktopLabel.side).toBe('above')
    expect(desktopLabel.y).toBeLessThan(cannonSlot(desktop).y - 40)
    expect(phoneLabel.side).toBe('right')
    expect(phoneLabel.x).toBeGreaterThan(cannonSlot(phone).x + 14)
  })
})
