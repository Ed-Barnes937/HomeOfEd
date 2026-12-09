import { MAP_HEIGHT, MAP_WIDTH, type LevelPlanet } from './game.ts'
import { createRandom } from './random.ts'

export const mapSizes = ['small', 'medium', 'large'] as const
export type MapSize = (typeof mapSizes)[number]

interface SizePlan {
  sidePlanets: number
  middlePairs: number
  smallest: number
  largest: number
}

const plans: Record<MapSize, SizePlan> = {
  small: { sidePlanets: 2, middlePairs: 1, smallest: 24, largest: 36 },
  medium: { sidePlanets: 3, middlePairs: 1, smallest: 22, largest: 34 },
  large: { sidePlanets: 4, middlePairs: 2, smallest: 20, largest: 32 },
}

const HOME_RADIUS = 38
const HOME_SHIPS = 20
const GAP = 24
const TRIES = 200

interface Box {
  left: number
  right: number
  top: number
  bottom: number
}

const homeBox: Box = { left: 0.08, right: 0.16, top: 0.2, bottom: 0.8 }
const sideBox: Box = { left: 0.06, right: 0.36, top: 0.08, bottom: 0.92 }
const middleBox: Box = { left: 0.38, right: 0.5, top: 0.1, bottom: 0.9 }

const round2 = (n: number) => Math.round(n * 100) / 100

function mirror(p: LevelPlanet): LevelPlanet {
  const owner = p.owner === 'you' ? 'foe' : p.owner === 'foe' ? 'you' : 'neutral'
  return { ...p, x: round2(1 - p.x), y: round2(1 - p.y), owner }
}

function clear(a: LevelPlanet, b: LevelPlanet): boolean {
  const dx = (a.x - b.x) * MAP_WIDTH
  const dy = (a.y - b.y) * MAP_HEIGHT
  return Math.hypot(dx, dy) > a.radius + b.radius + GAP
}

// You get the home and one side's planets; the foe gets their image through the map's middle.
export function generateMap(size: MapSize, seed: number): LevelPlanet[] {
  const random = createRandom(seed)
  const between = (low: number, high: number) => low + random() * (high - low)
  const plan = plans[size]

  const place = (planets: LevelPlanet[], box: Box, radius: number, ships: number): boolean => {
    for (let i = 0; i < TRIES; i++) {
      const p: LevelPlanet = {
        x: round2(between(box.left, box.right)),
        y: round2(between(box.top, box.bottom)),
        radius,
        owner: 'neutral',
        ships,
      }
      const twin = mirror(p)
      if (clear(p, twin) && planets.every((q) => clear(p, q) && clear(twin, q))) {
        planets.push(p, twin)
        return true
      }
    }
    return false
  }

  for (;;) {
    const home = {
      x: round2(between(homeBox.left, homeBox.right)),
      y: round2(between(homeBox.top, homeBox.bottom)),
      radius: HOME_RADIUS,
      owner: 'you',
      ships: HOME_SHIPS,
    } as const
    const planets: LevelPlanet[] = [home, mirror(home)]
    const radius = () => Math.round(between(plan.smallest, plan.largest))
    let placed = true
    for (let i = 0; placed && i < plan.sidePlanets; i++) {
      const r = radius()
      placed = place(planets, sideBox, r, Math.round(between(0.3 * r, 1.4 * r)))
    }
    for (let i = 0; placed && i < plan.middlePairs; i++) {
      const r = radius()
      placed = place(planets, middleBox, r, Math.round(between(0.8 * r, 1.5 * r)))
    }
    if (placed) return planets
  }
}
