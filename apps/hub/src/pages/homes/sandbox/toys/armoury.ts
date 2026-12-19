import type { Palette, Slot, Toy, World } from '../toy.ts'

interface Spark {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  colour: string
}

interface Sword {
  x: number
  y: number
  s: number
}

const FULL_SIZE = 90
const BLADE = 70
const GEM_RISE = 28
const SEARCH_SPAN = 0.1
const HIT_HALF_WIDTH = 22
const HIT_ABOVE_GEM = 18
const GEMS = ['#ffc95c', '#8fe3ff', '#6dff9c', '#c49bff', '#ff7a45']
const POKE_BURST = 36
const IDLE_BURST = 2
const IDLE_GAP = 50
const FROZEN_TICKS = 10
const SPARK_SIZE = 3
const SETTLED_GLOW = 0.3
const PHONE_LABEL_RISE = 32
const FRAME_MS = 1000 / 60
const MOST_FRAMES_PER_STEP = 3

const between = (low: number, high: number): number => low + Math.random() * (high - low)

const burstFrom = (gem: { x: number; y: number }, count: number): Spark[] =>
  Array.from({ length: count }, () => {
    const angle = between(0, Math.PI * 2)
    const speed = between(0.6, count > 5 ? 4.5 : 1.4)
    return {
      x: gem.x,
      y: gem.y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 0.8,
      life: between(40, 80),
      colour: GEMS[Math.floor(Math.random() * GEMS.length)]!,
    }
  })

const GRAVITY = 0.04
const DRAG = 0.98

const fly = (spark: Spark, frames = 1): void => {
  const drag = DRAG ** frames
  spark.x += (spark.vx * (1 - drag)) / (1 - DRAG)
  spark.y += spark.vy * frames + (GRAVITY * frames * (frames - 1)) / 2
  spark.vy += GRAVITY * frames
  spark.vx *= drag
  spark.life -= frames
}

const standOnLetter = (slot: Slot, world: World): Sword => {
  const { cell } = world
  const half = world.wordmark.fontSize * SEARCH_SPAN
  let top = Infinity
  let columns: number[] = []
  for (
    let gx = Math.floor((slot.x - half) / cell);
    gx <= Math.floor((slot.x + half) / cell);
    gx++
  ) {
    for (let gy = 0; (gy + 0.5) * cell < world.floorY; gy++) {
      if (!world.isSolid((gx + 0.5) * cell, (gy + 0.5) * cell)) continue
      if (gy < top) {
        top = gy
        columns = [gx]
      } else if (gy === top) columns.push(gx)
      break
    }
  }
  const s = slot.size / FULL_SIZE
  if (!columns.length) return { x: slot.x, y: slot.y + slot.size / 2, s }
  const gx = columns.reduce((sum, column) => sum + column, 0) / columns.length
  return { x: (gx + 0.5) * cell, y: top * cell, s }
}

const gemOf = ({ x, y, s }: Sword): { x: number; y: number } => ({
  x,
  y: y + 10 * s - BLADE * s - GEM_RISE * s,
})

const drawSword = (
  ctx: CanvasRenderingContext2D,
  palette: Palette,
  sword: Sword,
  gem: string,
  glow: number,
) => {
  const { s } = sword
  const x = sword.x
  const y = sword.y + 10 * s
  const blade = BLADE * s
  ctx.fillStyle = palette.dark ? '#a7afb8' : '#8b949e'
  ctx.beginPath()
  ctx.moveTo(x, y + 6 * s)
  ctx.lineTo(x - 5 * s, y - 6 * s)
  ctx.lineTo(x - 5 * s, y - blade)
  ctx.lineTo(x + 5 * s, y - blade)
  ctx.lineTo(x + 5 * s, y - 6 * s)
  ctx.closePath()
  ctx.fill()
  ctx.fillStyle = palette.dark ? '#dde2e7' : '#b4bbc3'
  ctx.fillRect(x - 1.2 * s, y - blade, 2.4 * s, blade - 8 * s)
  ctx.fillStyle = palette.dark ? '#d4ac5a' : '#b08a3e'
  ctx.beginPath()
  ctx.roundRect(x - 17 * s, y - blade - 6 * s, 34 * s, 7 * s, 3 * s)
  ctx.fill()
  ctx.fillStyle = palette.dark ? '#b07a4f' : '#5a3a22'
  ctx.fillRect(x - 3.5 * s, y - blade - 24 * s, 7 * s, 18 * s)
  const gemY = y - blade - GEM_RISE * s
  ctx.fillStyle = gem
  ctx.globalAlpha = glow
  ctx.beginPath()
  ctx.arc(x, gemY, 13 * s, 0, Math.PI * 2)
  ctx.fill()
  ctx.globalAlpha = 1
  ctx.beginPath()
  ctx.arc(x, gemY, 5.5 * s, 0, Math.PI * 2)
  ctx.fill()
}

export const toy: Toy = {
  create({ slot, world, reducedMotion }) {
    let sword = standOnLetter(slot, world)
    let gemIndex = 0
    let frame = 0
    let sinceIdleBurst = IDLE_GAP
    let lastNow: number | null = null
    let sparks: Spark[] = []

    const framesSince = (now: number): number => {
      const frames = lastNow === null ? 0 : (now - lastNow) / FRAME_MS
      lastNow = now
      return Math.min(Math.max(frames, 0), MOST_FRAMES_PER_STEP)
    }

    const freezeBurst = () => {
      sparks = burstFrom(gemOf(sword), POKE_BURST)
      for (let tick = 0; tick < FROZEN_TICKS; tick++) sparks.forEach((spark) => fly(spark))
    }

    return {
      behindWordmark: true,

      step(now) {
        const frames = framesSince(now)
        frame += frames
        sinceIdleBurst += frames
        if (sinceIdleBurst >= IDLE_GAP) {
          sparks.push(...burstFrom(gemOf(sword), IDLE_BURST))
          sinceIdleBurst -= IDLE_GAP
        }
        sparks.forEach((spark) => fly(spark, frames))
        sparks = sparks.filter((spark) => spark.life > 0)
      },

      draw(ctx, palette) {
        const glow = reducedMotion ? SETTLED_GLOW : 0.25 + Math.sin(frame * 0.06) * 0.12
        drawSword(ctx, palette, sword, GEMS[gemIndex % GEMS.length]!, glow)
        for (const spark of sparks) {
          ctx.globalAlpha = Math.min(1, spark.life / 30)
          ctx.fillStyle = spark.colour
          ctx.fillRect(spark.x - SPARK_SIZE / 2, spark.y - SPARK_SIZE / 2, SPARK_SIZE, SPARK_SIZE)
        }
        ctx.globalAlpha = 1
      },

      hits(x, y) {
        const gem = gemOf(sword)
        return Math.abs(x - gem.x) < HIT_HALF_WIDTH && y > gem.y - HIT_ABOVE_GEM && y < sword.y + 8
      },

      poke() {
        gemIndex++
        if (reducedMotion) freezeBurst()
        else sparks.push(...burstFrom(gemOf(sword), POKE_BURST))
      },

      resize(next) {
        sword = standOnLetter(next, world)
      },

      label() {
        const gem = gemOf(sword)
        if (world.phone) return { x: gem.x + 14, y: gem.y - PHONE_LABEL_RISE, side: 'right' }
        return { x: gem.x, y: gem.y - 22, side: 'above' }
      },
    }
  },
}
