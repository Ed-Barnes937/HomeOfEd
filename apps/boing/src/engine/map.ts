export interface MapPart {
  readonly id: number
  readonly kind: string
  readonly x: number
  readonly y: number
  readonly turn: number
  readonly size: number
  readonly setting?: Readonly<Record<string, number | boolean>>
  readonly twin?: number
}

export interface BoardMap {
  readonly parts: readonly MapPart[]
}
