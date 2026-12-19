import type { Slot, Toy } from '../toy.ts'

interface Planet {
  x: number
  y: number
  r: number
  fill: string
  ring: string
}

interface Ship {
  from: number
  to: number
  t: number
  off: number
}

const PLANETS = [
  { dx: -52, dy: 10, r: 16, fill: '#1e3c96', ring: '#3a96ec' },
  { dx: 58, dy: -20, r: 12, fill: '#8a2a16', ring: '#ff7a45' },
  { dx: 18, dy: 40, r: 7, fill: '#4c5266', ring: '#8a90a6' },
]
const FULL_SIZE = 130
const HIT_REACH = 14
const POKE_FLEET = 14
const TIDE_FLEET = 5
const FIRST_TIDE = 40
const TIDE_GAP = 150
const SPEED = 0.008
const SPACING = 0.06
const SHIP_RADIUS = 2.2
const LOWEST_EDGE = 51
const LABEL_GAP = 22
const FRAME_MS = 1000 / 60
const MOST_FRAMES_PER_STEP = 3
const ROUTES = [
  { from: 0, to: 1 },
  { from: 0, to: 2 },
  { from: 1, to: 0 },
]

const planetsAround = (slot: Slot): Planet[] => {
  const scale = slot.size / FULL_SIZE
  return PLANETS.map(({ dx, dy, r, fill, ring }) => ({
    x: slot.x + dx * scale,
    y: slot.y + dy * scale,
    r: r * scale,
    fill,
    ring,
  }))
}

const spread = (): number => Math.random() * 28 - 14

const pickRoute = (): { from: number; to: number } => {
  if (Math.random() >= 0.7) return ROUTES[2]!
  return Math.random() < 0.6 ? ROUTES[0]! : ROUTES[1]!
}

export const toy: Toy = {
  create({ slot, reducedMotion }) {
    let planets = planetsAround(slot)
    let ships: Ship[] = []
    let tide = FIRST_TIDE
    let frozenRoute = 0
    let anchorAt = slot
    let lastNow: number | null = null

    const framesSince = (now: number): number => {
      const frames = lastNow === null ? 0 : (now - lastNow) / FRAME_MS
      lastNow = now
      return Math.min(Math.max(frames, 0), MOST_FRAMES_PER_STEP)
    }

    const freezeFleet = () => {
      const { from, to } = ROUTES[frozenRoute++ % ROUTES.length]!
      ships = Array.from({ length: POKE_FLEET }, (_, i) => ({
        from,
        to,
        t: 0.15 + i * 0.05,
        off: spread(),
      }))
    }

    const launch = (count: number) => {
      const { from, to } = pickRoute()
      for (let i = 0; i < count; i++) ships.push({ from, to, t: -i * SPACING, off: spread() })
    }

    return {
      behindWordmark: true,

      step(now) {
        const frames = framesSince(now)
        tide -= frames
        if (tide < 0) {
          launch(TIDE_FLEET)
          tide = TIDE_GAP
        }
        for (const ship of ships) ship.t += SPEED * frames
        ships = ships.filter((ship) => ship.t <= 1)
      },

      draw(ctx, palette) {
        const [home, red, moon] = planets as [Planet, Planet, Planet]
        ctx.setLineDash([2, 5])
        ctx.strokeStyle = palette.line
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(home.x, home.y)
        ctx.lineTo(red.x, red.y)
        ctx.moveTo(home.x, home.y)
        ctx.lineTo(moon.x, moon.y)
        ctx.stroke()
        ctx.setLineDash([])
        for (const planet of planets) {
          ctx.fillStyle = planet.fill
          ctx.beginPath()
          ctx.arc(planet.x, planet.y, planet.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.strokeStyle = planet.ring
          ctx.lineWidth = 2
          ctx.beginPath()
          ctx.arc(planet.x, planet.y, planet.r + 4, 0, Math.PI * 2)
          ctx.stroke()
        }
        for (const ship of ships) {
          if (ship.t < 0) continue
          const a = planets[ship.from]!
          const b = planets[ship.to]!
          const mx = (a.x + b.x) / 2 - (b.y - a.y) * 0.25 + ship.off
          const my = (a.y + b.y) / 2 + (b.x - a.x) * 0.25 + ship.off
          const t = ship.t
          const u = 1 - t
          ctx.fillStyle = a.ring
          ctx.beginPath()
          ctx.arc(
            u * u * a.x + 2 * u * t * mx + t * t * b.x,
            u * u * a.y + 2 * u * t * my + t * t * b.y,
            SHIP_RADIUS,
            0,
            Math.PI * 2,
          )
          ctx.fill()
        }
      },

      hits(x, y) {
        return planets.some(
          (planet) => Math.hypot(x - planet.x, y - planet.y) < planet.r + HIT_REACH,
        )
      },

      poke() {
        if (reducedMotion) freezeFleet()
        else launch(POKE_FLEET)
      },

      resize(next) {
        planets = planetsAround(next)
        anchorAt = next
      },

      label() {
        const scale = anchorAt.size / FULL_SIZE
        return { x: anchorAt.x, y: anchorAt.y + LOWEST_EDGE * scale + LABEL_GAP, side: 'below' }
      },
    }
  },
}
