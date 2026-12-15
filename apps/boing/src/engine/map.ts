export interface MapPart {
  readonly id: number
  readonly kind: string
  readonly x: number
  readonly y: number
  readonly turn: number
  readonly size: number
}

export interface BoardMap {
  readonly parts: readonly MapPart[]
}
