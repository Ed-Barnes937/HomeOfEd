import type { Toy } from './toy.ts'

const WOBBLE_FADE = 0.92

export const soonToy: Toy = {
  create({ slot: initial, world, reducedMotion }) {
    let slot = initial
    const radius = world.phone ? 18 : 24
    let breath = 0
    let wobble = 0

    return {
      behindWordmark: true,

      step(now, frames) {
        breath = Math.sin(now * 0.0012) * 0.12
        wobble *= WOBBLE_FADE ** frames
      },

      draw(ctx, palette) {
        const r = radius * (1 + (reducedMotion ? 0 : breath) + wobble * 0.3)
        ctx.save()
        ctx.strokeStyle = palette.faint
        ctx.lineWidth = 1.5
        ctx.setLineDash([3, 5])
        ctx.beginPath()
        ctx.arc(slot.x, slot.y, r, 0, Math.PI * 2)
        ctx.stroke()
        ctx.fillStyle = palette.faint
        ctx.font = '600 13px "Space Grotesk", system-ui, sans-serif'
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText('?', slot.x, slot.y + 1)
        ctx.restore()
      },

      hits(x, y) {
        return Math.hypot(x - slot.x, y - slot.y) < radius + 10
      },

      poke() {
        wobble = 1
      },

      resize(next) {
        slot = next
      },

      label() {
        return { x: slot.x, y: slot.y + radius + 10, side: 'below' }
      },
    }
  },
}
