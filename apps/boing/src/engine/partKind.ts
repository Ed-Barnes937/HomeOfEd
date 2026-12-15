import { type Point } from './arena.ts'

export type Layer = 'marble' | 'shot'

export type Shape =
  | { readonly type: 'circle'; readonly radius: number }
  | { readonly type: 'box'; readonly halfLength: number; readonly halfThickness: number }

export type PartState = Record<string, number>

export interface PlacedPart {
  readonly id: number
  readonly kind: string
  readonly at: Point
  readonly turn: number
  readonly size: number
}

export interface PartWorld {
  readonly step: number
  nextFraction(): number
  releaseMarble(from: PlacedPart, sideways: number): boolean
}

export interface PartKind<State extends PartState = PartState> {
  readonly name: string
  readonly layer: Layer
  shape(part: PlacedPart): Shape | null
  initialState(): State
  onStep?(part: PlacedPart, state: State, world: PartWorld): void
}

export function definePartKind<State extends PartState>(kind: PartKind<State>): PartKind {
  return kind as unknown as PartKind
}
