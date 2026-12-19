import type { PickMode } from '../game/pickMode.ts'
import type { ReadoutText } from '../game/readout.ts'
import type { Cut, Outcome, Owner, PlanetId } from '../game/game.ts'
import type { HintStep } from '../hints/hintsSave.ts'
import type { JourneyStop } from '../journey/journey.ts'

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

export interface HookHint {
  step: HintStep
  target: { x: number; y: number }
  hand: { x: number; y: number; press: number }
  still: boolean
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
  hint(): HookHint | null
}

export const JOURNEY_HOOK_KEY = '__fleetJourneyHook'

interface HookDisc {
  x: number
  y: number
  radius: number
}

export type HookStop = JourneyStop & HookDisc & { toughDisc?: HookDisc }

export interface JourneyTestHook {
  stops(): HookStop[]
}
