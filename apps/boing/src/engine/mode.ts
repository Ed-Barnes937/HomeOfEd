import { type Point } from './arena.ts'
import { type EngineRules } from './engine.ts'

export type ModeState = Record<string, number>

export interface Mode {
  readonly parts: readonly string[]
  readonly limitsPerSide: Readonly<Record<string, number>>
  readonly rules: EngineRules
  readonly sides: number
  readonly state: ModeState
  sideOf(at: Point): number
  isOut(side: number): boolean
  ranking(): readonly number[]
}
