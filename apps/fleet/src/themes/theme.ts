import type { Cut, Owner } from '../game/game.ts'
import type { HandPose } from '../hints/handPath.ts'
import type { StopState } from '../journey/journey.ts'

export type OutlineStyle = 'solid' | 'dashed' | 'none'

export interface FullLook {
  pulse: number
  reducedMotion: boolean
}

export interface PlanetLook {
  id?: number
  x: number
  y: number
  radius: number
  owner: Owner
  ships: number | null
  full?: FullLook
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

export interface ToughStopLook {
  x: number
  y: number
  radius: number
  state: 'open' | 'done'
}

export interface JourneyStopLook {
  x: number
  y: number
  radius: number
  state: StopState
  sandbox: boolean
  tough?: ToughStopLook
}

export interface PlanetColours {
  readonly background: string
  readonly fill: Readonly<Record<Owner, string>>
  readonly pick: string
  readonly sliceLine: { readonly core: string; readonly halo: string }
}

export type SoundName = 'launch' | 'arrival' | 'capture'

// A noise tone is hiss through a band-pass filter whose centre sweeps from `from` to `to`.
export interface Tone {
  wave: 'sine' | 'triangle' | 'noise'
  from: number
  to: number
  start: number
  duration: number
  gain: number
}

export type SoundRecipe = readonly Tone[]

export const SOUND_GAIN_BUDGET = 0.5

export interface Theme {
  readonly name: string
  readonly journeyName: string
  readonly outlines: Readonly<Record<Owner, OutlineStyle>>
  readonly colours: Readonly<Record<Owner, string>>
  readonly planetColours: PlanetColours
  readonly sounds: Readonly<Record<SoundName, SoundRecipe>>
  readonly tokens: Readonly<Record<`--${string}`, string>>
  readonly ready?: Promise<void>
  drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void
  drawPlanet(ctx: CanvasRenderingContext2D, planet: PlanetLook, unit: number): void
  drawSelectedPlanet(ctx: CanvasRenderingContext2D, planet: SelectedPlanetLook, unit: number): void
  drawFleet(ctx: CanvasRenderingContext2D, fleet: FleetLook, unit: number): void
  drawReadout(ctx: CanvasRenderingContext2D, readout: ReadoutLook, unit: number): void
  drawJourney(ctx: CanvasRenderingContext2D, stops: readonly JourneyStopLook[]): void
  drawHint(ctx: CanvasRenderingContext2D, hand: HandPose): void
  drawShipIcon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    colour: string,
  ): void
}
