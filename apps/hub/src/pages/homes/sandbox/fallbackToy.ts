import type { Slot, Toy } from './toy.ts'

const BLOCK_COLOURS = ['#f28c28', '#1fa99c', '#ffc83a', '#b78bff', '#ff6b5c', '#7fa99b']
const LETTER_INK = '#2c322e'
const GRAVITY = 0.55
const WOBBLE_FADE = 0.93
const BOUNCE_KEEP = 0.4
const SETTLE_SPEED = 2.5
const SHADOW_REACH = 0.74
const EDGE_ROOM = 6

const hashOf = (id: string): number =>
  [...id].reduce((hash, ch) => (hash * 31 + ch.charCodeAt(0)) >>> 0, 7)

const heightAfter = (lift: number, rise: number, frames: number): number =>
  lift + rise * frames - (GRAVITY * frames * (frames - 1)) / 2

const framesToLand = (lift: number, rise: number): number => {
  const climb = rise + GRAVITY / 2
  return (climb + Math.sqrt(climb * climb + 2 * GRAVITY * lift)) / GRAVITY
}

const fly = (lift: number, rise: number, frames: number): { lift: number; rise: number } => {
  let left = frames
  while (left > 0 && (lift > 0 || rise > 0)) {
    const landing = framesToLand(lift, rise)
    if (landing > left) return { lift: heightAfter(lift, rise, left), rise: rise - GRAVITY * left }
    const impact = rise - GRAVITY * landing
    lift = 0
    rise = impact < -SETTLE_SPEED ? -impact * BOUNCE_KEEP : 0
    left -= landing
  }
  return { lift, rise }
}

export const fallbackToy: Toy = {
  create({ app, slot, world, reducedMotion }) {
    const size = Math.min(slot.size, world.phone ? 34 : 44)
    const seed = hashOf(app.id)
    const colour = BLOCK_COLOURS[seed % BLOCK_COLOURS.length]!
    const letter = app.name.trim().charAt(0) || '?'
    let tilt = ((seed % 7) - 3) * 0.05
    let bob = 0
    let lift = 0
    let rise = 0
    let wobble = 0
    const place = (target: Slot) => {
      const y = Math.min(target.y, world.height - size * SHADOW_REACH - EDGE_ROOM)
      const below = y + size * 0.5 + 14
      const blockedBelow = below + 28 > world.floorY || world.isSolid(target.x, below + 14)
      const anchor = blockedBelow
        ? { x: target.x + size * 0.5 + 10, y, side: 'right' as const }
        : { x: target.x, y: below, side: 'below' as const }
      return { x: target.x, y, anchor }
    }
    let at = place(slot)

    return {
      step(now, frames) {
        bob = Math.sin(now * 0.0021 + seed) * 2.5
        const flight = fly(lift, rise, frames)
        lift = flight.lift
        rise = flight.rise
        wobble *= WOBBLE_FADE ** frames
      },

      draw(ctx, palette) {
        const top = at.y - lift - bob
        ctx.save()
        ctx.fillStyle = palette.dark ? 'rgba(0,0,0,.35)' : 'rgba(44,50,46,.16)'
        ctx.beginPath()
        ctx.ellipse(
          at.x,
          at.y + size * 0.62,
          size * 0.5 * (1 - lift / 160),
          size * 0.12,
          0,
          0,
          Math.PI * 2,
        )
        ctx.fill()
        ctx.translate(at.x, top)
        ctx.rotate(tilt + Math.sin(wobble * 18) * wobble * 0.35)
        ctx.fillStyle = colour
        ctx.beginPath()
        ctx.roundRect(-size / 2, -size / 2, size, size, size * 0.22)
        ctx.fill()
        ctx.fillStyle = 'rgba(255,255,255,.28)'
        ctx.beginPath()
        ctx.roundRect(-size / 2 + 4, -size / 2 + 4, size - 8, size * 0.18, size * 0.09)
        ctx.fill()
        ctx.fillStyle = LETTER_INK
        ctx.font = `700 ${size * 0.58}px "Space Grotesk", system-ui, sans-serif`
        ctx.textAlign = 'center'
        ctx.textBaseline = 'middle'
        ctx.fillText(letter, 0, size * 0.06)
        ctx.restore()
      },

      hits(x, y) {
        return Math.abs(x - at.x) < size * 0.7 && Math.abs(y - (at.y - lift)) < size * 0.7
      },

      poke() {
        if (reducedMotion) {
          tilt = -tilt
          return
        }
        rise = 9
        lift = Math.max(lift, 0.1)
        wobble = 1
      },

      resize(next) {
        at = place(next)
      },

      label() {
        return at.anchor
      },
    }
  },
}
