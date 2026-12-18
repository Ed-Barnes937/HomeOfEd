import { type Snapshot } from '../../engine/index.ts'
import { type Puck } from '../flight.ts'
import { DROPPER_CENTRE_Y } from './sprites.ts'

const FLIGHT_STEPS = 24
const FLIGHT_HOPS = 8
const TRAIL_SPACING = 0.5

export function flights(snapshot: Snapshot, trail: (puck: Puck) => void): Puck[] {
  const partsById = new Map(snapshot.parts.map((part) => [part.id, part]))
  return snapshot.queued.flatMap((queued) => {
    const doubler = partsById.get(queued.by)
    const dropper = partsById.get(queued.dropper)
    if (!doubler || !dropper) return []
    const hops = Math.floor(((snapshot.step - queued.queuedAt) / FLIGHT_STEPS) * FLIGHT_HOPS)
    const share = Math.min(Math.max(hops, 0), FLIGHT_HOPS) / FLIGHT_HOPS
    const dx = dropper.x - doubler.x
    const dy = dropper.y + DROPPER_CENTRE_Y - doubler.y
    const length = Math.hypot(dx, dy)
    const flown = length * share
    const at = (reach: number) => ({
      side: queued.side,
      value: queued.value,
      x: doubler.x + (length === 0 ? 0 : (dx * reach) / length),
      y: doubler.y + (length === 0 ? 0 : (dy * reach) / length),
    })
    for (let reach = 0; reach < flown; reach += TRAIL_SPACING) trail(at(reach))
    return [at(flown)]
  })
}
