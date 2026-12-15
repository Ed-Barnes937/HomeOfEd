export const ARENA = { width: 120, height: 72 } as const

export const STEPS_PER_SECOND = 60

export const TURNS_PER_CIRCLE = 24

export const MARBLE_RADIUS = 0.6

export const SHOT_RADIUS = 0.4

export const ENGINE_CAPS = { marbles: 300, shots: 1500, parts: 500 } as const

export type Caps = { readonly [K in keyof typeof ENGINE_CAPS]: number }

export interface Point {
  readonly x: number
  readonly y: number
}

export function angleOfTurn(turn: number): number {
  return turn * ((2 * Math.PI) / TURNS_PER_CIRCLE)
}
