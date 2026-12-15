import { type Point } from './arena.ts'
import { type EngineRules } from './engine.ts'
import { type Moment } from './output.ts'
import { type PartKind, type PartSettings } from './partKind.ts'

export type ModeState = Record<string, number>

export type Ranking = readonly (readonly number[])[]

export interface ModeWorld {
  standing(kind: string, side: number): number
  retire(side: number): void
  declareWinner(side: number, at: Point): void
}

export interface Mode {
  readonly parts: readonly string[]
  readonly limitsPerSide: Readonly<Record<string, number>>
  readonly rules: EngineRules
  readonly sides: number
  readonly state: ModeState
  settings(kinds: readonly PartKind[]): Readonly<Record<string, PartSettings>>
  sideOf(at: Point): number
  onStep?(moments: readonly Moment[], world: ModeWorld): void
  isOut(side: number): boolean
  isOver(): boolean
  ranking(): Ranking
}
