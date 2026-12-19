import { describe, expect, it } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import type { Palette, Slot, ToyInstance, World } from '../toy.ts'
import { seededRandom } from '../seededRandom.ts'
import { createBoidsToy } from './boids.ts'

const CELL = 4
const FLOCK_HOME: Slot = { x: 400, y: 110, size: 160 }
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

interface Bird {
  x: number
  y: number
  fill: string
}

const birdsDrawn = (instance: ToyInstance): Bird[] => {
  const birds: Bird[] = []
  let fill = ''
  const ctx = {
    set fillStyle(value: string) {
      fill = value
    },
    beginPath() {},
    closePath() {},
    lineTo() {},
    fill() {},
    moveTo(x: number, y: number) {
      birds.push({ x, y, fill })
    },
  }
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return birds
}

const inkDrawn = (instance: ToyInstance): { x: number; y: number }[] => {
  const points: { x: number; y: number }[] = []
  const record = (x: number, y: number): void => {
    points.push({ x, y })
  }
  const ctx = {
    fillStyle: '',
    beginPath() {},
    closePath() {},
    fill() {},
    moveTo: record,
    lineTo: record,
  }
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return points
}

const boids = APPS.find((app) => app.id === 'boids')!

const unitRandom = (): (() => number) => {
  const random = seededRandom('boids')
  return () => random(0, 1)
}

const make = (world: World, reducedMotion = false): ToyInstance =>
  createBoidsToy(unitRandom()).create({ app: boids, slot: FLOCK_HOME, world, reducedMotion })

const birdsCentre = (birds: Bird[]): { x: number; y: number } => ({
  x: birds.reduce((sum, bird) => sum + bird.x, 0) / birds.length,
  y: birds.reduce((sum, bird) => sum + bird.y, 0) / birds.length,
})

const birdsWithin = (birds: Bird[], at: { x: number; y: number }, reach: number): number =>
  birds.filter((bird) => Math.hypot(bird.x - at.x, bird.y - at.y) < reach).length

