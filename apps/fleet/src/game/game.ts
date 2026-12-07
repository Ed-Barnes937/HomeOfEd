export type Owner = 'you' | 'foe' | 'neutral'
export type Cut = 2 | 3 | 4 | 8
export type ReadoutForm = 'ships' | 'fraction' | 'percent'
export type PlanetId = number

export interface LevelPlanet {
  x: number
  y: number
  radius: number
  owner: Owner
  ships: number
}

export interface Level {
  cut: Cut
  readout: ReadoutForm
  planets: readonly LevelPlanet[]
}

export interface Planet {
  id: PlanetId
  x: number
  y: number
  radius: number
  owner: Owner
  ships: number
  capacity: number
}

export interface Fleet {
  from: PlanetId
  to: PlanetId
  owner: Owner
  ships: number
  x: number
  y: number
  progress: number
}

export type SendResult = 'sent' | 'refused'
export type Outcome = 'playing' | 'won'

export const MAP_WIDTH = 1000
export const MAP_HEIGHT = 600
export const TICKS_PER_SECOND = 128
export const GROWTH_PER_RADIUS = 1 / 16
export const CAPACITY_PER_RADIUS = 3 / 2
export const FLEET_SPEED = 128

interface PlanetState {
  x: number
  y: number
  radius: number
  owner: Owner
  ships: number
}

interface FleetState {
  from: PlanetId
  to: PlanetId
  owner: Owner
  ships: number
  travelled: number
  distance: number
}

function capacityOf(p: PlanetState): number {
  return p.radius * CAPACITY_PER_RADIUS
}

export class Game {
  readonly cut: Cut
  readonly readout: ReadoutForm
  readonly seed: number
  #planets: PlanetState[]
  #fleets: FleetState[] = []
  #pendingTicks = 0

  constructor(level: Level, seed: number) {
    this.cut = level.cut
    this.readout = level.readout
    this.seed = seed
    this.#planets = level.planets.map((p) => ({
      x: p.x * MAP_WIDTH,
      y: p.y * MAP_HEIGHT,
      radius: p.radius,
      owner: p.owner,
      ships: p.ships,
    }))
  }

  planet(id: PlanetId): Planet {
    const p = this.#planetState(id)
    return {
      id,
      x: p.x,
      y: p.y,
      radius: p.radius,
      owner: p.owner,
      ships: Math.floor(p.ships),
      capacity: capacityOf(p),
    }
  }

  get planets(): Planet[] {
    return this.#planets.map((_, id) => this.planet(id))
  }

  get outcome(): Outcome {
    return this.#planets.every((p) => p.owner === 'you') ? 'won' : 'playing'
  }

  get fleets(): Fleet[] {
    return this.#fleets.map((f) => {
      const from = this.#planetState(f.from)
      const to = this.#planetState(f.to)
      const progress = f.travelled / f.distance
      return {
        from: f.from,
        to: f.to,
        owner: f.owner,
        ships: f.ships,
        x: from.x + (to.x - from.x) * progress,
        y: from.y + (to.y - from.y) * progress,
        progress,
      }
    })
  }

  pickValue(from: PlanetId, slices: number): number {
    return Math.round((slices * Math.floor(this.#planetState(from).ships)) / this.cut)
  }

  send(from: PlanetId, to: PlanetId, slices: number): SendResult {
    const source = this.#planetState(from)
    const target = this.#planetState(to)
    const ships = this.pickValue(from, slices)
    if (ships < 1) return 'refused'
    source.ships -= ships
    this.#fleets.push({
      from,
      to,
      owner: source.owner,
      ships,
      travelled: 0,
      distance: Math.hypot(target.x - source.x, target.y - source.y),
    })
    return 'sent'
  }

  step(seconds: number): void {
    this.#pendingTicks += seconds * TICKS_PER_SECOND
    while (this.#pendingTicks >= 1 && this.outcome === 'playing') {
      this.#pendingTicks -= 1
      this.#tick()
    }
  }

  #planetState(id: PlanetId): PlanetState {
    const p = this.#planets[id]
    if (!p) throw new Error(`no planet ${id}`)
    return p
  }

  #tick(): void {
    for (const p of this.#planets) {
      const capacity = capacityOf(p)
      if (p.owner === 'neutral' || p.ships >= capacity) continue
      p.ships = Math.min(capacity, p.ships + (p.radius * GROWTH_PER_RADIUS) / TICKS_PER_SECOND)
    }
    for (const f of this.#fleets) f.travelled += FLEET_SPEED / TICKS_PER_SECOND
    const landed = this.#fleets.filter((f) => f.travelled >= f.distance)
    this.#fleets = this.#fleets.filter((f) => f.travelled < f.distance)
    for (const f of landed) this.#land(f)
  }

  #land(fleet: FleetState): void {
    const p = this.#planetState(fleet.to)
    if (p.owner === fleet.owner) {
      p.ships += fleet.ships
      return
    }
    p.ships -= fleet.ships
    if (p.ships < 0) {
      p.owner = fleet.owner
      p.ships = -p.ships
    }
  }
}

export function createGame(level: Level, seed: number): Game {
  return new Game(level, seed)
}
