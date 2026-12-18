import { type Point } from './arena.ts'

export type MarbleMomentKind =
  'marbleReleased' | 'marbleLost' | 'marbleFaded' | 'marbleCollected' | 'marbleDoubled'

export interface MarbleMoment {
  readonly step: number
  readonly kind: MarbleMomentKind
  readonly side: number
  readonly at: Point
  readonly marble: number
  readonly value: number
  readonly dropper: number
}

export interface CannonFiredMoment {
  readonly step: number
  readonly kind: 'cannonFired'
  readonly side: number
  readonly at: Point
  readonly value: number
  readonly cannon: number
  readonly shot: number
}

export type PartMomentKind = 'blockCracked' | 'blockBroke' | 'coreCracked' | 'coreBroke'

export interface PartMoment {
  readonly step: number
  readonly kind: PartMomentKind
  readonly side: number
  readonly at: Point
  readonly part: number
  readonly shot: number
  readonly damage: number
  readonly health: number
}

export interface ShotsMetMoment {
  readonly step: number
  readonly kind: 'shotsMet'
  readonly side: number
  readonly at: Point
  readonly shot: number
  readonly value: number
  readonly other: number
  readonly otherValue: number
}

export interface MatchWonMoment {
  readonly step: number
  readonly kind: 'matchWon'
  readonly side: number
  readonly at: Point
}

export interface BumperBoingMoment {
  readonly step: number
  readonly kind: 'bumperBoing'
  readonly side: number
  readonly at: Point
  readonly part: number
  readonly marble: number
}

export type Moment =
  | MarbleMoment
  | CannonFiredMoment
  | PartMoment
  | ShotsMetMoment
  | MatchWonMoment
  | BumperBoingMoment

export type MomentKind = Moment['kind']

const EVERY_MOMENT: Readonly<Record<MomentKind, true>> = {
  marbleReleased: true,
  marbleLost: true,
  marbleFaded: true,
  marbleCollected: true,
  marbleDoubled: true,
  cannonFired: true,
  shotsMet: true,
  blockCracked: true,
  blockBroke: true,
  coreCracked: true,
  coreBroke: true,
  matchWon: true,
  bumperBoing: true,
}

export const MOMENT_KINDS = Object.keys(EVERY_MOMENT) as readonly MomentKind[]

export interface PartView {
  readonly id: number
  readonly kind: string
  readonly side: number
  readonly x: number
  readonly y: number
  readonly angle: number
  readonly size: number
  readonly setting: Readonly<Record<string, number | boolean>>
  readonly turned?: number
  readonly damage?: number
  readonly health?: number
}

export interface MarbleView {
  readonly id: number
  readonly value: number
  readonly side: number
  readonly dropper: number
  readonly x: number
  readonly y: number
}

export interface QueuedView {
  readonly dropper: number
  readonly value: number
  readonly by: number
  readonly side: number
  readonly queuedAt: number
}

export interface CannonView {
  readonly id: number
  readonly side: number
  readonly angle: number
}

export interface ShotView {
  readonly id: number
  readonly side: number
  readonly cannon: number
  readonly value: number
  readonly x: number
  readonly y: number
}

export interface Snapshot {
  readonly step: number
  readonly pools: readonly number[]
  readonly queued: readonly QueuedView[]
  readonly parts: readonly PartView[]
  readonly marbles: readonly MarbleView[]
  readonly cannons: readonly CannonView[]
  readonly shots: readonly ShotView[]
}
