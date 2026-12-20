import { ARENA, type Point } from '../../engine/index.ts'

const FIRST_REACH = 1.15
const LAST_REACH = 3
const REACH_STEP = 0.1
const BUTTONS_APART = 1.05
const SPACING_SLACK_DEGREES = 1
const SQUARE_SAMPLES = [-1, -0.5, 0, 0.5, 1]
const EDGE_CLEARANCE = 0.25
const WIDEST_SPACING = 60
const WHOLE_TURN = 360
const PACK_BEYOND = 1.8
const PACK_STEP = 0.1
const RADIANS_PER_DEGREE = Math.PI / 180

export interface RingLayoutInput {
  readonly at: Point
  readonly button: number
  readonly angles: readonly number[]
  readonly gapToPart: (spot: Point) => number
}

interface Arc {
  readonly start: number
  readonly width: number
}

export function ringLayout(input: RingLayoutInput): Point[] {
  const { at, button, angles, gapToPart } = input
  const half = button / 2
  let packed: Point[] | null | undefined
  const packedOnce = () => (packed === undefined ? (packed = pack(input)) : packed)
  for (let reach = FIRST_REACH; reach <= LAST_REACH; reach += REACH_STEP) {
    const radius = reach * button
    if (reach > PACK_BEYOND) {
      const close = packedOnce()
      if (close && farthest(close) < radius) return close
    }
    const fits = (angle: number) => isOpen(around(at, radius, angle), half, gapToPart)
    const spacing = 2 * Math.asin(Math.min(1, (BUTTONS_APART * button) / (2 * radius)))
    const placed = angles.every(fits)
      ? angles
      : spread(angles, openArcs(fits), spacing / RADIANS_PER_DEGREE)
    if (placed && spacedApart(placed, spacing / RADIANS_PER_DEGREE)) {
      return placed.map((angle) => offset(radius, angle))
    }
  }
  const inset = half + EDGE_CLEARANCE
  return (
    packedOnce() ??
    angles.map((angle) => {
      const spot = around(at, FIRST_REACH * button, angle)
      return {
        x: clamp(spot.x, inset, ARENA.width - inset) - at.x,
        y: clamp(spot.y, inset, ARENA.height - inset) - at.y,
      }
    })
  )
}

function pack({ at, button, angles, gapToPart }: RingLayoutInput): Point[] | null {
  const half = button / 2
  const step = button * PACK_STEP
  const across = Math.ceil((LAST_REACH * button) / step)
  const spots: Point[] = []
  for (let i = -across; i <= across; i++) {
    for (let j = -across; j <= across; j++) {
      const spot = { x: i * step, y: j * step }
      if (isOpen({ x: at.x + spot.x, y: at.y + spot.y }, half, gapToPart)) spots.push(spot)
    }
  }
  spots.sort((a, b) => Math.hypot(a.x, a.y) - Math.hypot(b.x, b.y))
  const picked: Point[] = []
  for (const spot of spots) {
    if (picked.length === angles.length) break
    if (
      picked.every(
        (other) => Math.hypot(spot.x - other.x, spot.y - other.y) >= BUTTONS_APART * button,
      )
    ) {
      picked.push(spot)
    }
  }
  if (picked.length < angles.length) return null
  const order = assign(
    angles,
    picked.map((spot) => Math.atan2(spot.y, spot.x) / RADIANS_PER_DEGREE),
  )
  return order.map((which) => picked[which]!)
}

function spacedApart(placed: readonly number[], spacing: number): boolean {
  return placed.every((angle, i) =>
    placed.every((other, j) => i === j || apart(angle, other) >= spacing - SPACING_SLACK_DEGREES),
  )
}

function farthest(spots: readonly Point[]): number {
  return Math.max(...spots.map((spot) => Math.hypot(spot.x, spot.y)))
}

function isOpen(spot: Point, half: number, gapToPart: (spot: Point) => number): boolean {
  return (
    spot.x - half >= EDGE_CLEARANCE &&
    spot.y - half >= EDGE_CLEARANCE &&
    spot.x + half <= ARENA.width - EDGE_CLEARANCE &&
    spot.y + half <= ARENA.height - EDGE_CLEARANCE &&
    clearsPart(spot, half, gapToPart)
  )
}

