import { describe, expect, it } from 'vitest'

import { APPS } from '../../../appRegistry.ts'
import type { Palette, Slot, World } from '../toy.ts'
import { type WordmarkSegment, layoutWordmark } from '../wordmark.ts'
import { seededRandom } from '../seededRandom.ts'
import { slotsFor } from '../slots.ts'
import { type BoidsInstance, createBoidsToy } from './boids.ts'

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

type Box = [left: number, top: number, right: number, bottom: number]

const segment = (text: string, x: number, width: number, baseline: number): WordmarkSegment => ({
  text,
  style: 'bold',
  x,
  baseline,
  width,
})

const DESKTOP_WORDMARK = {
  segments: [segment('home', 100, 440, 420), segment('ed', 552, 148, 420)],
  letters: [
    [100, 300, 220, 420],
    [232, 340, 370, 420],
    [382, 340, 540, 420],
    [552, 300, 700, 420],
  ] as Box[],
}

const PHONE_WORDMARK = {
  segments: [
    segment('home', 40, 320, 340),
    segment('of', 80, 90, 450),
    segment('ed', 190, 140, 450),
  ],
  letters: [
    [40, 262, 150, 340],
    [162, 287, 360, 340],
    [80, 370, 170, 450],
    [190, 395, 330, 450],
  ] as Box[],
}

const ROOMY_WORDMARK = {
  segments: [segment('home', 100, 700, 420), segment('ed', 820, 260, 420)],
  letters: [
    [100, 340, 800, 420],
    [820, 300, 1080, 420],
  ] as Box[],
}

const FEW_PERCHES = {
  segments: [segment('home', 100, 300, 420), segment('i', 600, 20, 420)],
  letters: [
    [100, 340, 196, 420],
    [600, 340, 620, 420],
  ] as Box[],
}

interface FakeWorldOptions {
  width?: number
  height?: number
  phone?: boolean
  wordmark?: { segments: readonly WordmarkSegment[]; letters: Box[]; fontSize?: number }
}

