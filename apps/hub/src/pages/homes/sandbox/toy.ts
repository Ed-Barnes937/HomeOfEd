import type { AppEntry } from '../../appRegistry.ts'
import type { LabelAnchor } from './labelLayout.ts'
import type { WordmarkLayout } from './wordmark.ts'

export interface Slot {
  x: number
  y: number
  size: number
}

export interface Palette {
  dark: boolean
  fg: string
  muted: string
  faint: string
  accent: string
  line: string
  card: string
  bg: string
}

export interface Pointer {
  x: number
  y: number
  inside: boolean
  down: boolean
  grabbed: boolean
  movedAt: number
}

export interface World {
  width: number
  height: number
  phone: boolean
  floorY: number
  wordmark: WordmarkLayout
  cell: number
  columns: number
  rows: number
  solid: Uint8Array
  sand: Uint8Array
  cellAt(x: number, y: number): number
  isSolid(x: number, y: number): boolean
  occupied(x: number, y: number): boolean
  pointer: Pointer
}

export interface ToySetup {
  app: AppEntry
  slot: Slot
  world: World
  reducedMotion: boolean
}

export interface ToyInstance {
  behindWordmark?: boolean
  labelMoves?: boolean
  step(now: number, frames: number): void
  draw(ctx: CanvasRenderingContext2D, palette: Palette): void
  hits(x: number, y: number): boolean
  poke(x: number, y: number): void
  pokeEmpty?(x: number, y: number): void
  pointerDown?(x: number, y: number): void
  pointerMove?(x: number, y: number): void
  pointerUp?(x: number, y: number): void
  resize?(slot: Slot): void
  dispose?(): void
  label(): LabelAnchor
}

export interface Toy {
  create(setup: ToySetup): ToyInstance
}
