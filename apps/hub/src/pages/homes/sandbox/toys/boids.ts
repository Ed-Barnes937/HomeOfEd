import { fixedSteps } from '../fixedSteps.ts'
import type { Slot, Toy, World } from '../toy.ts'
import {
  type Flock,
  type Goal,
  centreOf,
  createFlock,
  fitAround,
  scatter,
  stepFlock,
} from './boids/flock.ts'

const DESKTOP_COUNT = 38
const PHONE_COUNT = 22
const WARM_UP_FRAMES = 240
const STILL_SCATTER_FRAMES = 30
const FOLLOW_FOR_MS = 4000
const HIT_REACH = 16
const EDGE = 40
const SWING = 0.28
const PHONE_SWING = 0.04
const PHONE_PATCH = 18
const BOB = 30
const PHONE_BOB = 14
const BIRD_REACH = 8

const seed = (flock: Flock, home: Slot, world: World, random: () => number): void => {
  for (let i = 0; i < flock.count; i++) {
    const spreadX = home.x + (random() - 0.5) * world.width * 0.4
    flock.x[i] = Math.max(EDGE, Math.min(world.width - EDGE, spreadX))
    flock.y[i] = home.y + (random() - 0.5) * world.height * 0.1
    flock.vx[i] = (random() - 0.5) * 3
    flock.vy[i] = (random() - 0.5) * 1.2
  }
}

const drawBirds = (ctx: CanvasRenderingContext2D, flock: Flock, scale: number): void => {
  ctx.beginPath()
  for (let i = 0; i < flock.count; i++) {
    const x = flock.x[i]!
    const y = flock.y[i]!
    const angle = Math.atan2(flock.vy[i]!, flock.vx[i]!)
    const c = Math.cos(angle) * scale
    const s = Math.sin(angle) * scale
    ctx.moveTo(x + c * 7, y + s * 7)
    ctx.lineTo(x - c * 4 - s * 3.4, y - s * 4 + c * 3.4)
    ctx.lineTo(x - c * 2, y - s * 2)
    ctx.lineTo(x - c * 4 + s * 3.4, y - s * 4 - c * 3.4)
    ctx.closePath()
  }
  ctx.fill()
}

export const createBoidsToy = (random: () => number = Math.random): Toy => ({
  create({ slot, world, reducedMotion }) {
    const flock = createFlock(world.phone ? PHONE_COUNT : DESKTOP_COUNT)
    const scale = world.phone ? 0.9 : 1.1
    let home = slot
    let frame = 0
    const stepsFor = fixedSteps()

    const idleGoal = (): Goal => {
      const room = Math.max(0, Math.min(home.x, world.width - home.x) - EDGE)
      const swing = Math.min(world.width * (world.phone ? PHONE_SWING : SWING), room)
      return {
        x: home.x + Math.sin(frame * 0.004) * swing,
        y: home.y + Math.sin(frame * 0.007) * (world.phone ? PHONE_BOB : BOB),
        eager: false,
        ...(world.phone && {
          fence: {
            left: home.x - PHONE_PATCH,
            right: home.x + PHONE_PATCH,
            top: home.y - PHONE_PATCH,
            bottom: home.y + PHONE_PATCH,
          },
        }),
      }
    }

    const goalAt = (now: number): Goal => {
      const { pointer } = world
      if (pointer.inside && now - pointer.movedAt < FOLLOW_FOR_MS)
        return { x: pointer.x, y: pointer.y, eager: true }
      return idleGoal()
    }

    const fly = (frames: number): void => {
      for (let i = 0; i < frames; i++) stepFlock(flock, world, idleGoal())
    }

    const gatherHome = (): void => {
      for (let i = 0; i < WARM_UP_FRAMES; i++)
        stepFlock(flock, world, { x: home.x, y: home.y, eager: true })
      fitAround(flock, home, home.size / 2 - BIRD_REACH)
    }

    seed(flock, home, world, random)
    if (reducedMotion) gatherHome()
    else fly(WARM_UP_FRAMES)

    return {
      labelMoves: true,

      step(now, frames) {
        for (let i = stepsFor(frames); i > 0; i--) {
          frame++
          stepFlock(flock, world, goalAt(now))
        }
      },

      draw(ctx, palette) {
        ctx.fillStyle = palette.fg
        drawBirds(ctx, flock, scale)
      },

      hits(x, y) {
        for (let i = 0; i < flock.count; i++)
          if (Math.abs(flock.x[i]! - x) < HIT_REACH && Math.abs(flock.y[i]! - y) < HIT_REACH)
            return true
        return false
      },

      poke(x, y) {
        scatter(flock, x, y)
        if (reducedMotion) fly(STILL_SCATTER_FRAMES)
      },

      resize(next) {
        home = next
      },

      label() {
        const centre = centreOf(flock)
        return { x: centre.x, y: centre.y - 34, side: 'above' }
      },
    }
  },
})

export const toy = createBoidsToy()
