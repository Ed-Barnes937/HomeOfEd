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
  isSolid(x: number, y: number): boolean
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
  step(now: number): void
  draw(ctx: CanvasRenderingContext2D, palette: Palette): void
  hits(x: number, y: number): boolean
  poke(x: number, y: number): void
  label(): LabelAnchor
}

export interface Toy {
  create(setup: ToySetup): ToyInstance
}