const fakeWorld = ({
  width = 800,
  height = 600,
  phone = false,
  wordmark = phone ? PHONE_WORDMARK : DESKTOP_WORDMARK,
}: FakeWorldOptions = {}): World => {
  const floorY = height - 64
  const columns = width / CELL
  const rows = floorY / CELL
  const { segments, letters, fontSize = 100 } = wordmark
  const world: World = {
    width,
    height,
    phone,
    floorY,
    wordmark: { phone, fontSize, segments, lastBaseline: segments.at(-1)!.baseline },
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
  for (const [left, top, right, bottom] of letters)
    for (let y = top; y < bottom; y += CELL)
      for (let x = left; x < right; x += CELL) world.solid[world.cellAt(x, y)] = 1
  return world
}

const GLYPH_WIDTH = { bold: 0.62, serif: 0.46 }
const TALL_LETTERS = new Set(['h', 'd', 'f'])
const onGrid = (value: number): number => Math.round(value / CELL) * CELL

const stageWordmark = (width: number, height: number) => {
  const layout = layoutWordmark(
    width,
    height,
    (text, style, fontSize) => text.length * GLYPH_WIDTH[style] * fontSize,
  )
  const letters = layout.segments.flatMap(({ text, x, baseline, width: wide }) =>
    [...text].map((letter, i): Box => {
      const advance = wide / text.length
      const top = baseline - layout.fontSize * (TALL_LETTERS.has(letter) ? 0.72 : 0.52)
      const left = x + i * advance + advance * 0.08
      return [onGrid(left), onGrid(top), onGrid(left + advance * 0.84), onGrid(baseline)]
    }),
  )
  return { ...layout, letters }
}

const BIRD_REACH = 6

const roomsOfOtherToys = (world: World): Map<string, Box> =>
  new Map(
    [...slotsFor(['fridge', 'espy', 'karesansui', 'wotd'], world)].map(([id, { x, y, size }]) => {
      const halfHeight = id === 'wotd' ? world.wordmark.fontSize * 0.2 : size / 2
      return [id, [x - size / 2, y - halfHeight, x + size / 2, y + halfHeight]]
    }),
  )

const STEP_MS = 1000 / 60

const STAGES = [
  [1440, 800],
  [390, 844],
] as const

const flightsHome = (width: number, height: number) => {
  const wordmark = stageWordmark(width, height)
  const world = fakeWorld({ width, height, phone: wordmark.phone, wordmark })
  const home = slotsFor(['boids'], world).get('boids')!
  const instance = createBoidsToy(unitRandom()).create({
    app: boids,
    slot: home,
    world,
    reducedMotion: false,
  })
  const paths: { x: number; y: number; perched: boolean }[][] = []
  moveOver(world, home, 0)
  for (let frame = 0; frame < 1200 && !(paths.length && instance.state() === 'perched'); frame++) {
    instance.step(frame * STEP_MS, 1)
    if (instance.state() !== 'flying')
      instance.birds().forEach((bird, i) => (paths[i] ??= []).push(bird))
  }
  expect(paths).toHaveLength(instance.birds().length)
  return { world, paths }
}

const offLine = (
  point: { x: number; y: number },
  from: { x: number; y: number },
  to: { x: number; y: number },
): number =>
  Math.abs((to.x - from.x) * (point.y - from.y) - (to.y - from.y) * (point.x - from.x)) /
  Math.hypot(to.x - from.x, to.y - from.y)

const run = (instance: BoidsInstance, from: number, to: number, fps = 60): void => {
  const frames = Math.round(((to - from) * fps) / 1000)
  for (let frame = 0; frame < frames; frame++) instance.step(from + (frame * 1000) / fps, 60 / fps)
}

const moveOver = (world: World, at: { x: number; y: number }, now: number): void => {
  Object.assign(world.pointer, { ...at, inside: true, movedAt: now })
}

const tapElsewhere = (world: World, now: number): void => {
  Object.assign(world.pointer, { x: 20, y: 500, inside: false, movedAt: now })
}

const onTopEdge = (world: World, bird: { x: number; y: number }): boolean =>
  world.isSolid(bird.x, bird.y) && !world.occupied(bird.x, bird.y - 1)

const BIRD_WIDTH = 12

const closestPair = (birds: { x: number; y: number }[]): number => {
  let closest = Infinity
  for (const [i, a] of birds.entries())
    for (const b of birds.slice(i + 1))
      closest = Math.min(closest, Math.hypot(a.x - b.x, a.y - b.y))
  return closest
}

interface Bird {
  x: number
  y: number
  fill: string
}

interface Shape {
  paint: 'fill' | 'stroke'
  style: string
  points: { x: number; y: number }[]
}

const shapesDrawn = (instance: BoidsInstance): Shape[] => {
  const shapes: Shape[] = []
  let path: { x: number; y: number }[][] = []
  const style = { fill: '', stroke: '' }
  const at = (x: number, y: number) => path.at(-1)!.push({ x, y })
  const ctx = {
    set fillStyle(value: string) {
      style.fill = value
    },
    set strokeStyle(value: string) {
      style.stroke = value
    },
    lineWidth: 1,
    lineCap: 'butt',
    beginPath() {
      path = []
    },
    closePath() {},
    moveTo(x: number, y: number) {
      path.push([{ x, y }])
    },
    lineTo: at,
    quadraticCurveTo(cx: number, cy: number, x: number, y: number) {
      at(cx, cy)
      at(x, y)
    },
    fill() {
      for (const points of path) shapes.push({ paint: 'fill', style: style.fill, points })
    },
    stroke() {
      for (const points of path) shapes.push({ paint: 'stroke', style: style.stroke, points })
    },
  }
  instance.draw(ctx as unknown as CanvasRenderingContext2D, PALETTE)
  return shapes
}

const birdsDrawn = (instance: BoidsInstance): Bird[] =>
  shapesDrawn(instance)
    .filter((shape) => shape.paint === 'fill')
    .map(({ style, points: [first] }) => ({ x: first!.x, y: first!.y, fill: style }))

const boids = APPS.find((app) => app.id === 'boids')!

const unitRandom = (): (() => number) => {
  const random = seededRandom('boids')
  return () => random(0, 1)
}

const make = (world: World, reducedMotion = false): BoidsInstance =>
  createBoidsToy(unitRandom()).create({ app: boids, slot: FLOCK_HOME, world, reducedMotion })

const birdsCentre = (birds: Bird[]): { x: number; y: number } => ({
  x: birds.reduce((sum, bird) => sum + bird.x, 0) / birds.length,
  y: birds.reduce((sum, bird) => sum + bird.y, 0) / birds.length,
})

const birdsWithin = (birds: Bird[], at: { x: number; y: number }, reach: number): number =>
  birds.filter((bird) => Math.hypot(bird.x - at.x, bird.y - at.y) < reach).length

describe('Boids toy', () => {
  it('draws a flock of 38 birds in the foreground colour, 22 on a phone, when the letters have room', () => {
    const desktop = birdsDrawn(make(fakeWorld({ width: 1200, wordmark: ROOMY_WORDMARK })))
    const phone = birdsDrawn(make(fakeWorld({ width: 400, height: 800, phone: true })))

    expect(desktop).toHaveLength(38)
    expect(phone).toHaveLength(22)
    expect(new Set(desktop.map((bird) => bird.fill))).toEqual(new Set([PALETTE.fg]))
  })

  it('starts with every bird perched on a top edge of the wordmark', () => {
    const world = fakeWorld({ width: 1200, wordmark: ROOMY_WORDMARK })
    const instance = make(world)

    expect(instance.state()).toBe('perched')
    expect(instance.birds()).toHaveLength(38)
    for (const bird of instance.birds()) {
      expect(bird.perched).toBe(true)
      expect(onTopEdge(world, bird)).toBe(true)
    }
  })

  it('draws each perched bird sitting upright on its letter, on legs that stop short of the ink', () => {
    const world = fakeWorld()
    const instance = make(world)
    const shapes = shapesDrawn(instance)
    const bodies = shapes.filter((shape) => shape.paint === 'fill')
    const legs = shapes.filter((shape) => shape.paint === 'stroke')

    expect(new Set(legs.map((leg) => leg.style))).toEqual(new Set([PALETTE.muted]))
    instance.birds().forEach((bird, i) => {
      const body = bodies[i]!.points
      const top = Math.min(...body.map((p) => p.y))
      const bottom = Math.max(...body.map((p) => p.y))
      const xs = body.map((p) => p.x)
      expect(bottom).toBeLessThan(bird.y - 2)
      expect(bottom).toBeGreaterThan(bird.y - 4)
      expect(bird.y - top).toBeGreaterThan(9)
      expect(bird.y - top).toBeLessThan(14)
      expect(Math.max(...xs) - Math.min(...xs)).toBeLessThanOrEqual(12.5)
      expect(Math.abs((Math.max(...xs) + Math.min(...xs)) / 2 - bird.x)).toBeLessThan(2)
      const own = legs.slice(i * 2, i * 2 + 2)
      expect(own.every(({ points }) => points.every((p) => Math.abs(p.x - bird.x) < 1.5))).toBe(
        true,
      )
      for (const { points } of own) {
        expect(Math.max(...points.map((p) => p.y))).toBeLessThan(bird.y)
        expect(Math.max(...points.map((p) => p.y))).toBeGreaterThan(bird.y - 1)
      }
    })
  })

  it('keeps its perches clear of the Armoury sword and of the Silt pile, on a phone too', () => {
    const desktop = make(fakeWorld()).birds()
    const phone = make(fakeWorld({ width: 400, height: 800, phone: true })).birds()
    const near = (birds: { x: number; y: number }[], x: number, reach: number, below = Infinity) =>
      birds.filter((bird) => Math.abs(bird.x - x) < reach && bird.y < below)

    expect(near(desktop, 690, 12)).toEqual([])
    expect(near(desktop, 377, 60)).toEqual([])
    expect(near(phone, 52, 10)).toEqual([])
    expect(near(phone, 242, 50, 340)).toEqual([])
  })

  it('keeps its perches clear of the Silt stream all the way down a phone wordmark with a second line', () => {
    const birds = make(fakeWorld({ width: 400, height: 800, phone: true })).birds()
    const secondLine = birds.filter((bird) => bird.y > 340)
    const underTheSpout = make(
      fakeWorld({
        width: 400,
        height: 800,
        phone: true,
        wordmark: {
          segments: PHONE_WORDMARK.segments,
          letters: [...PHONE_WORDMARK.letters.slice(0, 2), [60, 395, 380, 450]],
        },
      }),
    ).birds()

    expect(birds.filter((bird) => Math.abs(bird.x - 242) < 50)).toEqual([])
    expect(secondLine.length).toBeGreaterThan(0)
    expect(underTheSpout.filter((bird) => bird.y > 340 && Math.abs(bird.x - 242) < 62)).toEqual([])
    expect(underTheSpout.filter((bird) => bird.y > 340 && bird.x > 304).length).toBeGreaterThan(0)
  })

  it('gives every bird a perch of its own, a bird apart, when the letters have room for only a few', () => {
    for (const reducedMotion of [false, true]) {
      const world = fakeWorld({ wordmark: FEW_PERCHES })
      const birds = make(world, reducedMotion).birds()

      expect(birds.length).toBeGreaterThan(3)
      expect(birds.length).toBeLessThan(38)
      expect(birdsDrawn(make(world, reducedMotion))).toHaveLength(birds.length)
      for (const bird of birds) {
        expect(bird.perched).toBe(true)
        expect(onTopEdge(world, bird)).toBe(true)
      }
      expect(closestPair(birds)).toBeGreaterThanOrEqual(BIRD_WIDTH)
    }
  })

  it('never moves its perched birds under reduced motion, even when poked', () => {
    const world = fakeWorld()
    const instance = make(world, true)
    const before = instance.birds()
    const bird = before[0]!

    expect(before.every((each) => each.perched && onTopEdge(world, each))).toBe(true)
    expect(instance.hits(bird.x, bird.y)).toBe(true)
    expect(instance.hits(bird.x + 300, 560)).toBe(false)
    instance.poke(bird.x, bird.y)

    expect(instance.birds()).toEqual(before)
  })

  it('is lifted by a pointer moving over the stage', () => {
    const world = fakeWorld()
    const instance = make(world)
    const before = instance.birds()

    moveOver(world, { x: 600, y: 200 }, 0)
    run(instance, 0, 500)

    expect(instance.state()).toBe('flying')
    expect(instance.birds().filter((bird) => bird.perched)).toEqual([])
    expect(instance.birds()).not.toEqual(before)
  })

  it('is lifted by a poke, which scatters the birds away from it', () => {
    const world = fakeWorld()
    const instance = make(world)
    const bird = instance.birds()[10]!
    const near = (birds: { x: number; y: number }[]) =>
      birds.filter((each) => Math.hypot(each.x - bird.x, each.y - bird.y) < 40).length
    const crowdBefore = near(instance.birds())

    instance.poke(bird.x, bird.y)
    run(instance, 0, 500)

    expect(instance.state()).toBe('flying')
    expect(near(instance.birds())).toBeLessThan(crowdBefore / 2)
  })

  it('flies no faster than 144px a second near the pointer it chases, scattered by a poke there, and on its way home', () => {
    const world = fakeWorld()
    const instance = make(world)
    const fastest = { flying: 0, landing: 0 }
    let before = instance.birds()
    const stepAndMeasure = (now: number): void => {
      instance.step(now, 1)
      const birds = instance.birds()
      const state = instance.state()
      const { x, y } = world.pointer
      if (state !== 'perched')
        birds.forEach((bird, i) => {
          if (state === 'flying' && Math.hypot(before[i]!.x - x, before[i]!.y - y) > 120) return
          const moved = Math.hypot(bird.x - before[i]!.x, bird.y - before[i]!.y)
          fastest[state] = Math.max(fastest[state], moved)
        })
      before = birds
    }

    for (let now = 0; now < 4000; now += STEP_MS) {
      moveOver(world, { x: 420, y: 180 }, now)
      stepAndMeasure(now)
    }
    const fromPointer = (bird: { x: number; y: number }): number =>
      Math.hypot(bird.x - world.pointer.x, bird.y - world.pointer.y)
    const nearest = instance.birds().sort((a, b) => fromPointer(a) - fromPointer(b))[0]!
    expect(fromPointer(nearest)).toBeLessThan(60)
    instance.poke(nearest.x, nearest.y)
    for (let now = 4000; now < 16000; now += STEP_MS) stepAndMeasure(now)

    expect(instance.state()).toBe('perched')
    expect(fastest.flying).toBeGreaterThan(2)
    expect(fastest.flying).toBeLessThan(2.401)
    expect(fastest.landing).toBeLessThan(2.401)
  })

  it('flies back and settles on the wordmark about 2.5s after the last input', () => {
    const world = fakeWorld()
    const instance = make(world)
    moveOver(world, { x: 600, y: 200 }, 0)
    run(instance, 0, 1000)
    moveOver(world, { x: 620, y: 210 }, 1000)

    run(instance, 1000, 3400)
    expect(instance.state()).toBe('flying')
    run(instance, 3400, 3600)
    expect(instance.state()).toBe('landing')
    run(instance, 3600, 12000)

    expect(instance.state()).toBe('perched')
    for (const bird of instance.birds()) {
      expect(bird.perched).toBe(true)
      expect(onTopEdge(world, bird)).toBe(true)
    }
  })

  it('takes off again when input comes while it is landing', () => {
    const world = fakeWorld()
    const instance = make(world)
    moveOver(world, { x: 600, y: 200 }, 0)
    run(instance, 0, 3000)
    expect(instance.state()).toBe('landing')

    moveOver(world, { x: 300, y: 150 }, 3000)
    run(instance, 3000, 3100)

    expect(instance.state()).toBe('flying')
    expect(instance.birds().filter((bird) => bird.perched)).toEqual([])
  })

  it('lifts, flies and settles the same way at 60 and at 120 frames per second', () => {
    const sixtyWorld = fakeWorld()
    const oneTwentyWorld = fakeWorld()
    const sixty = make(sixtyWorld)
    const oneTwenty = make(oneTwentyWorld)
    const timeline = (world: World, instance: BoidsInstance, fps: number): unknown[] => {
      const seen: unknown[] = []
      moveOver(world, { x: 600, y: 200 }, 0)
      run(instance, 0, 1000, fps)
      seen.push(instance.birds())
      run(instance, 1000, 2600, fps)
      seen.push(instance.state(), instance.birds())
      run(instance, 2600, 9000, fps)
      seen.push(instance.state(), instance.birds())
      return seen
    }

    expect(timeline(oneTwentyWorld, oneTwenty, 120)).toEqual(timeline(sixtyWorld, sixty, 60))
  })

  it('flies no more than three steps after a 5 second gap between frames', () => {
    const lifted = (): BoidsInstance => {
      const world = fakeWorld()
      const instance = make(world)
      tapElsewhere(world, 0)
      run(instance, 0, 200)
      return instance
    }
    const gapped = lifted()
    const threeSteps = lifted()
    const fourSteps = lifted()

    gapped.step(5200, 300)
    for (let frame = 0; frame < 3; frame++) threeSteps.step(200 + frame * 16, 1)
    for (let frame = 0; frame < 4; frame++) fourSteps.step(200 + frame * 16, 1)

    expect(gapped.birds()).toEqual(threeSteps.birds())
    expect(gapped.birds()).not.toEqual(fourSteps.birds())
  })

  it('stays perched through a resize, on the perches of the new wordmark', () => {
    const world = fakeWorld()
    const instance = make(world)
    Object.assign(world, fakeWorld({ width: 400, height: 800, phone: true }))

    instance.resize({ x: 156, y: 178, size: 120 })

    expect(instance.state()).toBe('perched')
    for (const bird of instance.birds()) {
      expect(onTopEdge(world, bird)).toBe(true)
      expect(instance.label().y).toBeLessThan(bird.y - 12)
    }
    expect(instance.label().x).toBe(156)
  })

  it('grows back to its full flock when a resize that left few perches is undone, perched or flying', () => {
    for (const lifted of [false, true]) {
      const world = fakeWorld({ width: 1200, wordmark: ROOMY_WORDMARK })
      const instance = make(world)
      if (lifted) {
        moveOver(world, { x: 600, y: 200 }, 0)
        run(instance, 0, 300)
      }

      Object.assign(world, fakeWorld({ width: 1200, wordmark: FEW_PERCHES }))
      instance.resize(FLOCK_HOME)
      const few = instance.birds().length
      Object.assign(world, fakeWorld({ width: 1200, wordmark: ROOMY_WORDMARK }))
      instance.resize(FLOCK_HOME)
      run(instance, 300, 12000)

      expect(few).toBeLessThan(38)
      expect(instance.birds()).toHaveLength(38)
      expect(birdsDrawn(instance)).toHaveLength(38)
      expect(instance.state()).toBe('perched')
      for (const bird of instance.birds()) expect(onTopEdge(world, bird)).toBe(true)
      expect(closestPair(instance.birds())).toBeGreaterThanOrEqual(BIRD_WIDTH)
    }
  })

  it('flies each bird home on a curve that strays at least 12px from the straight line to its perch, on a desktop and a phone', () => {
    for (const [width, height] of STAGES) {
      const { world, paths } = flightsHome(width, height)

      paths.forEach((path, bird) => {
        const start = path[0]!
        const end = path.at(-1)!
        const stray = Math.max(...path.map((point) => offLine(point, start, end)))
        expect(stray, `${width}x${height} bird ${bird}`).toBeGreaterThanOrEqual(12)
        expect(end.perched).toBe(true)
        expect(onTopEdge(world, end)).toBe(true)
      })
    }
  })

  it('flies each bird home without sharp corners, turning no more than 20 degrees a step, on a desktop and a phone', () => {
    for (const [width, height] of STAGES) {
      const { paths } = flightsHome(width, height)
      const corners: string[] = []

      paths.forEach((path, bird) => {
        const moving = path.filter((point, i) => i === 0 || !point.perched)
        const legs = moving
          .slice(1)
          .map((point, i) => ({ dx: point.x - moving[i]!.x, dy: point.y - moving[i]!.y }))
          .filter(({ dx, dy }) => Math.hypot(dx, dy) > 0.3)
        legs.slice(1).forEach((leg, i) => {
          const turn = Math.abs(
            Math.atan2(
              legs[i]!.dx * leg.dy - legs[i]!.dy * leg.dx,
              legs[i]!.dx * leg.dx + legs[i]!.dy * leg.dy,
            ),
          )
          if (turn > Math.PI / 9) corners.push(`${width}x${height} bird ${bird} step ${i}`)
        })
      })

      expect(corners.slice(0, 5)).toEqual([])
    }
  })

  it('flies home as birds at their own heights, not as one ruler line, on a desktop and a phone', () => {
    for (const [width, height] of STAGES) {
      const { paths } = flightsHome(width, height)
      const halfwayHeights = paths
        .filter((path) => Math.abs(path.at(-1)!.x - path[0]!.x) > 60)
        .map((path) => {
          const halfway = (path[0]!.x + path.at(-1)!.x) / 2
          const goingRight = path.at(-1)!.x > path[0]!.x
          return path.find((point) => (goingRight ? point.x >= halfway : point.x <= halfway))!.y
        })

      expect(halfwayHeights.length, `${width}x${height}`).toBeGreaterThan(4)
      expect(Math.max(...halfwayHeights) - Math.min(...halfwayHeights)).toBeGreaterThan(10)
    }
  })

  it('landing never enters the rooms of other toys, after a lift from its home, on a desktop and a phone', () => {
    for (const [width, height] of [
      [1440, 800],
      [390, 844],
    ] as const) {
      const wordmark = stageWordmark(width, height)
      const world = fakeWorld({ width, height, phone: wordmark.phone, wordmark })
      const home = slotsFor(['boids'], world).get('boids')!
      const instance = createBoidsToy(unitRandom()).create({
        app: boids,
        slot: home,
        world,
        reducedMotion: false,
      })
      const rooms = roomsOfOtherToys(world)
      const intruders: string[] = []
      let landed = false

      moveOver(world, home, 0)
      for (let frame = 0; frame < 900; frame++) {
        instance.step(frame * STEP_MS, 1)
        if (instance.state() === 'flying') continue
        landed = true
        for (const bird of instance.birds())
          for (const [id, [left, top, right, bottom]] of rooms)
            if (
              bird.x > left - BIRD_REACH &&
              bird.x < right + BIRD_REACH &&
              bird.y > top - BIRD_REACH &&
              bird.y < bottom + BIRD_REACH
            )
              intruders.push(
                `${width}x${height} ${id} frame ${frame} at ${Math.round(bird.x)},${Math.round(bird.y)}`,
              )
      }

      expect(landed).toBe(true)
      expect(intruders.slice(0, 5)).toEqual([])
      expect(instance.state()).toBe('perched')
    }
  })

  it('perches on top of sand piled on its letter', () => {
    const world = fakeWorld()
    const instance = make(world)
    const bird = instance.birds()[0]!
    for (let y = bird.y - 3 * CELL; y < bird.y; y += CELL) world.sand[world.cellAt(bird.x, y)] = 1

    run(instance, 0, 100)

    expect(instance.birds()[0]).toEqual({ ...bird, y: bird.y - 3 * CELL })
  })

  it('lands every bird on a perch of its own, on top of sand piled there while it flew', () => {
    for (const wordmark of [DESKTOP_WORDMARK, FEW_PERCHES]) {
      const world = fakeWorld({ wordmark })
      const instance = make(world)
      const buried = instance.birds()[1]!
      instance.poke(buried.x, buried.y)
      for (let y = buried.y - 3 * CELL; y < buried.y; y += CELL)
        for (let x = buried.x - 2 * CELL; x <= buried.x + 2 * CELL; x += CELL)
          world.sand[world.cellAt(x, y)] = 1

      run(instance, 0, 14000)

      const birds = instance.birds()
      expect(instance.state()).toBe('perched')
      expect(birds.filter((bird) => !onTopEdge(world, bird))).toEqual([
        expect.objectContaining({ x: buried.x, y: buried.y - 3 * CELL }),
      ])
      expect(closestPair(birds)).toBeGreaterThanOrEqual(BIRD_WIDTH)
    }
  })

  it('lands from below the wordmark by flying round its letters, never into them', () => {
    const world = fakeWorld()
    const instance = make(world)
    for (let now = 0; now < 3000; now += STEP_MS) {
      moveOver(world, { x: 400, y: 480 }, now)
      instance.step(now, 1)
    }
    let inside = instance.birds().map((bird) => world.isSolid(bird.x, bird.y))
    let landings = 0
    let intoLetters = 0

    for (let now = 3000; now < 16000; now += STEP_MS) {
      instance.step(now, 1)
      const birds = instance.birds()
      if (instance.state() === 'landing') {
        landings++
        birds.forEach((bird, i) => {
          if (!bird.perched && !inside[i] && world.isSolid(bird.x, bird.y)) intoLetters++
        })
      }
      inside = birds.map((bird) => world.isSolid(bird.x, bird.y))
    }

    expect(landings).toBeGreaterThan(0)
    expect(instance.state()).toBe('perched')
    expect(intoLetters).toBe(0)
  })

  it('follows the pointer while it moves over the stage, and settles on the wordmark once it rests', () => {
    const world = fakeWorld()
    const instance = make(world)
    const pointer = { x: 680, y: 180 }
    for (let now = 0; now < 3000; now += STEP_MS) {
      moveOver(world, pointer, now)
      instance.step(now, 1)
    }

    const near = birdsWithin(birdsDrawn(instance), pointer, 120)
    run(instance, 3000, 14000)

    expect(near).toBeGreaterThanOrEqual(instance.birds().length * 0.75)
    expect(instance.state()).toBe('perched')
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
    for (let now = 0; now < 60000; now += STEP_MS) {
      if (now % 2000 < STEP_MS) tapElsewhere(world, now)
      instance.step(now, 1)
      if (now > 5000) for (const bird of birdsDrawn(instance)) highest = Math.min(highest, bird.y)
    }

    expect(instance.state()).toBe('flying')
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
    let highest = Infinity
    for (let now = 0; now < 5000; now += STEP_MS) {
      moveOver(world, pointer, now)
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
    for (let now = 0; now < 60000; now += STEP_MS) {
      if (now % 2000 < STEP_MS) tapElsewhere(world, now)
      instance.step(now, 1)
      if (now < 8000) continue
      const centre = birdsCentre(birdsDrawn(instance))
      widest = Math.max(widest, Math.abs(centre.x - home.x))
      tallest = Math.max(tallest, Math.abs(centre.y - home.y))
    }

    expect(instance.state()).toBe('flying')
    expect(widest).toBeLessThan(50)
    expect(tallest).toBeLessThan(40)
  })

  it('labels a perched flock above its highest bird, on a phone, under reduced motion and after it resettles', () => {
    const desktop = fakeWorld()
    const phoneWorld = fakeWorld({ width: 400, height: 800, phone: true })
    const lifted = make(desktop)
    lifted.poke(lifted.birds()[0]!.x, lifted.birds()[0]!.y)
    run(lifted, 0, 14000)

    for (const instance of [make(desktop), make(phoneWorld), make(desktop, true), lifted]) {
      const anchor = instance.label()
      expect(instance.state()).toBe('perched')
      expect(anchor.side).toBe('above')
      for (const bird of instance.birds()) expect(anchor.y).toBeLessThan(bird.y - 12)
    }
  })

  it('labels above its flock and glides with it, never jumping, even through a scatter', () => {
    const world = fakeWorld()
    const instance = make(world)
    const birds = instance.birds()
    const middleY = birds.reduce((sum, bird) => sum + bird.y, 0) / birds.length
    let anchor = instance.label()
    let biggestStep = 0

    expect(anchor.side).toBe('above')
    expect(anchor.y).toBeLessThan(middleY - 20)
    instance.poke(birds[0]!.x, birds[0]!.y)
    for (let now = 0; now < 6000; now += STEP_MS) {
      instance.step(now, 1)
      const next = instance.label()
      biggestStep = Math.max(biggestStep, Math.hypot(next.x - anchor.x, next.y - anchor.y))
      anchor = next
    }

    expect(biggestStep).toBeLessThan(3)
  })
})
