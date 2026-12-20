import { fixedSteps } from '../fixedSteps.ts'
import type { Palette, Slot, Toy } from '../toy.ts'
import { createSandPicture } from './silt/sandPicture.ts'
import {
  type Activity,
  createActivity,
  isSettled,
  leakFloor,
  pour,
  stepSand,
} from './silt/sandSim.ts'

const SPOUT_DEPTH = 22
const BURST_FRAMES = 70
const DRAG_SLOP = 8
const WARM_UP_FRAMES = 520
const SETTLE_LIMIT = 4000

const grain = (random: () => number): number => 1 + Math.floor(random() * 4)

const drawSpout = (
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  { x, y }: { x: number; y: number },
): void => {
  ctx.save()
  ctx.translate(x, y)
  ctx.fillStyle = palette.fg
  ctx.beginPath()
  ctx.moveTo(-17, 0)
  ctx.lineTo(17, 0)
  ctx.lineTo(4, 16)
  ctx.lineTo(4, SPOUT_DEPTH)
  ctx.lineTo(-4, SPOUT_DEPTH)
  ctx.lineTo(-4, 16)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = palette.accent
  ctx.beginPath()
  ctx.moveTo(-13, 2)
  ctx.quadraticCurveTo(0, -9, 13, 2)
  ctx.closePath()
  ctx.fill()
  ctx.restore()
}

interface Drag {
  x0: number
  y0: number
  pouring: boolean
}

export const createSiltToy = (random: () => number = Math.random): Toy => ({
  create({ slot, world, reducedMotion }) {
    let spout = { x: 0, y: 0 }
    let burst = 0
    let drag: Drag | null = null
    let grid: Uint8Array | null = null
    let activity: Activity = createActivity(world)
    const picture = createSandPicture()
    const stepsFor = fixedSteps()

    const place = (target: Slot) => {
      spout = { x: Math.floor(target.x / world.cell) * world.cell + world.cell / 2, y: target.y }
    }
    place(slot)

    const follow = (): void => {
      if (grid === world.sand) return
      grid = world.sand
      activity = createActivity(world)
      picture.markAll()
    }

    const pourFromSpout = (): void => {
      const x = Math.floor(spout.x / world.cell) + Math.floor(random() * 3) - 1
      const y = Math.floor((spout.y + SPOUT_DEPTH) / world.cell)
      const count = burst > 0 ? 4 : 1
      for (let k = 0; k < count; k++) {
        const spread = burst > 0 ? Math.floor(random() * 5) - 2 : 0
        pour(world, activity, x + spread, y, grain(random))
      }
      if (burst > 0) burst--
    }

    const pourAt = (px: number, py: number): void => {
      const cx = Math.floor(px / world.cell)
      const cy = Math.floor(py / world.cell)
      for (let dy = -1; dy <= 1; dy++)
        for (let dx = -2; dx <= 2; dx++)
          if (random() >= 0.35) pour(world, activity, cx + dx, cy + dy, grain(random))
    }

    const followDrag = (): void => {
      const { pointer } = world
      if (!pointer.down || pointer.grabbed) {
        drag = null
        return
      }
      drag ??= { x0: pointer.x, y0: pointer.y, pouring: false }
      if (Math.hypot(pointer.x - drag.x0, pointer.y - drag.y0) > DRAG_SLOP) drag.pouring = true
      if (drag.pouring && pointer.y < world.floorY) pourAt(pointer.x, pointer.y)
    }

    const tick = (): void => {
      follow()
      pourFromSpout()
      followDrag()
      leakFloor(world, activity, random)
      picture.mark(activity)
      activity = stepSand(world, activity, random)
      picture.mark(activity)
    }

    const settle = (): void => {
      for (let i = 0; i < SETTLE_LIMIT && !isSettled(activity); i++)
        activity = stepSand(world, activity, random)
    }

    follow()
    for (let i = 0; i < WARM_UP_FRAMES; i++) {
      pourFromSpout()
      activity = stepSand(world, activity, random)
    }
    if (reducedMotion) settle()

    return {
      step(_now, frames) {
        for (let i = stepsFor(frames); i > 0; i--) tick()
      },

      draw(ctx, palette) {
        follow()
        picture.draw(ctx, world, palette.dark)
        drawSpout(ctx, palette, spout)
      },

      hits(x, y) {
        return Math.abs(x - spout.x) < 24 && y > spout.y - 8 && y < spout.y + 30
      },

      poke() {
        burst = BURST_FRAMES
        if (!reducedMotion) return
        follow()
        while (burst > 0) {
          pourFromSpout()
          activity = stepSand(world, activity, random)
        }
        settle()
        picture.markAll()
      },

      resize(next) {
        place(next)
      },

      dispose() {
        world.sand.fill(0)
      },

      label() {
        return { x: spout.x + 26, y: spout.y + 2, side: 'right' }
      },
    }
  },
})

export const toy = createSiltToy()
