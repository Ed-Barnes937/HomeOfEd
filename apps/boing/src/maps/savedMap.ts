import { type BoardMap, type PartKind } from '../engine/index.ts'

export const CURRENT_FORMAT = 2

export const CORE_DESTRUCTION = 'coreDestruction'

export interface SavedMap extends BoardMap {
  readonly format: number
  readonly mode: string
  readonly mirrorLink: boolean
  readonly name?: string
}

export interface MapContext {
  readonly mode: string
  readonly kinds: readonly PartKind[]
}

export type UpgradeStep = (map: Record<string, unknown>) => unknown

export interface Loading {
  readonly current: number
  readonly steps: Readonly<Record<number, UpgradeStep>>
}

export type Unreadable = 'damaged' | 'newer' | 'tooBig'

export type LoadResult =
  | { readonly ok: true; readonly map: SavedMap; readonly upgraded: boolean }
  | { readonly ok: false; readonly reason: Unreadable }
