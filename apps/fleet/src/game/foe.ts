import type { Cut, Fleet, Planet, PlanetId } from './game.ts'

export type FoeTargeting = 'nearest' | 'weakest' | 'takeable'

export interface FoeSettings {
  thinkInterval: number
  jitter: number
  fewestShips: number
  share: number
  targeting: FoeTargeting
  reinforce: boolean
  justEnough: boolean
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

function sliceOptions(cut: Cut): number[] {
  return Array.from({ length: cut }, (_, i) => i + 1)
}

function slicesToBeat(
  from: Planet,
  ships: number,
  cut: Cut,
  settings: FoeSettings,
): number | undefined {
  if (settings.justEnough) {
    return sliceOptions(cut).find((k) => pickShips(from, k, cut) > ships)
  }
  const slices = foeSlices(settings.share, cut)
  return pickShips(from, slices, cut) > ships ? slices : undefined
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
          p.ships >= settings.fewestShips &&
          !busy.has(p.id) &&
          !threatened.some((t) => t.planet.id === p.id),
      )
      .sort((a, b) => b.ships - a.ships)[0]
    if (!donor) continue
    const slices = settings.justEnough
      ? sliceOptions(cut).find((k) => pickShips(donor, k, cut) >= shortfall)
      : foeSlices(settings.share, cut)
    if (slices === undefined) continue
    sends.push({ from: donor.id, to: endangered.id, slices })
    busy.add(donor.id)
  }

  for (const from of planets) {
    if (from.owner !== 'foe' || from.ships < settings.fewestShips || busy.has(from.id)) continue
    if (threatened.some((t) => t.planet.id === from.id)) continue
    const send = attack(from, planets, cut, settings)
    if (send) sends.push(send)
  }
  return sends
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
  const candidates = planets.filter((p) => p.owner !== 'foe')
  const reachable =
    settings.targeting === 'takeable'
      ? candidates.filter((c) => slicesToBeat(from, c.ships, cut, settings) !== undefined)
      : candidates
  const target = choose(from, reachable, settings.targeting)
  if (!target) return undefined
  const slices = settings.justEnough
    ? slicesToBeat(from, target.ships, cut, settings)
    : foeSlices(settings.share, cut)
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
    const key = targeting === 'weakest' ? [c.ships, distance] : [distance, 0]
    if (key[0]! < bestKey[0]! || (key[0] === bestKey[0] && key[1]! < bestKey[1]!)) {
      best = c
      bestKey = key
    }
  }
  return best
}
