import type { PickMode } from '../game/pickMode.ts'
import type { Cut, Outcome, Owner, PlanetId } from '../game/game.ts'

export const TEST_HOOK_KEY = '__fleetTestHook'

export interface HookPlanet {
  id: PlanetId
  owner: Owner
  ships: number
  x: number
  y: number
  radius: number
}

export interface HookFleet {
  from: PlanetId
  to: PlanetId
  owner: Owner
  ships: number
}

export interface FleetTestHook {
  planets(): HookPlanet[]
  fleets(): HookFleet[]
  cut(): Cut
  selected(): PlanetId | null
  pick(): number[]
  readout(): { ships: number } | null
  outcome(): Outcome
  mode(): PickMode
  turned(): boolean
}
