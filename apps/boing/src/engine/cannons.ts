import { type Point } from './arena.ts'
import { AIM_STEPS_PER_TURN, angleOfAimStep, directionOfAimStep } from './directions.ts'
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

const SWEEP_AIM_STEPS = [0, 1, 2, 1, 0, -1, -2, -1] as const

export interface PlacedCannon {
  readonly placed: PlacedPart
  readonly side: number
  readonly spec: CannonSpec
}

export interface Firing {
  readonly cannon: PlacedPart
  readonly side: number
  readonly aim: Point
  readonly value: number
}

interface LiveCannon extends PlacedCannon {
  sweep: number
}

interface SideBattery {
  readonly cannons: LiveCannon[]
  next: number
  stepsToBeat: number
}

export class Cannons {
  readonly #batteries: readonly SideBattery[]
  readonly #beatSteps: number

  constructor(cannons: readonly PlacedCannon[], sides: number, beatSteps: number) {
    this.#beatSteps = beatSteps
    this.#batteries = Array.from({ length: sides }, (_, side) => ({
      cannons: cannons.filter((c) => c.side === side).map((c) => ({ ...c, sweep: 0 })),
      next: 0,
      stepsToBeat: 0,
    }))
  }

  fire(pools: number[], launch: (firing: Firing) => boolean): void {
    this.#batteries.forEach((battery, side) => {
      if (battery.stepsToBeat > 0) battery.stepsToBeat--
      const cannon = battery.cannons[battery.next]
      const pool = pools[side] ?? 0
      if (!cannon || battery.stepsToBeat > 0 || pool <= 0) return
      const value = DRAWS[cannon.spec.firingStyle](pool)
      const aim = directionOfAimStep(aimStep(cannon))
      if (!launch({ cannon: cannon.placed, side, aim, value })) return
      pools[side] = pool - value
      cannon.sweep = (cannon.sweep + 1) % SWEEP_AIM_STEPS.length
      battery.next = (battery.next + 1) % battery.cannons.length
      battery.stepsToBeat = this.#beatSteps
    })
  }

  views(): CannonView[] {
    return this.#batteries
      .flatMap((battery) => battery.cannons)
      .sort((a, b) => a.placed.id - b.placed.id)
      .map((cannon) => ({
        id: cannon.placed.id,
        side: cannon.side,
        angle: angleOfAimStep(aimStep(cannon)),
      }))
  }

  hash(hasher: FingerprintHasher): void {
    for (const battery of this.#batteries) {
      hasher.word(battery.next).word(battery.stepsToBeat)
      for (const cannon of battery.cannons) hasher.word(cannon.placed.id).word(cannon.sweep)
    }
  }
}

function aimStep(cannon: LiveCannon): number {
  return cannon.placed.turn * AIM_STEPS_PER_TURN + SWEEP_AIM_STEPS[cannon.sweep]!
}
