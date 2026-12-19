import { seededRandom } from '../seededRandom.ts'
import type { Slot, Toy } from '../toy.ts'

const LETTERS = ['h', 'i', '!']
const COLOURS = ['#d98a5b', '#7fa99b', '#c96a58']
const LETTER_INK = '#2c322e'
const CORNER = 7
const GRAB_REACH = 0.62
const SPACING = 1.12
const EDGE = 20
const TOP = 60

interface Magnet {
  letter: string
  colour: string
  x: number
  y: number
  rot: number
  tilt: number
  wobble: number
}

const clamp = (value: number, min: number, max: number): number =>
  Math.min(max, Math.max(min, value))

export const toy: Toy = {
  create({ app, slot, world, reducedMotion }) {
    const random = seededRandom(app.id)
    const size = world.phone ? 34 : 44
    let room: Slot = slot
    const magnets: Magnet[] = LETTERS.map((letter, i) => {
      const tilt = random(-0.15, 0.15)
      return {
        letter,
        colour: COLOURS[i]!,
        x: slot.x + (i - 1) * size * SPACING,
        y: slot.y + (i === 1 ? -6 : 4),
        rot: reducedMotion ? tilt : random(-0.2, 0.2),
        tilt,
        wobble: 0,
      }
    })
    let held: { magnet: Magnet; dx: number; dy: number; lastX: number; moved: boolean } | null =
      null

    const magnetAt = (x: number, y: number): Magnet | undefined =>
      magnets.findLast(
        (m) => Math.abs(x - m.x) < size * GRAB_REACH && Math.abs(y - m.y) < size * GRAB_REACH,
      )
    const tiltTo = (magnet: Magnet, tilt: number) => {
      magnet.tilt = tilt
      if (reducedMotion) magnet.rot = tilt
    }

    return {
      step(_now, frames) {
        const ease = 1 - 0.88 ** frames
        for (const m of magnets) {
          m.rot += (m.tilt - m.rot) * ease
          m.wobble *= 0.93 ** frames
        }
      },

      draw(ctx) {
        ctx.save()
        ctx.font = `700 ${size * 0.6}px "Space Grotesk", system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        for (const m of magnets) {
          ctx.save()
          ctx.translate(m.x, m.y)
          ctx.rotate(m.rot + Math.sin(m.wobble * 20) * m.wobble * 0.3)
          ctx.fillStyle = 'rgba(0,0,0,.18)'
          ctx.beginPath()
          ctx.roundRect(-size / 2 + 2, -size / 2 + 4, size, size, CORNER)
          ctx.fill()
          ctx.fillStyle = m.colour
          ctx.beginPath()
          ctx.roundRect(-size / 2, -size / 2, size, size, CORNER)
          ctx.fill()
          ctx.fillStyle = LETTER_INK
          ctx.fillText(m.letter, 0, 1)
          ctx.restore()
        }
        ctx.restore()
      },

      hits(x, y) {
        return magnetAt(x, y) !== undefined
      },

      poke(x, y) {
        const magnet = magnetAt(x, y)
        if (!magnet) return
        if (!reducedMotion) magnet.wobble = 1
        tiltTo(magnet, random(-0.3, 0.3))
      },

      pointerDown(x, y) {
        const magnet = magnetAt(x, y)
        if (!magnet) return
        magnets.push(...magnets.splice(magnets.indexOf(magnet), 1))
        held = { magnet, dx: x - magnet.x, dy: y - magnet.y, lastX: x, moved: false }
      },

      pointerMove(x, y) {
        if (!held) return
        const { magnet } = held
        magnet.x = clamp(x - held.dx, EDGE, world.width - EDGE)
        magnet.y = clamp(y - held.dy, TOP, world.floorY - EDGE)
        tiltTo(magnet, clamp((x - held.lastX) * 0.03, -0.4, 0.4))
        held.lastX = x
        held.moved = true
      },

      pointerUp() {
        if (held?.moved) tiltTo(held.magnet, random(-0.18, 0.18))
        held = null
      },

      resize(next) {
        for (const m of magnets) {
          m.x = clamp(m.x + next.x - room.x, EDGE, world.width - EDGE)
          m.y = clamp(m.y + next.y - room.y, TOP, world.floorY - EDGE)
        }
        room = next
      },

      label() {
        const x = magnets.reduce((sum, m) => sum + m.x, 0) / magnets.length
        const y = Math.max(...magnets.map((m) => m.y)) + size * 0.75
        return { x, y, side: 'below' }
      },
    }
  },
}
