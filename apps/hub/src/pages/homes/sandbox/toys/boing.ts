import { fixedSteps } from '../fixedSteps.ts'
import type { Toy } from '../toy.ts'
import { addMarble, createMarbles, dropOldest, type Marbles, stepMarbles } from './boing/marbles.ts'

const MARBLE_COLOURS = ['#f28c28', '#1fa99c', '#ffc83a'] as const
const BARREL = '#f28c28'
const BARREL_BAND = '#1fa99c'
const FUSE = '#ffc83a'
const SHINE = 'rgba(255,255,255,.55)'
const MAX_MARBLES = 14
const AUTO_FIRE_BELOW = 8
const FIRST_SHOT_FRAMES = 140
const SHOT_GAP_FRAMES = 260
const SHOT_GAP_SPREAD = 200
const AIM = -0.92
const MUZZLE = 34
const PIVOT_LIFT = 10
const POKE_BOOST = 2
const KICK_FADE = 0.85
const HIT_REACH = 34
const FLOOR_GAP = 10
const SETTLE_FRAMES = 600
const RESTING_MARBLES = 4
const ROW_START = 60
const ROW_GAP = 70

const drawMarbles = (ctx: CanvasRenderingContext2D, marbles: Marbles): void => {
  for (let i = 0; i < marbles.count; i++) {
    const x = marbles.x[i]!
    const y = marbles.y[i]!
    const r = marbles.r[i]!
    ctx.fillStyle = MARBLE_COLOURS[marbles.colour[i]!]!
    ctx.beginPath()
    ctx.arc(x, y, r, 0, Math.PI * 2)
    ctx.fill()
    ctx.fillStyle = SHINE
    ctx.beginPath()
    ctx.arc(x - r * 0.35, y - r * 0.38, r * 0.3, 0, Math.PI * 2)
    ctx.fill()
  }
}

export const createBoingToy = (random: () => number = Math.random): Toy => ({
  create({ slot, world, reducedMotion }) {
    const marbles = createMarbles(MAX_MARBLES)
    const cannon = { x: slot.x, y: slot.y }
    const radius = world.phone ? 7.5 : 9.5
    const shotSpeed = world.phone ? 10 : 13.5
    let untilShot = FIRST_SHOT_FRAMES
    let kick = 0
    let shots = 0
    const stepsFor = fixedSteps()

    const add = (x: number, y: number, vx: number, vy: number): void =>
      addMarble(marbles, {
        x,
        y,
        vx,
        vy,
        r: radius,
        colour: shots++ % MARBLE_COLOURS.length,
      })

    const settle = (): void => {
      for (let frame = 0; frame < SETTLE_FRAMES; frame++) stepMarbles(marbles, world)
    }

    const marbleNear = (x: number): boolean => {
      for (let i = 0; i < marbles.count; i++)
        if (Math.abs(marbles.x[i]! - x) < radius * 2) return true
      return false
    }

    const freeRowSpot = (): number | null => {
      for (let x = cannon.x + ROW_START; x <= world.width - radius; x += ROW_GAP)
        if (!marbleNear(x) && !world.occupied(x, world.floorY - radius)) return x
      return null
    }

    const restInRow = (): void => {
      let spot = freeRowSpot()
      while (spot === null && marbles.count > 0) {
        dropOldest(marbles)
        spot = freeRowSpot()
      }
      add(spot ?? world.width - radius, world.floorY - radius, 0, 0)
    }

    const fire = (boost: number): void => {
      if (reducedMotion) return restInRow()
      const angle = AIM - 0.12 + random() * 0.2
      const speed = shotSpeed + boost + (random() * 2 - 1)
      add(
        cannon.x + Math.cos(angle) * MUZZLE,
        cannon.y - PIVOT_LIFT + Math.sin(angle) * MUZZLE,
        Math.cos(angle) * speed,
        Math.sin(angle) * speed,
      )
      kick = 1
    }

    const tick = (): void => {
      stepMarbles(marbles, world)
      if (--untilShot < 0) {
        if (marbles.count < AUTO_FIRE_BELOW) fire(0)
        untilShot = SHOT_GAP_FRAMES + random() * SHOT_GAP_SPREAD
      }
      kick *= KICK_FADE
    }

    if (reducedMotion) {
      for (let i = 0; i < RESTING_MARBLES; i++)
        add(cannon.x + ROW_START + i * ROW_GAP, world.floorY - 30, 0, 0)
      settle()
    }

    return {
      step(_now, frames) {
        for (let i = stepsFor(frames); i > 0; i--) tick()
      },

      draw(ctx, palette) {
        drawMarbles(ctx, marbles)
        const recoil = kick * 6
        ctx.save()
        ctx.translate(cannon.x, cannon.y - PIVOT_LIFT)
        ctx.rotate(AIM)
        ctx.fillStyle = BARREL
        ctx.beginPath()
        ctx.roundRect(-8 - recoil, -9, 42, 18, 6)
        ctx.fill()
        ctx.fillStyle = BARREL_BAND
        ctx.fillRect(22 - recoil, -9, 6, 18)
        ctx.restore()
        ctx.fillStyle = palette.fg
        ctx.beginPath()
        ctx.arc(cannon.x, cannon.y, 12, Math.PI, 0)
        ctx.lineTo(cannon.x + 14, cannon.y + 4)
        ctx.lineTo(cannon.x - 14, cannon.y + 4)
        ctx.fill()
        ctx.fillStyle = FUSE
        ctx.beginPath()
        ctx.arc(cannon.x, cannon.y - 2, 3.5, 0, Math.PI * 2)
        ctx.fill()
      },

      hits(x, y) {
        return Math.hypot(x - cannon.x, y - (cannon.y - PIVOT_LIFT)) < HIT_REACH
      },

      poke() {
        fire(POKE_BOOST)
      },

      pokeEmpty(x, y) {
        if (y >= world.floorY - FLOOR_GAP) return
        add(x, y, random() * 2 - 1, 0)
        if (reducedMotion) settle()
      },

      resize(moved) {
        cannon.x = moved.x
        cannon.y = moved.y
        if (reducedMotion) settle()
      },

      label() {
        return world.phone
          ? { x: cannon.x + 26, y: cannon.y - 4, side: 'right' }
          : { x: cannon.x + 16, y: cannon.y - 62, side: 'above' }
      },
    }
  },
})

export const toy = createBoingToy()
