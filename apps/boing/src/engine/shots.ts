import { ARENA, type Point, SHOT_RADIUS } from './arena.ts'
import { type FingerprintHasher } from './fingerprint.ts'
import { type ShotView } from './output.ts'
import { type ShotGrid } from './shotGrid.ts'

const MOST_CONTACTS_PER_STEP = 4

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
  readonly #grid: ShotGrid
  #shots: Shot[] = []
  #nextId = 1

  constructor(rules: ShotRules, grid: ShotGrid) {
    this.#rules = rules
    this.#grid = grid
  }

  get count(): number {
    return this.#shots.length
  }

  step(): void {
    this.#shots = this.#shots.filter((shot) => {
      this.#fly(shot)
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

  #fly(shot: Shot): void {
    let left = 1
    for (let contacts = 0; contacts < MOST_CONTACTS_PER_STEP; contacts++) {
      const motion = { x: shot.vx * left, y: shot.vy * left }
      const contact = this.#grid.firstContact(shot, motion)
      if (!contact) {
        shot.x += motion.x
        shot.y += motion.y
        return
      }
      shot.x += motion.x * contact.fraction
      shot.y += motion.y * contact.fraction
      const { normal } = contact
      const into = shot.vx * normal.x + shot.vy * normal.y
      shot.vx -= 2 * into * normal.x
      shot.vy -= 2 * into * normal.y
      left *= 1 - contact.fraction
    }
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
