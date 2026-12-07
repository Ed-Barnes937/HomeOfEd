import type { PickMode } from '../game/pickMode.ts'
import type { ReadoutText } from '../game/readout.ts'
import type { Cut, Outcome, Owner, PlanetId } from '../game/game.ts'
import type { StopState } from '../journey/journey.ts'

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
  readout(): (ReadoutText & { refusal: 'shake' | 'flash' | null }) | null
  outcome(): Outcome
  mode(): PickMode
  turned(): boolean
}

export const JOURNEY_HOOK_KEY = '__fleetJourneyHook'

export type HookStop = (
  { kind: 'level'; level: number; state: StopState } | { kind: 'sandbox'; state: 'locked' }
) & { x: number; y: number; radius: number }

export interface JourneyTestHook {
  stops(): HookStop[]
}
