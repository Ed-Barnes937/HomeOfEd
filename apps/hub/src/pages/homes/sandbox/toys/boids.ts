import { fixedSteps } from '../fixedSteps.ts'
import type { Slot, Toy, ToyInstance, ToySetup, World } from '../toy.ts'
import {
  type Flock,
  type Goal,
  centreOf,
  createFlock,
  flyTo,
  scatter,
  stepFlock,
} from './boids/flock.ts'
import { slotsFor } from '../slots.ts'
import { type KeepOut, type Perch, placePerches } from './boids/perches.ts'
import { BLADE, standOnLetter } from './armoury.ts'
import { type Route, type Traits, drawTraits, flyAlong, planRoute } from './boids/homing.ts'

export type FlockState = 'perched' | 'flying' | 'landing'

export interface Bird {
  x: number
  y: number
  perched: boolean
}

export interface BoidsInstance extends ToyInstance {
  state(): FlockState
  birds(): Bird[]
}

export interface BoidsToy extends Toy {
  create(setup: ToySetup): BoidsInstance
}

const DESKTOP_COUNT = 38
const PHONE_COUNT = 22
const WARM_UP_FRAMES = 240
const SETTLE_AFTER_STEPS = 150
const FOLLOW_FOR_MS = 4000
const HIT_REACH = 16
const EDGE = 40
const SWING = 0.28
const PHONE_SWING = 0.04
const PHONE_PATCH = 18
const BOB = 30
const PHONE_BOB = 14
const BIRD_LENGTH = 11

const CRUISE_ABOVE = 24
const DROP_REACH = 2
const LABEL_LIFT = 34
const LABEL_GLIDE = 2.5
const PERCHED_HEIGHT = 11
const LABEL_GAP = 4
const BLADE_HALF_WIDTH = 5
const PILE_REACH = 1.35
const ROUTE_SCALES = [1, 0.5, 0.25, 0]
const ROUTE_CLEARANCE = 4
const ROUTE_LANDING_ZONE = 6
const ROUTE_TOUCHDOWN = 1.5

const keepOutOf = (world: World, birdWidth: number): KeepOut[] => {
  const slots = slotsFor(['armoury', 'silt'], world)
  const sword = standOnLetter(slots.get('armoury')!, world)
  const spout = slots.get('silt')!
  const swordReach = BLADE_HALF_WIDTH * sword.s + birdWidth / 2
  const pileReach = spout.size * PILE_REACH
  const firstBaseline = world.wordmark.segments[0]!.baseline
  return [
    {
      left: sword.x - swordReach,
      right: sword.x + swordReach,
      top: sword.y - BLADE * sword.s,
      bottom: sword.y + world.cell,
    },
    {
      left: spout.x - pileReach,
      right: spout.x + pileReach,
      top: spout.y,
      bottom: firstBaseline,
    },
    {
      left: spout.x - pileReach - birdWidth,
      right: spout.x + pileReach + birdWidth,
      top: firstBaseline,
      bottom: world.wordmark.lastBaseline,
    },
  ]
}

const seed = (flock: Flock, home: Slot, world: World, random: () => number): void => {
  for (let i = 0; i < flock.count; i++) {
    const spreadX = home.x + (random() - 0.5) * world.width * 0.4
    flock.x[i] = Math.max(EDGE, Math.min(world.width - EDGE, spreadX))
    flock.y[i] = home.y + (random() - 0.5) * world.height * 0.1
    flock.vx[i] = (random() - 0.5) * 3
    flock.vy[i] = (random() - 0.5) * 1.2
  }
}

