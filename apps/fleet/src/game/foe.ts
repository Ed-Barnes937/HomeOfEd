import type { Cut, Planet, PlanetId } from './game.ts'

export interface FoeSettings {
  thinkInterval: number
  jitter: number
  fewestShips: number
  share: number
  targeting: 'nearest'
}

export interface FoeSend {
  from: PlanetId
  to: PlanetId
  slices: number
}

export function foeSlices(share: number, cut: Cut): number {
  return Math.min(cut, Math.max(1, Math.round(share * cut)))
}

export function foeSends(planets: readonly Planet[], cut: Cut, settings: FoeSettings): FoeSend[] {
  const sends: FoeSend[] = []
  for (const from of planets) {
    if (from.owner !== 'foe' || from.ships < settings.fewestShips) continue
    const target = nearest(
      from,
      planets.filter((p) => p.owner !== 'foe'),
    )
    if (target) sends.push({ from: from.id, to: target.id, slices: foeSlices(settings.share, cut) })
  }
  return sends
}

function nearest(from: Planet, candidates: readonly Planet[]): Planet | undefined {
  let best: Planet | undefined
  let bestDistance = Infinity
  for (const c of candidates) {
    const distance = Math.hypot(c.x - from.x, c.y - from.y)
    if (distance < bestDistance) {
      best = c
      bestDistance = distance
    }
  }
  return best
}
