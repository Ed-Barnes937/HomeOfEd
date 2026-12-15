import { ARENA, type Caps, type Mode, type Point } from '../engine/index.ts'

export interface CoreDestructionRules {
  readonly dropperEverySteps: number
  readonly stillStepsToFade: number
  readonly cannonBeatSteps: number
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
  coreHealth: 20,
  blockHealth: 3,
  shotFlightSteps: 300,
  shotSpeed: 0.75,
  limitsPerSide: { core: 3, cannon: 4, dropper: 4, collector: 4, doubler: 3 },
}

const SIDES = 2
const CENTRE_LINE = ARENA.width / 2

export interface CoreDestruction extends Mode {
  readonly rules: CoreDestructionRules
}

export function coreDestruction(tuning: Partial<CoreDestructionRules> = {}): CoreDestruction {
  const rules = { ...STARTING_RULES, ...tuning }
  return {
    parts: ['dropper', 'collector', 'doubler', 'cannon', 'block', 'core', 'peg', 'wall'],
    limitsPerSide: rules.limitsPerSide,
    rules,
    sides: SIDES,
    state: {},
    sideOf: (at: Point) => (at.x < CENTRE_LINE ? 0 : 1),
    isOut: () => false,
    ranking: () => [],
  }
}
