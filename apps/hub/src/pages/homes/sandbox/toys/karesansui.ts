import { seededRandom } from '../seededRandom.ts'
import type { Slot, Toy } from '../toy.ts'

const STEPS = 260
const ROLL_SPEED = 0.004
const HOLD_FRAMES = 160
const FADE_SPEED = 0.015
const FREQUENCIES = [3, 4, 5, 6, 7]
const RINGS = [1, 0.93, 0.86]
const REACH = 6
const LABEL_GAP = 10
const TAU = Math.PI * 2

type Phase = 'roll' | 'hold' | 'fade'

export const toy: Toy = {
  create({ app, slot, world, reducedMotion }) {
    const random = seededRandom(app.id)
    let room: Slot = slot
    let radius = slot.size / 2
    let frequency = 5
    let progress = reducedMotion ? 1 : 0
    let phase: Phase = reducedMotion ? 'hold' : 'roll'
    let hold = 0
    let alpha = 1

    const nextFrequency = (): number => {
      const others = FREQUENCIES.filter((f) => f !== frequency)
      return others[Math.floor(random(0, others.length))]!
    }

    const rakeAgain = (): void => {
      frequency = nextFrequency()
      alpha = 1
      hold = 0
      progress = reducedMotion ? 1 : 0
      phase = reducedMotion ? 'hold' : 'roll'
    }

    const pointOnRake = (t: number): [number, number] => {
      const circle = radius * 0.5
      const petal = radius * 0.33
      return [
        room.x + circle * Math.cos(t) + petal * Math.cos(frequency * t),
        room.y + circle * Math.sin(t) - petal * Math.sin(frequency * t),
      ]
    }

    return {
      step(_now, frames) {
        if (phase === 'roll') {
          progress = Math.min(1, progress + ROLL_SPEED * frames)
          if (progress === 1) {
            phase = 'hold'
            hold = 0
          }
        } else if (phase === 'hold') {
          hold += frames
          if (hold > HOLD_FRAMES) phase = 'fade'
        } else {
          alpha -= FADE_SPEED * frames
          if (alpha <= 0) rakeAgain()
        }
      },

      draw(ctx, palette) {
        const { x, y } = room
        ctx.save()
        ctx.fillStyle = palette.dark ? 'rgba(236,229,218,.05)' : 'rgba(255,250,240,.45)'
        ctx.beginPath()
        ctx.arc(x, y, radius, 0, TAU)
        ctx.fill()
        ctx.strokeStyle = palette.line
        ctx.lineWidth = 1
        for (const ring of RINGS) {
          ctx.beginPath()
          ctx.arc(x, y, radius * ring, 0, TAU)
          ctx.stroke()
        }
        const upto = Math.floor(STEPS * progress)
        ctx.globalAlpha = alpha
        ctx.strokeStyle = palette.accent
        ctx.lineWidth = world.phone ? 1.6 : 2
        ctx.lineJoin = 'round'
        ctx.beginPath()
        for (let i = 0; i <= upto; i++) {
          const [px, py] = pointOnRake((i / STEPS) * TAU)
          if (i === 0) ctx.moveTo(px, py)
          else ctx.lineTo(px, py)
        }
        ctx.stroke()
        ctx.globalAlpha = 1
        if (phase === 'roll' && upto > 0) {
          const [px, py] = pointOnRake((upto / STEPS) * TAU)
          ctx.fillStyle = '#f0c85a'
          ctx.beginPath()
          ctx.arc(px, py, world.phone ? 3.5 : 4.5, 0, TAU)
          ctx.fill()
        }
        ctx.restore()
      },

      hits(x, y) {
        return Math.hypot(x - room.x, y - room.y) < radius + REACH
      },

      poke() {
        rakeAgain()
      },

      resize(next) {
        room = next
        radius = next.size / 2
      },

      label() {
        return { x: room.x, y: room.y + radius + LABEL_GAP, side: 'below' }
      },
    }
  },
}
