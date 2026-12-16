import { ARENA, MARBLE_RADIUS, type Point, type Snapshot } from '../engine/index.ts'

const STREAK_SPACING = 0.15
const STREAK_MOST_DOTS = 320
const STREAK_TAIL_RADIUS = 0.2

export interface FlightTiming {
  readonly steps: number
  readonly lagSteps: number
  readonly bow: number
}

export interface Flight {
  readonly from: Point
  readonly bend: Point
  readonly to: Point
  readonly side: number
  readonly value: number
  readonly queuedAt: number
}

export interface InFlight {
  readonly flight: Flight
  readonly tail: number
  readonly head: number
  readonly queued: boolean
}

export interface Puck extends Point {
  readonly side: number
  readonly value: number
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3
}

function clamp01(t: number): number {
  return Math.min(1, Math.max(0, t))
}

export function along(flight: Flight, t: number): Point {
  const u = 1 - t
  return {
    x: u * u * flight.from.x + 2 * u * t * flight.bend.x + t * t * flight.to.x,
    y: u * u * flight.from.y + 2 * u * t * flight.bend.y + t * t * flight.to.y,
  }
}

function arc(from: Point, to: Point, bow: number): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  const outward = middle.x < ARENA.width / 2 ? -1 : 1
  const sign = Math.sign(-dy * outward) || 1
  return { x: middle.x - dy * bow * sign, y: middle.y + dx * bow * sign }
}

export function flightTracker({
  steps,
  lagSteps,
  bow,
}: FlightTiming): (snapshot: Snapshot) => InFlight[] {
  const flights = new Map<string, Flight>()
  let lastStep = -1
  return (snapshot) => {
    if (snapshot.step < lastStep) flights.clear()
    lastStep = snapshot.step
    const partsById = new Map(snapshot.parts.map((part) => [part.id, part]))
    const waiting = new Set<string>()
    for (const queued of snapshot.queued) {
      const key = `${queued.dropper}:${queued.by}:${queued.queuedAt}:${queued.value}`
      waiting.add(key)
      if (flights.has(key)) continue
      const doubler = partsById.get(queued.by)
      const dropper = partsById.get(queued.dropper)
      if (!doubler || !dropper) continue
      const from = { x: doubler.x, y: doubler.y }
      const to = { x: dropper.x, y: dropper.y }
      flights.set(key, { ...queued, from, to, bend: arc(from, to, bow) })
    }
    const inFlight: InFlight[] = []
    for (const [key, flight] of flights) {
      const age = snapshot.step - flight.queuedAt
      const queued = waiting.has(key)
      const tail = easeOut(clamp01((age - lagSteps) / steps))
      if (!queued && tail >= 1) {
        flights.delete(key)
        continue
      }
      const head = queued ? easeOut(clamp01(age / steps)) : 1
      inFlight.push({ flight, tail, head, queued })
    }
    return inFlight
  }
}

export function puckOf({ flight, head }: InFlight): Puck {
  return { side: flight.side, value: flight.value, ...along(flight, head) }
}

export function streakOf(
  { flight, tail, head }: InFlight,
  place: (at: Point, radius: number) => void,
): void {
  const reach = Math.hypot(flight.to.x - flight.from.x, flight.to.y - flight.from.y)
  const dots = Math.min(STREAK_MOST_DOTS, Math.ceil(((head - tail) * reach) / STREAK_SPACING))
  for (let dot = 0; dot <= dots; dot++) {
    const share = dots === 0 ? 1 : dot / dots
    const at = along(flight, tail + (head - tail) * share)
    place(at, STREAK_TAIL_RADIUS + (MARBLE_RADIUS * 1.25 - STREAK_TAIL_RADIUS) * share)
  }
}