const drawFlying = (
  ctx: CanvasRenderingContext2D,
  flock: Flock,
  perched: Uint8Array,
  scale: number,
): void => {
  ctx.beginPath()
  for (let i = 0; i < flock.count; i++) {
    if (perched[i]) continue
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

const drawSitting = (
  ctx: CanvasRenderingContext2D,
  flock: Flock,
  perched: Uint8Array,
  scale: number,
): void => {
  ctx.beginPath()
  for (let i = 0; i < flock.count; i++) {
    if (!perched[i]) continue
    const facing = i % 3 === 0 ? -scale : scale
    const x = flock.x[i]!
    const y = flock.y[i]!
    const at = (dx: number, dy: number): [number, number] => [x + dx * facing, y + dy * scale]
    ctx.moveTo(...at(-5.8, -7.6))
    ctx.lineTo(...at(-2.8, -5.4))
    ctx.quadraticCurveTo(...at(-3, -2.2), ...at(0, -2.2))
    ctx.quadraticCurveTo(...at(3.1, -2.2), ...at(3, -5.8))
    ctx.lineTo(...at(2.8, -6.9))
    ctx.lineTo(...at(5, -7.8))
    ctx.lineTo(...at(3.1, -8.6))
    ctx.quadraticCurveTo(...at(2.1, -10.6), ...at(0.4, -8.9))
    ctx.quadraticCurveTo(...at(-1.8, -7), ...at(-5.8, -7.6))
    ctx.closePath()
  }
  ctx.fill()
}

const drawLegs = (
  ctx: CanvasRenderingContext2D,
  flock: Flock,
  perched: Uint8Array,
  scale: number,
): void => {
  ctx.beginPath()
  for (let i = 0; i < flock.count; i++) {
    if (!perched[i]) continue
    for (const side of [-0.8, 0.8]) {
      ctx.moveTo(flock.x[i]! + side * scale, flock.y[i]! - 2.4 * scale)
      ctx.lineTo(flock.x[i]! + side * scale, flock.y[i]! - 0.4 * scale)
    }
  }
  ctx.stroke()
}

export const createBoidsToy = (random: () => number = Math.random): BoidsToy => ({
  create({ slot, world, reducedMotion }) {
    const fullCount = world.phone ? PHONE_COUNT : DESKTOP_COUNT
    const scale = world.phone ? 0.9 : 1.1
    const spacing = Math.ceil(BIRD_LENGTH * scale)
    let home = slot
    let frame = 0
    let state: FlockState = 'flying'
    let idleSteps = 0
    let seenMovedAt = world.pointer.movedAt
    const perchPhase = random()
    const placeFor = (count: number): Perch[] =>
      placePerches(world, count, spacing, perchPhase, keepOutOf(world, spacing))
    const flockSizeFor = (spots: Perch[]): number => Math.min(fullCount, spots.length || fullCount)
    let perches = placeFor(fullCount)
    const flock = createFlock(fullCount)
    flock.count = flockSizeFor(perches)
    const perched = new Uint8Array(fullCount)
    const perchOf = new Int16Array(fullCount)
    const stepsFor = fixedSteps()
    const routes: (Route | null)[] = []
    const travelled = new Int32Array(fullCount)
    let traits: Traits[] = []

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

    const surfaceAt = ({ x, y }: Perch): number => {
      let top = y
      while (top >= world.cell && world.occupied(x, top - 1)) top -= world.cell
      return top
    }

    const assignPerches = (): void => {
      const birds = [...Array(flock.count).keys()].sort((a, b) => flock.x[a]! - flock.x[b]!)
      const spots = [...perches.keys()].sort((a, b) => perches[a]!.x - perches[b]!.x)
      birds.forEach((bird, rank) => {
        perchOf[bird] = spots[Math.floor((rank * spots.length) / flock.count)]!
      })
    }

    const settle = (): void => {
      assignPerches()
      for (let i = 0; i < flock.count; i++) {
        const perch = perches[perchOf[i]!]!
        flock.x[i] = perch.x
        flock.y[i] = surfaceAt(perch)
        flock.vx[i] = 0
        flock.vy[i] = 0
        perched[i] = 1
      }
      state = 'perched'
    }

    const joinFlock = (bird: number, beside: number): void => {
      flock.x[bird] = flock.x[beside]!
      flock.y[bird] = flock.y[beside]!
      flock.vx[bird] = flock.vx[beside]!
      flock.vy[bird] = flock.vy[beside]!
      perched[bird] = 0
    }

    const takeOff = (): void => {
      idleSteps = 0
      if (state === 'flying') return
      state = 'flying'
      for (let i = 0; i < flock.count; i++) {
        if (!perched[i]) continue
        perched[i] = 0
        flock.vx[i] = (random() - 0.5) * 2
        flock.vy[i] = -1.5 - random() * 1.5
      }
      routes.length = 0
    }

    const fly = (now: number): void => {
      stepFlock(flock, world, goalAt(now))
      idleSteps++
      if (perches.length === 0 || idleSteps < SETTLE_AFTER_STEPS) return
      state = 'landing'
      assignPerches()
      routes.length = 0
      traits = Array.from({ length: flock.count }, () => drawTraits(random))
    }

    const clearAbove = (x: number, y: number, cruise: number): boolean => {
      for (let up = y; up >= cruise; up -= world.cell) if (world.occupied(x, up)) return false
      return true
    }

    const climbFrom = (x: number, y: number, cruise: number): number => {
      for (let reach = 0; reach < world.width; reach += world.cell)
        for (const side of [x - reach, x + reach])
          if (side > 0 && side < world.width && clearAbove(side, y, cruise)) return side
      return x
    }

    const waypoint = (i: number, cruise: number): [number, number] => {
      const perch = perches[perchOf[i]!]!
      const x = flock.x[i]!
      const y = flock.y[i]!
      const surface = surfaceAt(perch)
      if (Math.abs(x - perch.x) <= DROP_REACH && y <= surface) return [perch.x, surface]
      if (Math.abs(y - cruise) <= DROP_REACH) return [perch.x, cruise]
      if (world.occupied(x, y) || clearAbove(x, y, cruise)) {
        flock.vx[i] = 0
        return [x, cruise]
      }
      flock.vy[i] = 0
      return [climbFrom(x, y, cruise), y]
    }

    const clearRoute = ({ points, dropsFrom }: Route, perch: Perch): boolean =>
      points.every(({ x, y }, i) => {
        if (i >= dropsFrom) return true
        const fromPerch = Math.hypot(x - perch.x, y - perch.y)
        if (fromPerch <= ROUTE_TOUCHDOWN) return true
        if (x < 0 || x > world.width || world.occupied(x, y)) return false
        if (fromPerch <= ROUTE_LANDING_ZONE) return true
        return [
          [0, ROUTE_CLEARANCE],
          [-ROUTE_CLEARANCE, 0],
          [ROUTE_CLEARANCE, 0],
        ].every(([dx, dy]) => !world.occupied(x + dx!, y + dy!))
      })

    const routeHome = (i: number, cruise: number): Route | null => {
      const perch = perches[perchOf[i]!]!
      const to = { x: perch.x, y: surfaceAt(perch) }
      const from = { x: flock.x[i]!, y: flock.y[i]! }
      const heading = { x: flock.vx[i]!, y: flock.vy[i]! }
      const { past } = traits[i]!
      for (const scale of ROUTE_SCALES)
        for (const side of [past, !past]) {
          const route = planRoute(from, heading, to, cruise, { ...traits[i]!, past: side }, scale)
          if (clearRoute(route, to)) return route
        }
      return null
    }

    const followRoute = (i: number, route: Route): boolean => {
      const flight = {
        x: flock.x[i]!,
        y: flock.y[i]!,
        vx: flock.vx[i]!,
        vy: flock.vy[i]!,
        along: travelled[i]!,
      }
      const arrived = flyAlong(route, flight, traits[i]!.pace)
      flock.x[i] = flight.x
      flock.y[i] = flight.y
      flock.vx[i] = flight.vx
      flock.vy[i] = flight.vy
      travelled[i] = flight.along
      if (!arrived) return false
      routes[i] = null
      const perch = perches[perchOf[i]!]!
      return flight.x === perch.x && flight.y === surfaceAt(perch)
    }

    const land = (): void => {
      const cruise = Math.min(...perches.map(surfaceAt)) - CRUISE_ABOVE
      let waiting = 0
      for (let i = 0; i < flock.count; i++) {
        if (perched[i]) continue
        const perch = perches[perchOf[i]!]!
        if (!routes[i]) {
          routes[i] = routeHome(i, cruise)
          travelled[i] = 0
        }
        const route = routes[i]
        if (route) {
          if (followRoute(i, route)) perched[i] = 1
          else waiting++
          continue
        }
        const [toX, toY] = waypoint(i, cruise)
        const final = toX === perch.x && toY === surfaceAt(perch)
        if (flyTo(flock, i, toX, toY) && final) perched[i] = 1
        else waiting++
      }
      if (waiting === 0) state = 'perched'
    }

    const labelTarget = (): { x: number; y: number } => {
      if (state !== 'perched') {
        const centre = centreOf(flock)
        return { x: centre.x, y: centre.y - LABEL_LIFT }
      }
      sitOnSurface()
      let highest = Infinity
      for (let i = 0; i < flock.count; i++) highest = Math.min(highest, flock.y[i]!)
      return { x: home.x, y: highest - PERCHED_HEIGHT * scale - LABEL_GAP }
    }

    const glideLabel = (): void => {
      const target = labelTarget()
      const dx = target.x - labelAt.x
      const dy = target.y - labelAt.y
      const distance = Math.hypot(dx, dy)
      const step = Math.min(1, LABEL_GLIDE / (distance || 1))
      labelAt.x += dx * step
      labelAt.y += dy * step
    }

    const sitOnSurface = (): void => {
      for (let i = 0; i < flock.count; i++)
        if (perched[i]) flock.y[i] = surfaceAt(perches[perchOf[i]!]!)
    }

    seed(flock, home, world, random)
    if (perches.length > 0) settle()
    if (state === 'flying' && !reducedMotion)
      for (let i = 0; i < WARM_UP_FRAMES; i++) stepFlock(flock, world, idleGoal())

    const labelAt = labelTarget()

    return {
      labelMoves: true,

      state: () => state,

      birds: () => {
        sitOnSurface()
        return Array.from({ length: flock.count }, (_, i) => ({
          x: flock.x[i]!,
          y: flock.y[i]!,
          perched: perched[i] === 1,
        }))
      },

      step(now, frames) {
        if (world.pointer.movedAt !== seenMovedAt) {
          seenMovedAt = world.pointer.movedAt
          takeOff()
        }
        for (let i = stepsFor(frames); i > 0; i--) {
          frame++
          if (state === 'flying') fly(now)
          else if (state === 'landing') land()
          glideLabel()
        }
      },

      draw(ctx, palette) {
        sitOnSurface()
        ctx.strokeStyle = palette.muted
        ctx.lineWidth = 0.9 * scale
        drawLegs(ctx, flock, perched, scale)
        ctx.fillStyle = palette.fg
        drawFlying(ctx, flock, perched, scale)
        drawSitting(ctx, flock, perched, scale)
      },

      hits(x, y) {
        for (let i = 0; i < flock.count; i++)
          if (Math.abs(flock.x[i]! - x) < HIT_REACH && Math.abs(flock.y[i]! - y) < HIT_REACH)
            return true
        return false
      },

      poke(x, y) {
        if (reducedMotion) return
        takeOff()
        scatter(flock, x, y)
      },

      resize(next) {
        home = next
        perches = placeFor(fullCount)
        const before = flock.count
        flock.count = flockSizeFor(perches)
        for (let i = before; i < flock.count; i++) joinFlock(i, i % before)
        if (perches.length === 0) takeOff()
        else if (state === 'perched' || reducedMotion) settle()
        else if (state === 'landing') {
          assignPerches()
          routes.length = 0
          for (let i = traits.length; i < flock.count; i++) traits.push(drawTraits(random))
        }
        Object.assign(labelAt, labelTarget())
      },

      label() {
        return { ...labelAt, side: 'above' }
      },
    }
  },
})

export const toy = createBoidsToy()
