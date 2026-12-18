import { angleOfTurn, type Point } from './arena.ts'
import { directionOfTurn, sineWithinQuarter } from './directions.ts'
import { type FingerprintHasher } from './fingerprint.ts'
import { type CannonView } from './output.ts'
import { type PlacedPart } from './partKind.ts'

export type FiringStyle = 'steady'

export interface CannonSpec {
  readonly firingStyle: FiringStyle
}

const SHOT_SIZES = [8, 4, 2, 1] as const

const DRAWS: Readonly<Record<FiringStyle, (pool: number) => number>> = {
  steady: (pool) => SHOT_SIZES.find((size) => size <= pool) ?? 0,
}

export interface PlacedCannon {
  readonly placed: PlacedPart
  readonly side: number
  readonly spec: CannonSpec
}

export interface CannonSwing {
  readonly degreesEachWay: number
  readonly periodSteps: number
}

export interface Firing {
  readonly cannon: PlacedPart
  readonly side: number
  readonly aim: Point
  readonly value: number
}

interface SideBattery {
  readonly cannons: PlacedCannon[]
  next: number
  stepsToBeat: number
}

export class Cannons {
  readonly #batteries: readonly SideBattery[]
  readonly #beatSteps: number
  readonly #swing: CannonSwing

  constructor(
    cannons: readonly PlacedCannon[],
    sides: number,
    beatSteps: number,
    swing: CannonSwing,
  ) {
    this.#beatSteps = beatSteps
    this.#swing = swing
    this.#batteries = Array.from({ length: sides }, (_, side) => ({
      cannons: cannons.filter((c) => c.side === side),
      next: 0,
      stepsToBeat: 0,
    }))
  }

  fire(step: number, pools: number[], launch: (firing: Firing) => boolean): void {
    const swing = swingAt(this.#swing, step)
    this.#batteries.forEach((battery, side) => {
      if (battery.stepsToBeat > 0) battery.stepsToBeat--
      const cannon = battery.cannons[battery.next]
      const pool = pools[side] ?? 0
      if (!cannon || battery.stepsToBeat > 0 || pool <= 0) return
      const value = DRAWS[cannon.spec.firingStyle](pool)
      const aim = swung(directionOfTurn(cannon.placed.turn), swing)
      if (!launch({ cannon: cannon.placed, side, aim, value })) return
      pools[side] = pool - value
      battery.next = (battery.next + 1) % battery.cannons.length
      battery.stepsToBeat = this.#beatSteps
    })
  }

  views(step: number): CannonView[] {
    const swing = swingAt(this.#swing, step)
    return this.#batteries
      .flatMap((battery) => battery.cannons)
      .sort((a, b) => a.placed.id - b.placed.id)
      .map((cannon) => ({
        id: cannon.placed.id,
        side: cannon.side,
        angle: angleOfTurn(cannon.placed.turn) + swing.radians,
      }))
  }

  hash(hasher: FingerprintHasher): void {
    for (const battery of this.#batteries) {
      hasher.word(battery.next).word(battery.stepsToBeat)
      for (const cannon of battery.cannons) hasher.word(cannon.placed.id)
    }
  }
}

interface Swing {
  readonly radians: number
  readonly sin: number
  readonly cos: number
}

const REST_SHARE_AT_AIM = 0.3
const REST_SHARE_AT_EACH_END = 0.1
const SWEEP_SHARE_EACH_WAY = (1 - REST_SHARE_AT_AIM - 2 * REST_SHARE_AT_EACH_END) / 4

function sweepWithRests(phase: number): number {
  const sinceHalf = phase < 0.5 ? phase : phase - 0.5
  const out = sinceHalf - REST_SHARE_AT_AIM / 2
  const back = 0.5 - sinceHalf
  const reach = Math.max(0, Math.min(1, Math.min(out, back) / SWEEP_SHARE_EACH_WAY))
  return phase < 0.5 ? reach : -reach
}

function swingAt({ degreesEachWay, periodSteps }: CannonSwing, step: number): Swing {
  const phase = (step % periodSteps) / periodSteps
  const radians = ((degreesEachWay * Math.PI) / 180) * sweepWithRests(phase)
  const sin = sineWithinQuarter(radians)
  return { radians, sin, cos: Math.sqrt(1 - sin * sin) }
}

function swung(aim: Point, { sin, cos }: Swing): Point {
  return { x: aim.x * cos - aim.y * sin, y: aim.x * sin + aim.y * cos }
}
