import {
  ARENA,
  type Caps,
  type Mode,
  type ModeState,
  type Point,
  type Ranking,
  STEPS_PER_SECOND,
} from '../engine/index.ts'

export interface CoreDestructionRules {
  readonly dropperEverySteps: number
  readonly stillStepsToFade: number
  readonly cannonBeatSteps: number
  readonly cannonSwingDegrees: number
  readonly cannonSwingPeriodSteps: number
  readonly coreHealth: number
  readonly blockHealth: number
  readonly shotFlightSteps: number
  readonly shotSpeed: number
  readonly limitsPerSide: Readonly<Record<string, number>>
  readonly caps?: Partial<Caps>
}

export const STARTING_RULES: CoreDestructionRules = {
  dropperEverySteps: 42,
  stillStepsToFade: 180,
  cannonBeatSteps: 15,
  cannonSwingDegrees: 20,
  cannonSwingPeriodSteps: 4 * STEPS_PER_SECOND,
  coreHealth: 20,
  blockHealth: 3,
  shotFlightSteps: 300,
  shotSpeed: 0.75,
  limitsPerSide: { core: 3, cannon: 4, dropper: 4, collector: 4, doubler: 3 },
}

const SIDES = 2
const CENTRE_LINE = ARENA.width / 2
const ALL_SIDES = Array.from({ length: SIDES }, (_, side) => side)
const STILL_IN = 0
const PARTS = [
  'dropper',
  'collector',
  'doubler',
  'cannon',
  'block',
  'core',
  'peg',
  'wall',
  'spinner',
  'bumper',
] as const

export interface CoreDestruction extends Mode {
  readonly rules: CoreDestructionRules
}

export function coreDestruction(tuning: Partial<CoreDestructionRules> = {}): CoreDestruction {
  const rules = { ...STARTING_RULES, ...tuning }
  const state: ModeState = Object.fromEntries(ALL_SIDES.map((side) => [outAtKey(side), STILL_IN]))
  const outAt = (side: number) => state[outAtKey(side)] ?? STILL_IN
  const isOut = (side: number) => outAt(side) !== STILL_IN
  const sidesIn = () => ALL_SIDES.filter((side) => !isOut(side))
  const isOver = () => sidesIn().length <= 1

  return {
    parts: PARTS,
    settings: (kinds) =>
      Object.fromEntries(
        PARTS.map((name) => [name, kinds.find((kind) => kind.name === name)?.settings ?? {}]),
      ),
    limitsPerSide: rules.limitsPerSide,
    rules,
    sides: SIDES,
    state,
    sideOf: (at: Point) => (at.x < CENTRE_LINE ? 0 : 1),
    onStep(moments, world) {
      if (isOver()) return
      let lastCore: Point | null = null
      for (const moment of moments) {
        if (moment.kind !== 'coreBroke' || isOut(moment.side)) continue
        if (world.standing('core', moment.side) > 0) continue
        state[outAtKey(moment.side)] = moment.step
        world.retire(moment.side)
        lastCore = moment.at
      }
      const [winner, ...others] = sidesIn()
      if (lastCore && winner !== undefined && others.length === 0) {
        world.declareWinner(winner, lastCore)
      }
    },
    isOut,
    isOver,
    ranking: (): Ranking => {
      const standing = (side: number) => (isOut(side) ? outAt(side) : Infinity)
      const places: number[][] = []
      for (const side of [...ALL_SIDES].sort((a, b) => standing(b) - standing(a) || a - b)) {
        const place = places.at(-1)
        if (place && standing(place[0]!) === standing(side)) place.push(side)
        else places.push([side])
      }
      return places
    },
  }
}

function outAtKey(side: number): string {
  return `side${side}OutAt`
}
