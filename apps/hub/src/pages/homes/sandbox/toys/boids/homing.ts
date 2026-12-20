export interface Point {
  x: number
  y: number
}

export interface Traits {
  lift: number
  swoop: number
  bow: number
  wander: number
  wavelength: number
  phase: number
  reach: number
  past: boolean
  curl: number
  pace: number
}

export interface Route {
  points: Point[]
  along: number[]
  dropsFrom: number
}

const SHORTEST_HANDLE = 12
const LONGEST_HANDLE = 64
const HANDLE = 0.4
const DROP_TURN = 16
const ROUND = 0.55
const FULL_BEND_AT = 300
const TOP_SPEED = 2.4
const SPEED_UP = 0.06
const EASE = 0.08
const SLOWEST = 0.35
const LOOK_AHEAD = 10
const MAX_TURN = Math.PI / 15
const ARRIVED = 2

export const drawTraits = (random: () => number): Traits => ({
  lift: -10 + random() * 18,
  swoop: 20 + random() * 28,
  bow: -12 + random() * 20,
  wander: 2 + random() * 3,
  wavelength: 120 + random() * 100,
  phase: random() * Math.PI * 2,
  reach: 14 + random() * 26,
  past: random() < 0.5,
  curl: 10 + random() * 14,
  pace: 0.75 + random() * 0.25,
})

const handleFor = (from: Point, to: Point): number =>
  Math.min(
    LONGEST_HANDLE,
    Math.max(SHORTEST_HANDLE, HANDLE * Math.hypot(to.x - from.x, to.y - from.y)),
  )

const cubic = (a: Point, b: Point, c: Point, d: Point, into: Point[]): void => {
  const rough =
    Math.hypot(b.x - a.x, b.y - a.y) +
    Math.hypot(c.x - b.x, c.y - b.y) +
    Math.hypot(d.x - c.x, d.y - c.y)
  const samples = Math.max(1, Math.ceil(rough))
  for (let i = 1; i <= samples; i++) {
    const t = i / samples
    const u = 1 - t
    into.push({
      x: u * u * u * a.x + 3 * u * u * t * b.x + 3 * u * t * t * c.x + t * t * t * d.x,
      y: u * u * u * a.y + 3 * u * u * t * b.y + 3 * u * t * t * c.y + t * t * t * d.y,
    })
  }
}

export function planRoute(
  from: Point,
  heading: Point,
  perch: Point,
  cruise: number,
  traits: Traits,
  scale: number,
): Route {
  const height = cruise + traits.lift * scale
  const toward = Math.sign(perch.x - from.x) || 1
  const reach = scale > 0 ? traits.reach * scale : -DROP_TURN
  const end = { x: perch.x + toward * (traits.past ? reach : -reach), y: height }
  const dir = Math.sign(end.x - from.x) || toward
  const swoop = Math.min(traits.swoop * scale, Math.abs(end.x - from.x) / 2)
  const down = { x: from.x + dir * swoop, y: height }
  const speed = Math.hypot(heading.x, heading.y) || 1
  const lead = handleFor(from, down)
  const points: Point[] = [from]

  cubic(
    from,
    { x: from.x + (heading.x / speed) * lead, y: from.y + (heading.y / speed) * lead },
    { x: down.x - dir * lead, y: height },
    down,
    points,
  )

  const span = Math.abs(end.x - down.x)
  const bend = scale * Math.min(1, span / FULL_BEND_AT)
  const k = (Math.PI * 2) / traits.wavelength
  for (let i = 1, samples = Math.ceil(span); i <= samples; i++) {
    const u = i / samples
    const x = down.x + (end.x - down.x) * u
    const wave = traits.bow + traits.wander * Math.sin(k * (x - down.x) + traits.phase)
    points.push({ x, y: height + Math.sin(Math.PI * u) * wave * bend })
  }

  let dropsFrom = Infinity
  if (scale > 0) {
    const settle = handleFor(end, perch)
    cubic(
      end,
      { x: end.x + dir * Math.max(traits.curl * scale, settle), y: height },
      { x: perch.x, y: perch.y - settle },
      perch,
      points,
    )
  } else {
    const turn = Math.sign(perch.x - end.x)
    const below = { x: perch.x, y: height + DROP_TURN }
    cubic(
      end,
      { x: end.x + turn * DROP_TURN * ROUND, y: height },
      { x: perch.x, y: below.y - DROP_TURN * ROUND },
      below,
      points,
    )
    dropsFrom = points.length
    for (let y = below.y + 1; y < perch.y; y++) points.push({ x: perch.x, y })
    points.push(perch)
  }

  const along = [0]
  for (let i = 1; i < points.length; i++)
    along.push(
      along[i - 1]! + Math.hypot(points[i]!.x - points[i - 1]!.x, points[i]!.y - points[i - 1]!.y),
    )
  return { points, along, dropsFrom }
}

export interface Flight {
  x: number
  y: number
  vx: number
  vy: number
  along: number
}

const nearestAhead = ({ points }: Route, { x, y, along }: Flight): number => {
  let nearest = along
  let closest = Infinity
  for (let i = along; i < Math.min(points.length, along + LOOK_AHEAD * 2); i++) {
    const distance = Math.hypot(points[i]!.x - x, points[i]!.y - y)
    if (distance < closest) {
      closest = distance
      nearest = i
    }
  }
  return nearest
}

export function flyAlong(route: Route, flight: Flight, pace: number): boolean {
  const last = route.points.length - 1
  const perch = route.points[last]!
  const left = route.along[last]! - route.along[flight.along]! + 1
  const current = Math.hypot(flight.vx, flight.vy)
  const speed = Math.min(TOP_SPEED * pace, current + SPEED_UP, Math.max(SLOWEST, left * EASE))
  const carrot = route.points[Math.min(last, flight.along + LOOK_AHEAD)]!
  const wanted = Math.atan2(carrot.y - flight.y, carrot.x - flight.x)
  const heading = current > 0.01 ? Math.atan2(flight.vy, flight.vx) : wanted
  const turn = Math.atan2(Math.sin(wanted - heading), Math.cos(wanted - heading))
  const turned = heading + Math.max(-MAX_TURN, Math.min(MAX_TURN, turn))
  flight.vx = Math.cos(turned) * speed
  flight.vy = Math.sin(turned) * speed
  flight.x += flight.vx
  flight.y += flight.vy
  flight.along = nearestAhead(route, flight)
  if (Math.hypot(perch.x - flight.x, perch.y - flight.y) >= ARRIVED) return false
  Object.assign(flight, { x: perch.x, y: perch.y, vx: 0, vy: 0, along: last })
  return true
}