describe('Boids toy', () => {
  it('draws a flock of 38 birds in the foreground colour, 22 on a phone', () => {
    const desktop = birdsDrawn(make(fakeWorld()))
    const phone = birdsDrawn(make(fakeWorld({ width: 400, height: 800, phone: true })))

    expect(desktop).toHaveLength(38)
    expect(phone).toHaveLength(22)
    expect(new Set(desktop.map((bird) => bird.fill))).toEqual(new Set([PALETTE.fg]))
  })

  it('comes back as a flock gathered wholly inside its own slot under reduced motion, on every load', () => {
    const half = FLOCK_HOME.size / 2
    const strays: { x: number; y: number }[] = []
    for (let load = 0; load < 100; load++) {
      const random = seededRandom(`boids-${load}`)
      const instance = createBoidsToy(() => random(0, 1)).create({
        app: boids,
        slot: FLOCK_HOME,
        world: fakeWorld(),
        reducedMotion: true,
      })
      for (const point of inkDrawn(instance))
        if (Math.abs(point.x - FLOCK_HOME.x) > half || Math.abs(point.y - FLOCK_HOME.y) > half)
          strays.push(point)
    }

    expect(strays).toEqual([])
  })

  it('is hit at a bird, and a poke there scatters the flock into a new still frame under reduced motion', () => {
    const instance = make(fakeWorld(), true)
    const bird = birdsDrawn(instance)[0]!
    const crowdBefore = birdsWithin(birdsDrawn(instance), bird, 40)

    expect(instance.hits(bird.x, bird.y)).toBe(true)
    expect(instance.hits(bird.x + 300, 560)).toBe(false)
    instance.poke(bird.x, bird.y)

    expect(birdsWithin(birdsDrawn(instance), bird, 40)).toBeLessThan(crowdBefore / 2)
  })

  it('flies the same flock over one second at 60 and at 120 frames per second', () => {
    const sixty = make(fakeWorld())
    const oneTwenty = make(fakeWorld())
    const before = birdsDrawn(sixty)

    for (let frame = 0; frame < 60; frame++) sixty.step(frame * (1000 / 60), 1)
    for (let frame = 0; frame < 120; frame++) oneTwenty.step(frame * (1000 / 120), 0.5)

    expect(birdsDrawn(sixty)).not.toEqual(before)
    expect(birdsDrawn(oneTwenty)).toEqual(birdsDrawn(sixty))
  })

  it('flies no more than three steps after a 5 second gap between frames', () => {
    const gapped = make(fakeWorld())
    const threeSteps = make(fakeWorld())
    const fourSteps = make(fakeWorld())

    gapped.step(5000, 300)
    for (let frame = 0; frame < 3; frame++) threeSteps.step(frame * 16, 1)
    for (let frame = 0; frame < 4; frame++) fourSteps.step(frame * 16, 1)

    expect(birdsDrawn(gapped)).toEqual(birdsDrawn(threeSteps))
    expect(birdsDrawn(gapped)).not.toEqual(birdsDrawn(fourSteps))
  })

  it('keeps its flock through a resize and then flies round its new home', () => {
    const world = fakeWorld()
    const instance = make(world)
    const before = birdsDrawn(instance)
    const newHome = { x: 640, y: 300, size: 160 }

    instance.resize(newHome)
    const after = birdsDrawn(instance)
    for (let now = 0; now < 10000; now += 16) instance.step(now, 1)

    const settled = birdsDrawn(instance)
    expect(after).toEqual(before)
    expect(birdsWithin(settled, newHome, 220)).toBeGreaterThan(
      birdsWithin(settled, FLOCK_HOME, 220),
    )
  })

  it('follows the pointer while it moves over the stage, and drifts home once it rests', () => {
    const world = fakeWorld()
    const instance = make(world)
    const pointer = { x: 680, y: 380 }
    Object.assign(world.pointer, { ...pointer, inside: true, movedAt: 0 })
    for (let now = 0; now < 3000; now += 16) instance.step(now, 1)

    const near = birdsWithin(birdsDrawn(instance), pointer, 120)
    for (let now = 3000; now < 14000; now += 16) instance.step(now, 1)

    expect(near).toBeGreaterThanOrEqual(29)
    expect(birdsWithin(birdsDrawn(instance), pointer, 120)).toBeLessThan(10)
  })

  it('idles below the top band of the stage, even when solids in its path lift it', () => {
    const world = fakeWorld({ width: 1440, height: 800 })
    const fill = (left: number, top: number, right: number, bottom: number): void => {
      for (let y = top; y < bottom; y += CELL)
        for (let x = left; x < right; x += CELL) world.solid[world.cellAt(x, y)] = 1
    }
    fill(536, 90, 552, world.floorY)
    fill(860, 100, 1000, 160)
    const instance = createBoidsToy(unitRandom()).create({
      app: boids,
      slot: { x: 720, y: 112, size: 160 },
      world,
      reducedMotion: false,
    })
    let highest = Infinity
    for (let now = 0; now < 60000; now += 16) {
      instance.step(now, 1)
      for (const bird of birdsDrawn(instance)) highest = Math.min(highest, bird.y)
    }

    expect(highest).toBeGreaterThan(56)
  })

  it('follows the pointer up into the top band of the stage', () => {
    const world = fakeWorld({ width: 1440, height: 800 })
    const instance = createBoidsToy(unitRandom()).create({
      app: boids,
      slot: { x: 720, y: 112, size: 160 },
      world,
      reducedMotion: false,
    })
    const pointer = { x: 720, y: 40 }
    Object.assign(world.pointer, { ...pointer, inside: true, movedAt: 0 })
    let highest = Infinity
    for (let now = 0; now < 3000; now += 16) {
      instance.step(now, 1)
      highest = Math.min(highest, birdsCentre(birdsDrawn(instance)).y)
    }

    expect(highest).toBeLessThan(pointer.y + 20)
  })

  it('keeps to a narrow patch round its home on a phone, clear of its neighbours', () => {
    const world = fakeWorld({ width: 390, height: 844, phone: true })
    const home = { x: 156, y: 178, size: 120 }
    const instance = createBoidsToy(unitRandom()).create({
      app: boids,
      slot: home,
      world,
      reducedMotion: false,
    })
    let widest = 0
    let tallest = 0
    for (let now = 0; now < 60000; now += 16) {
      instance.step(now, 1)
      const centre = birdsCentre(birdsDrawn(instance))
      widest = Math.max(widest, Math.abs(centre.x - home.x))
      tallest = Math.max(tallest, Math.abs(centre.y - home.y))
    }

    expect(widest).toBeLessThan(50)
    expect(tallest).toBeLessThan(40)
  })

  it('labels above its flock and glides with it, never jumping, even through a scatter', () => {
    const world = fakeWorld()
    const instance = make(world)
    const birds = birdsDrawn(instance)
    const middleY = birds.reduce((sum, bird) => sum + bird.y, 0) / birds.length
    let anchor = instance.label()
    let biggestStep = 0

    expect(anchor.side).toBe('above')
    expect(anchor.y).toBeLessThan(middleY - 20)
    instance.poke(birds[0]!.x, birds[0]!.y)
    for (let now = 0; now < 2000; now += 16) {
      instance.step(now, 1)
      const next = instance.label()
      biggestStep = Math.max(biggestStep, Math.hypot(next.x - anchor.x, next.y - anchor.y))
      anchor = next
    }

    expect(biggestStep).toBeLessThan(3)
  })
})
