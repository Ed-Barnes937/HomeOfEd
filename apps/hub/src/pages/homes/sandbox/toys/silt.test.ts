import { describe, expect, it } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import type { Slot, ToyInstance, World } from '../toy.ts'
import { seededRandom } from '../seededRandom.ts'
import { createSiltToy } from './silt.ts'
import { createActivity, isSettled, stepSand } from './silt/sandSim.ts'

const CELL = 4
const WIDTH = 400
const HEIGHT = 300
const FLOOR_Y = 240
const SPOUT: Slot = { x: 202, y: 40, size: 48 }
const LETTER = { x0: 40, x1: 60, row: 40 }

const fakeWorld = (): World => {
  const columns = WIDTH / CELL
  const rows = FLOOR_Y / CELL
  const solid = new Uint8Array(columns * rows)
  for (let x = LETTER.x0; x <= LETTER.x1; x++) solid[LETTER.row * columns + x] = 1
  const world: World = {
    width: WIDTH,
    height: HEIGHT,
    phone: false,
    floorY: FLOOR_Y,
    wordmark: { phone: false, fontSize: 100, segments: [], lastBaseline: 160 },
    cell: CELL,
    columns,
    rows,
    solid,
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

const silt = APPS.find((app) => app.id === 'silt')!

const unitRandom = (): (() => number) => {
  const random = seededRandom('silt')
  return () => random(0, 1)
}

const make = (world: World, reducedMotion = false): ToyInstance =>
  createSiltToy(unitRandom()).create({ app: silt, slot: SPOUT, world, reducedMotion })

const grains = (world: World): number =>
  world.sand.reduce((sum, cell) => sum + (cell > 0 ? 1 : 0), 0)

const grainsNear = (world: World, x: number, y: number, reach: number): number => {
  let count = 0
  for (let dy = -reach; dy <= reach; dy += CELL)
    for (let dx = -reach; dx <= reach; dx += CELL)
      if (world.sand[world.cellAt(x + dx, y + dy)]) count++
  return count
}

const run = (instance: ToyInstance, frames: number): void => {
  for (let frame = 0; frame < frames; frame++) instance.step(frame * 16, 1)
}

const settled = (world: World): boolean =>
  isSettled(stepSand(world, createActivity(world), unitRandom()))

const drag = (
  world: World,
  instance: ToyInstance,
  from: { x: number; y: number },
  frames: number,
): void => {
  Object.assign(world.pointer, { ...from, inside: true, down: true })
  instance.step(0, 1)
  Object.assign(world.pointer, { x: from.x + 12 })
  run(instance, frames)
  world.pointer.down = false
}

describe('the Silt toy', () => {
  it('pours sand from its spout that piles on the letter beneath it', () => {
    const world = fakeWorld()
    const instance = make(world)

    run(instance, 300)

    expect(grainsNear(world, SPOUT.x, (LETTER.row - 2) * CELL, 8)).toBeGreaterThan(8)
  })

  it('pours at the pointer while it is dragged across empty space, onto the floor', () => {
    const world = fakeWorld()
    const instance = make(world)

    drag(world, instance, { x: 60, y: 100 }, 60)
    run(instance, 100)

    expect(grainsNear(world, 72, FLOOR_Y - CELL, 16)).toBeGreaterThan(10)
  })

  it('pours nothing while another toy has the pointer grabbed', () => {
    const world = fakeWorld()
    const instance = make(world)
    world.pointer.grabbed = true

    drag(world, instance, { x: 60, y: 100 }, 60)
    run(instance, 100)

    expect(grainsNear(world, 72, FLOOR_Y - CELL, 16)).toBe(0)
  })

  it('pours a burst from the spout when poked', () => {
    const quiet = fakeWorld()
    const poked = fakeWorld()
    const left = make(quiet)
    const tapped = make(poked)

    tapped.poke(SPOUT.x, SPOUT.y + 10)
    run(left, 60)
    run(tapped, 60)

    expect(grains(poked) - grains(quiet)).toBeGreaterThan(100)
  })

  it('comes back settled with sand already piled under reduced motion', () => {
    const world = fakeWorld()

    make(world, true)

    expect(grains(world)).toBeGreaterThan(100)
    expect(grainsNear(world, SPOUT.x, (LETTER.row - 1) * CELL, 4)).toBeGreaterThan(0)
    expect(settled(world)).toBe(true)
  })

  it('pours a settled heap when poked under reduced motion', () => {
    const world = fakeWorld()
    const instance = make(world, true)
    const before = grains(world)

    instance.poke(SPOUT.x, SPOUT.y + 10)

    expect(grains(world) - before).toBeGreaterThan(100)
    expect(settled(world)).toBe(true)
  })

  it('keeps pouring into the shared sand layer after the stage swaps it for a new one', () => {
    const world = fakeWorld()
    const instance = make(world)
    const old = world.sand

    world.sand = new Uint8Array(old.length)
    run(instance, 120)

    expect(grains(world)).toBeGreaterThan(50)
  })

  it('pours the same sand over one second at 60 and at 120 frames per second', () => {
    const at60Hz = fakeWorld()
    const at120Hz = fakeWorld()
    const sixty = make(at60Hz)
    const oneTwenty = make(at120Hz)
    const before = at60Hz.sand.slice()

    for (let frame = 0; frame < 60; frame++) sixty.step(frame * (1000 / 60), 1)
    for (let frame = 0; frame < 120; frame++) oneTwenty.step(frame * (1000 / 120), 0.5)

    expect(at60Hz.sand).not.toEqual(before)
    expect(at120Hz.sand).toEqual(at60Hz.sand)
  })

  it('runs no more than three steps after a 5 second gap between frames', () => {
    const gapped = fakeWorld()
    const threeSteps = fakeWorld()
    const fourSteps = fakeWorld()
    const afterGap = make(gapped)

    afterGap.step(5000, 300)
    run(make(threeSteps), 3)
    run(make(fourSteps), 4)

    expect(gapped.sand).toEqual(threeSteps.sand)
    expect(gapped.sand).not.toEqual(fourSteps.sand)
  })

  it('is hit at its spout, labels to the right of it, and moves with its slot', () => {
    const world = fakeWorld()
    const instance = make(world)

    expect(instance.hits(SPOUT.x, SPOUT.y + 10)).toBe(true)
    expect(instance.hits(SPOUT.x + 60, SPOUT.y + 10)).toBe(false)
    expect(instance.label()).toEqual({ x: SPOUT.x + 26, y: SPOUT.y + 2, side: 'right' })

    instance.resize({ ...SPOUT, x: 102, y: 60 })

    expect(instance.hits(102, 70)).toBe(true)
    expect(instance.label()).toEqual({ x: 102 + 26, y: 62, side: 'right' })
  })
})
