import { ARENA, type Point, SHOT_RADIUS } from './arena.ts'
import { type FingerprintHasher } from './fingerprint.ts'
import { type ShotView } from './output.ts'
import { type Obstacle, type ShotGrid } from './shotGrid.ts'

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

export interface ShotInFlight {
  readonly id: number
  readonly side: number
  readonly value: number
}

export interface ShotTargets {
  passes(shot: ShotInFlight, obstacle: Obstacle): boolean
  strike(shot: ShotInFlight, obstacle: Obstacle): number
}

interface Shot extends ShotInFlight {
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
  readonly #targets: ShotTargets
  #shots: Shot[] = []
  #nextId = 1

  constructor(rules: ShotRules, grid: ShotGrid, targets: ShotTargets) {
    this.#rules = rules
    this.#grid = grid
    this.#targets = targets
  }

  get count(): number {
    return this.#shots.length
  }

  step(): void {
    this.#shots = this.#shots.filter((shot) => {
      this.#fly(shot)
      shot.age++
      return shot.value > 0 && inArena(shot) && shot.age < this.#rules.flightSteps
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
      const contact = this.#grid.firstContact(shot, motion, (obstacle) =>
        this.#targets.passes(shot, obstacle),
      )
      if (!contact) {
        shot.x += motion.x
        shot.y += motion.y
        return
      }
      shot.x += motion.x * contact.fraction
      shot.y += motion.y * contact.fraction
      left *= 1 - contact.fraction
      if (contact.obstacle.target) {
        shot.value -= this.#targets.strike(shot, contact.obstacle)
        if (shot.value <= 0) return
        continue
      }
      const { normal } = contact
      const into = shot.vx * normal.x + shot.vy * normal.y
      shot.vx -= 2 * into * normal.x
      shot.vy -= 2 * into * normal.y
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
