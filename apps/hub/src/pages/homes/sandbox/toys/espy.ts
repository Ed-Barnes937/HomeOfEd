import { seededRandom } from '../seededRandom.ts'
import type { Slot, Toy } from '../toy.ts'

const OUTLINE_POINTS = 18
const MAX_SPLATS = 6
const BLINK_FRAMES = 8
const REACH = 1.25
const TAU = Math.PI * 2

export const toy: Toy = {
  create({ app, slot, world, reducedMotion }) {
    const random = seededRandom(app.id)
    const outline = Array.from({ length: OUTLINE_POINTS }, (_, i) => ({
      angle: (i / OUTLINE_POINTS) * TAU,
      reach: random(0.84, 1.14),
    }))
    const splats: { x: number; y: number; r: number }[] = []
    let room: Slot = slot
    let radius = slot.size * 0.45
    let breath = 1
    let squish = 0
    let blink = 0
    let nextBlink = 120

    return {
      step(now, frames) {
        breath = 1 + Math.sin(now * 0.0018) * 0.03
        squish *= 0.9 ** frames
        if (blink > 0) blink -= frames
        nextBlink -= frames
        if (nextBlink < 0) {
          blink = BLINK_FRAMES
          nextBlink = random(140, 340)
        }
      },

      draw(ctx, palette) {
        const { x, y } = room
        const R = radius
        ctx.save()
        ctx.translate(x, y)
        ctx.scale(breath * (1 + squish * 0.25), breath * (1 - squish * 0.22))
        ctx.fillStyle = palette.fg
        ctx.beginPath()
        for (const [i, point] of outline.entries()) {
          const px = Math.cos(point.angle) * point.reach * R
          const py = Math.sin(point.angle) * point.reach * R
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.closePath()
        ctx.fill()
        for (const splat of splats) {
          ctx.beginPath()
          ctx.arc(splat.x * R, splat.y * R, splat.r, 0, TAU)
          ctx.fill()
        }
        const { pointer } = world
        for (const eyeX of [-R * 0.32, R * 0.36]) {
          const eyeY = -R * 0.22
          const dx = pointer.x - (x + eyeX)
          const dy = pointer.y - (y + eyeY)
          const distance = Math.hypot(dx, dy) || 1
          const look = pointer.inside ? Math.min(R * 0.09, distance * 0.02) : 0
          ctx.save()
          ctx.translate(eyeX, eyeY)
          ctx.scale(1, blink > 0 ? 0.12 : 1)
          ctx.fillStyle = palette.dark ? '#2b2d27' : '#f3ede2'
          ctx.beginPath()
          ctx.arc(0, 0, R * 0.2, 0, TAU)
          ctx.fill()
          ctx.fillStyle = palette.fg
          ctx.beginPath()
          ctx.arc((dx / distance) * look, (dy / distance) * look, R * 0.085, 0, TAU)
          ctx.fill()
          ctx.restore()
        }
        ctx.restore()
      },

      hits(x, y) {
        return Math.hypot(x - room.x, y - room.y) < radius * REACH
      },

      poke() {
        if (!reducedMotion) {
          squish = 1
          blink = BLINK_FRAMES
        }
        if (splats.length < MAX_SPLATS) {
          const angle = random(0, TAU)
          splats.push({ x: Math.cos(angle) * 1.5, y: Math.sin(angle) * 1.2, r: random(2, 5) })
        }
      },

      resize(next) {
        room = next
        radius = next.size * 0.45
      },

      label() {
        return { x: room.x, y: room.y + radius * REACH, side: 'below' }
      },
    }
  },
}
