import { FLEET_SPEED, GROWTH_PER_RADIUS } from './game.ts'
import type { Cut, Fleet, Planet, PlanetId } from './game.ts'

export type FoeTargeting = 'nearest' | 'weakest' | 'takeable' | 'biggest'
export type FoeMoves = 'every-planet' | 'one'

export interface FoeSettings {
  thinkInterval: number
  jitter: number
  fewestShips: number
  share: number
  targeting: FoeTargeting
  reinforce: boolean
  justEnough: boolean
  keepsASlice: boolean
  moves: FoeMoves
  reach: number | null
  fullness: number
}

export interface FoeSend {
  from: PlanetId
  to: PlanetId
  slices: number
}

export function foeSlices(share: number, cut: Cut): number {
  return Math.min(cut, Math.max(1, Math.round(share * cut)))
}

function pickShips(from: Planet, slices: number, cut: Cut): number {
  return Math.round((slices * from.ships) / cut)
}

function mostSlices(cut: Cut, settings: FoeSettings): number {
  return settings.keepsASlice ? cut - 1 : cut
}

function shareSlices(cut: Cut, settings: FoeSettings): number {
  return Math.min(foeSlices(settings.share, cut), mostSlices(cut, settings))
}

function sliceOptions(cut: Cut, settings: FoeSettings): number[] {
  return Array.from({ length: mostSlices(cut, settings) }, (_, i) => i + 1)
}

function shipsOnArrival(from: Planet, target: Planet): number {
  if (target.owner === 'neutral' || target.ships >= target.capacity) return target.ships
  const flight = Math.hypot(target.x - from.x, target.y - from.y) / FLEET_SPEED
  return Math.min(target.capacity, target.ships + target.radius * GROWTH_PER_RADIUS * flight)
}

function slicesToBeat(
  from: Planet,
  target: Planet,
  cut: Cut,
  settings: FoeSettings,
): number | undefined {
  if (settings.justEnough) {
    const ships = shipsOnArrival(from, target)
    return sliceOptions(cut, settings).find((k) => pickShips(from, k, cut) > ships)
  }
  const slices = shareSlices(cut, settings)
  return pickShips(from, slices, cut) > target.ships ? slices : undefined
}

function canSend(p: Planet, settings: FoeSettings): boolean {
  return p.ships >= settings.fewestShips && p.ships >= settings.fullness * p.capacity
}

export function foeSends(
  planets: readonly Planet[],
  fleets: readonly Fleet[],
  cut: Cut,
  settings: FoeSettings,
): FoeSend[] {
  const sends: FoeSend[] = []
  const busy = new Set<PlanetId>()
  const threatened = settings.reinforce ? threatenedPlanets(planets, fleets) : []

  for (const { planet: endangered, shortfall } of threatened) {
    const donor = planets
      .filter(
        (p) =>
          p.owner === 'foe' &&
          p.id !== endangered.id &&
          canSend(p, settings) &&
          !busy.has(p.id) &&
          !threatened.some((t) => t.planet.id === p.id),
      )
      .sort((a, b) => b.ships - a.ships)[0]
    if (!donor) continue
    const slices = settings.justEnough
      ? sliceOptions(cut, settings).find((k) => pickShips(donor, k, cut) >= shortfall)
      : shareSlices(cut, settings)
    if (slices === undefined) continue
    sends.push({ from: donor.id, to: endangered.id, slices })
    busy.add(donor.id)
  }

  const senders =
    settings.moves === 'one' ? [...planets].sort((a, b) => b.ships - a.ships) : planets
  for (const from of senders) {
    if (from.owner !== 'foe' || !canSend(from, settings) || busy.has(from.id)) continue
    if (threatened.some((t) => t.planet.id === from.id)) continue
    const send = attack(from, planets, cut, settings)
    if (send) sends.push(send)
  }
  return settings.moves === 'one' ? sends.slice(0, 1) : sends
}

function threatenedPlanets(
  planets: readonly Planet[],
  fleets: readonly Fleet[],
): { planet: Planet; shortfall: number }[] {
  const threatened: { planet: Planet; shortfall: number }[] = []
  for (const planet of planets) {
    if (planet.owner !== 'foe') continue
    const incoming = fleets
      .filter((f) => f.owner === 'you' && f.to === planet.id)
      .reduce((sum, f) => sum + f.ships, 0)
    const reinforcing = fleets
      .filter((f) => f.owner === 'foe' && f.to === planet.id)
      .reduce((sum, f) => sum + f.ships, 0)
    const shortfall = incoming - planet.ships - reinforcing
    if (shortfall > 0) threatened.push({ planet, shortfall })
  }
  return threatened
}

function attack(
  from: Planet,
  planets: readonly Planet[],
  cut: Cut,
  settings: FoeSettings,
): FoeSend | undefined {
  const candidates = planets.filter(
    (p) =>
      p.owner !== 'foe' &&
      (settings.reach === null || Math.hypot(p.x - from.x, p.y - from.y) <= settings.reach),
  )
  const reachable =
    settings.targeting === 'takeable' || settings.targeting === 'biggest'
      ? candidates.filter((c) => slicesToBeat(from, c, cut, settings) !== undefined)
      : candidates
  const target = choose(from, reachable, settings.targeting)
  if (!target) return undefined
  const slices = settings.justEnough
    ? slicesToBeat(from, target, cut, settings)
    : shareSlices(cut, settings)
  return slices === undefined ? undefined : { from: from.id, to: target.id, slices }
}

function choose(
  from: Planet,
  candidates: readonly Planet[],
  targeting: FoeTargeting,
): Planet | undefined {
  let best: Planet | undefined
  let bestKey = [Infinity, Infinity]
  for (const c of candidates) {
    const distance = Math.hypot(c.x - from.x, c.y - from.y)
    const key =
      targeting === 'weakest'
        ? [c.ships, distance]
        : targeting === 'biggest'
          ? [-c.ships, distance]
          : [distance, 0]
    if (key[0]! < bestKey[0]! || (key[0] === bestKey[0] && key[1]! < bestKey[1]!)) {
      best = c
      bestKey = key
    }
  }
  return best
}
