import { type Point } from './arena.ts'
import { type CannonSpec } from './cannons.ts'
import { type PartMomentKind } from './output.ts'

export type Layer = 'marble' | 'shot'

export type Shape =
  | { readonly type: 'circle'; readonly radius: number }
  | { readonly type: 'box'; readonly halfLength: number; readonly halfThickness: number }

export type SettingValue = number | boolean

export type PartSettings = Readonly<Record<string, SettingValue>>

export type PartState = Record<string, number>

export interface PartSizes {
  readonly smallest: number
  readonly largest: number
  readonly step: number
}

export interface PlacedPart {
  readonly id: number
  readonly kind: string
  readonly at: Point
  readonly turn: number
  readonly size: number
  readonly setting: PartSettings
}

export interface MarbleHandle {
  readonly id: number
  readonly value: number
  readonly side: number
  readonly dropper: number
}

export interface Hit {
  readonly shot: number
  readonly damage: number
  readonly health: number
}

export interface PartWorld {
  nextFraction(): number
  releaseMarble(from: PlacedPart, sideways: number): boolean
  collect(marble: MarbleHandle, by: PlacedPart): void
  sendBack(marble: MarbleHandle, by: PlacedPart): void
  announce(kind: PartMomentKind, part: PlacedPart, hit: Hit): void
  push(marble: MarbleHandle, from: PlacedPart, speed: number): void
  boing(part: PlacedPart, marble: MarbleHandle): void
}

export interface PartKind<State extends PartState = PartState> {
  readonly name: string
  readonly layer: Layer
  readonly cannon?: CannonSpec
  readonly health?: number
  readonly settings?: PartSettings
  readonly settingChoices?: Readonly<Record<string, readonly number[]>>
  readonly mirroredSettings?: readonly string[]
  readonly grid?: number
  readonly startSize?: number
  readonly sizes?: PartSizes
  readonly turns?: boolean
  shape(part: PlacedPart): Shape | null
  spinStepsPerCircle?(part: PlacedPart): number
  region?(part: PlacedPart): Shape | null
  initialState(): State
  onStep?(part: PlacedPart, state: State, world: PartWorld): void
  onMarbleInside?(part: PlacedPart, state: State, marble: MarbleHandle, world: PartWorld): void
  onHit?(part: PlacedPart, state: State, hit: Hit, world: PartWorld): void
  onBroke?(part: PlacedPart, state: State, hit: Hit, world: PartWorld): void
}

export function definePartKind<State extends PartState>(kind: PartKind<State>): PartKind {
  return kind
}
