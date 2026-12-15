import { ARENA } from '../engine/index.ts'

export interface View {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export const WHOLE_ARENA: View = { x: 0, y: 0, width: ARENA.width, height: ARENA.height }
