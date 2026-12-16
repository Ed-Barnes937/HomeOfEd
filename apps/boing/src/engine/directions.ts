import { type Point, TURNS_PER_CIRCLE } from './arena.ts'

const AIM_STEPS_PER_TURN = 4

const AIM_STEPS_PER_CIRCLE = TURNS_PER_CIRCLE * AIM_STEPS_PER_TURN
const AIM_STEPS_PER_QUARTER = AIM_STEPS_PER_CIRCLE / 4

const COS_15 = (Math.sqrt(6) + Math.sqrt(2)) / 4
const COS_7_5 = Math.sqrt((1 + COS_15) / 2)
const COS_AIM_STEP = Math.sqrt((1 + COS_7_5) / 2)
const SIN_AIM_STEP = Math.sqrt((1 - COS_7_5) / 2)

function buildDirections(): readonly Point[] {
  const quarter: Point[] = []
  let x = 1
  let y = 0
  for (let step = 0; step < AIM_STEPS_PER_QUARTER; step++) {
    quarter.push({ x, y })
    ;[x, y] = [x * COS_AIM_STEP - y * SIN_AIM_STEP, x * SIN_AIM_STEP + y * COS_AIM_STEP]
  }
  return [
    ...quarter,
    ...quarter.map((d) => ({ x: -d.y, y: d.x })),
    ...quarter.map((d) => ({ x: -d.x, y: -d.y })),
    ...quarter.map((d) => ({ x: d.y, y: -d.x })),
  ]
}

const DIRECTIONS = buildDirections()

function directionOfAimStep(aimStep: number): Point {
  const wrapped = ((aimStep % AIM_STEPS_PER_CIRCLE) + AIM_STEPS_PER_CIRCLE) % AIM_STEPS_PER_CIRCLE
  return DIRECTIONS[wrapped]!
}

export function directionOfTurn(turn: number): Point {
  return directionOfAimStep(turn * AIM_STEPS_PER_TURN)
}

const SINE_TERMS = 12

export function sineWithinQuarter(radians: number): number {
  let term = radians
  let sum = radians
  for (let n = 1; n < SINE_TERMS; n++) {
    term *= (-radians * radians) / (2 * n * (2 * n + 1))
    sum += term
  }
  return sum
}

export function sineOfCircleFraction(fraction: number): number {
  const half = fraction < 0.5 ? fraction : fraction - 0.5
  const quarter = half <= 0.25 ? half : 0.5 - half
  const sine = sineWithinQuarter(2 * Math.PI * quarter)
  return fraction < 0.5 ? sine : -sine
}
