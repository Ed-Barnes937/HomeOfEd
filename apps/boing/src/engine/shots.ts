import { ARENA, type Point, SHOT_RADIUS } from './arena.ts'
import { type FingerprintHasher } from './fingerprint.ts'
import { type ShotView } from './output.ts'

export interface ShotRules {
  readonly speed: number
  readonly flightSteps: number
}

export interface Launch {
  readonly from: Point
  readonly aim: Point
  readonly value: number
  readonly side: number
  readonly cannon: number
}

interface Shot {
  readonly id: number
  readonly side: number
  readonly cannon: number
  value: number
  x: number
  y: number
  vx: number
  vy: number
  age: number
}

export class ShotField {
  readonly #rules: ShotRules
  #shots: Shot[] = []
  #nextId = 1

  constructor(rules: ShotRules) {
    this.#rules = rules
  }

  get count(): number {
    return this.#shots.length
  }

  step(): void {
    this.#shots = this.#shots.filter((shot) => {
      shot.x += shot.vx
      shot.y += shot.vy
      shot.age++
      return inArena(shot) && shot.age < this.#rules.flightSteps
    })
  }

  launch({ from, aim, value, side, cannon }: Launch): number {
    const id = this.#nextId++
    this.#shots.push({
      id,
      side,
      cannon,
      value,
      x: from.x,
      y: from.y,
      vx: aim.x * this.#rules.speed,
      vy: aim.y * this.#rules.speed,
      age: 0,
    })
    return id
  }

  views(): ShotView[] {
    return this.#shots.map(({ id, side, cannon, value, x, y }) => ({
      id,
      side,
      cannon,
      value,
      x,
      y,
    }))
  }

  hash(hasher: FingerprintHasher): void {
    hasher.word(this.#nextId)
    for (const shot of this.#shots) {
      hasher.word(shot.id).word(shot.side).word(shot.cannon).word(shot.value).word(shot.age)
      hasher.float(shot.x).float(shot.y).float(shot.vx).float(shot.vy)
    }
  }
}

function inArena({ x, y }: Point): boolean {
  return (
    x >= -SHOT_RADIUS &&
    x <= ARENA.width + SHOT_RADIUS &&
    y >= -SHOT_RADIUS &&
    y <= ARENA.height + SHOT_RADIUS
  )
}
