import type { Cut, Owner } from '../game/game.ts'
import type { StopState } from '../journey/journey.ts'

export type OutlineStyle = 'solid' | 'dashed' | 'none'

export interface PlanetLook {
  x: number
  y: number
  radius: number
  owner: Owner
  ships: number | null
}

export interface SelectedPlanetLook extends PlanetLook {
  ships: number
  cut: Cut
  pick: readonly number[]
}

export interface FleetLook {
  x: number
  y: number
  heading: number
  owner: Owner
  ships: number | null
}

export interface ReadoutLook {
  x: number
  y: number
  side: 'left' | 'right'
  ships: number
  fraction: { numerator: number; denominator: number } | null
  percent: number | null
  refusal: { progress: number; reducedMotion: boolean } | null
}

export interface JourneyStopLook {
  x: number
  y: number
  radius: number
  state: StopState
  sandbox: boolean
}

export type SoundName = 'launch' | 'arrival' | 'capture'

/** One synthesised note: a sweep from `from` to `to` Hz, starting `start` seconds in. */
export interface Tone {
  wave: 'sine' | 'triangle'
  from: number
  to: number
  start: number
  duration: number
  gain: number
}

export type SoundRecipe = readonly Tone[]

/** The most a recipe's tone gains may add up to, so even stacked tones stay far from clipping. */
export const SOUND_GAIN_BUDGET = 0.5

export interface Theme {
  readonly name: string
  /** What this theme's journey is (a galaxy, an archipelago): the journey's accessible name. */
  readonly journeyName: string
  readonly outlines: Readonly<Record<Owner, OutlineStyle>>
  readonly colours: Readonly<Record<Owner, string>>
  readonly sounds: Readonly<Record<SoundName, SoundRecipe>>
  readonly tokens: Readonly<Record<`--${string}`, string>>
  drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void
  drawPlanet(ctx: CanvasRenderingContext2D, planet: PlanetLook, unit: number): void
  drawSelectedPlanet(ctx: CanvasRenderingContext2D, planet: SelectedPlanetLook, unit: number): void
  drawFleet(ctx: CanvasRenderingContext2D, fleet: FleetLook, unit: number): void
  drawReadout(ctx: CanvasRenderingContext2D, readout: ReadoutLook, unit: number): void
  drawJourney(ctx: CanvasRenderingContext2D, stops: readonly JourneyStopLook[]): void
  drawShipIcon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    colour: string,
  ): void
}
