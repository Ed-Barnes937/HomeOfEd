import { type Point } from './arena.ts'
import { type FingerprintHasher } from './fingerprint.ts'
import { type ShotView } from './output.ts'

export interface ShotRules {
  readonly speed: number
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
