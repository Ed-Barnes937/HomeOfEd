import { type Point } from './arena.ts'

export type MomentKind = 'marbleReleased' | 'marbleLost' | 'marbleFaded'

export interface Moment {
  readonly step: number
  readonly kind: MomentKind
  readonly side: number
  readonly at: Point
  readonly marble: number
}

export interface PartView {
  readonly id: number
  readonly kind: string
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly size: number
}

export interface MarbleView {
  readonly id: number
  readonly value: number
  readonly side: number
  readonly dropper: number
  readonly x: number
  readonly y: number
}

export interface Snapshot {
  readonly step: number
  readonly parts: readonly PartView[]
  readonly marbles: readonly MarbleView[]
}
