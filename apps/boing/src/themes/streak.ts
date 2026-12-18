import { MARBLE_RADIUS, type Point } from '../engine/index.ts'
import { along, type FlightTiming, type InFlight } from './flight.ts'

const STREAK_SPACING = 0.15
const STREAK_MOST_DOTS = 320
const STREAK_TAIL_RADIUS = 0.2

export const STREAK_FLIGHT: FlightTiming = { steps: 24, lagSteps: 9, bow: 0.22 }

export function layStreak(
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