function clearsPart(spot: Point, half: number, gapToPart: (spot: Point) => number): boolean {
  const clearance = half / 2
  return SQUARE_SAMPLES.every((across) =>
    SQUARE_SAMPLES.every(
      (down) => gapToPart({ x: spot.x + across * half, y: spot.y + down * half }) >= clearance,
    ),
  )
}

function openArcs(fits: (angle: number) => boolean): Arc[] {
  const open = Array.from({ length: WHOLE_TURN }, (_, angle) => fits(angle))
  const arcs: Arc[] = []
  for (let start = 0; start < WHOLE_TURN; start++) {
    if (!open[start] || open[(start + WHOLE_TURN - 1) % WHOLE_TURN]) continue
    let width = 0
    while (width < WHOLE_TURN - 1 && open[(start + width + 1) % WHOLE_TURN]) width++
    arcs.push({ start, width })
  }
  return arcs
}

function spread(angles: readonly number[], open: readonly Arc[], spacing: number): number[] | null {
  const arcs = open.length > 1 ? open.filter((arc) => arc.width >= spacing) : open
  const room = arcs.map((arc) => Math.floor(arc.width / spacing) + 1)
  if (room.reduce((sum, fits) => sum + fits, 0) < angles.length) return null
  const counts = arcs.map(() => 0)
  for (let placed = 0; placed < angles.length; placed++) {
    let roomiest = -1
    arcs.forEach((arc, i) => {
      if (counts[i]! >= room[i]!) return
      const share = (arc.width + spacing) / (counts[i]! + 1)
      const best = roomiest < 0 ? -1 : (arcs[roomiest]!.width + spacing) / (counts[roomiest]! + 1)
      if (share > best) roomiest = i
    })
    counts[roomiest]!++
  }
  const spots = arcs.flatMap((arc, i) => fan(arc, counts[i]!))
  return assign(angles, spots).map((which) => spots[which]!)
}

function assign(angles: readonly number[], spots: readonly number[]): number[] {
  const order = angles.map((_, i) => i).sort((a, b) => angles[a]! - angles[b]!)
  const around = spots.map((_, i) => i).sort((a, b) => turnOf(spots[a]!) - turnOf(spots[b]!))
  let best: number[] = []
  let bestCost = Infinity
  for (let shift = 0; shift < order.length; shift++) {
    const result: number[] = []
    let cost = 0
    order.forEach((which, i) => {
      const spot = around[(i + shift) % around.length]!
      result[which] = spot
      cost += apart(spots[spot]!, angles[which]!)
    })
    if (cost < bestCost) {
      best = result
      bestCost = cost
    }
  }
  return best
}

function turnOf(angle: number): number {
  return ((angle % WHOLE_TURN) + WHOLE_TURN) % WHOLE_TURN
}

function fan(arc: Arc, count: number): number[] {
  if (count === 0) return []
  const middle = arc.start + arc.width / 2
  const step = count > 1 ? Math.min(WIDEST_SPACING, arc.width / (count - 1)) : 0
  return Array.from({ length: count }, (_, i) => middle + (i - (count - 1) / 2) * step)
}

function apart(a: number, b: number): number {
  const turn = (((a - b) % WHOLE_TURN) + WHOLE_TURN) % WHOLE_TURN
  return Math.min(turn, WHOLE_TURN - turn)
}

function around(at: Point, radius: number, angle: number): Point {
  const { x, y } = offset(radius, angle)
  return { x: at.x + x, y: at.y + y }
}

function offset(radius: number, angle: number): Point {
  return {
    x: radius * Math.cos(angle * RADIANS_PER_DEGREE),
    y: radius * Math.sin(angle * RADIANS_PER_DEGREE),
  }
}

function clamp(value: number, least: number, most: number): number {
  return Math.min(Math.max(value, least), most)
}
