import type { Cut, Owner } from '../game/game.ts'

export type OutlineStyle = 'solid' | 'dashed' | 'none'

export interface PlanetLook {
  x: number
  y: number
  radius: number
  owner: Owner
  ships: number
}

export interface SelectedPlanetLook extends PlanetLook {
  cut: Cut
  pick: readonly number[]
}

export interface FleetLook {
  x: number
  y: number
  heading: number
  owner: Owner
  ships: number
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

export interface Theme {
  readonly name: string
  readonly outlines: Readonly<Record<Owner, OutlineStyle>>
  readonly colours: Readonly<Record<Owner, string>>
  readonly tokens: Readonly<Record<`--${string}`, string>>
  drawBackground(ctx: CanvasRenderingContext2D, width: number, height: number): void
  drawPlanet(ctx: CanvasRenderingContext2D, planet: PlanetLook, unit: number): void
  drawSelectedPlanet(ctx: CanvasRenderingContext2D, planet: SelectedPlanetLook, unit: number): void
  drawFleet(ctx: CanvasRenderingContext2D, fleet: FleetLook, unit: number): void
  drawReadout(ctx: CanvasRenderingContext2D, readout: ReadoutLook, unit: number): void
  drawShipIcon(
    ctx: CanvasRenderingContext2D,
    x: number,
    y: number,
    size: number,
    colour: string,
  ): void
}
