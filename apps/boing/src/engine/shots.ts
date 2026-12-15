import { ARENA, type Point, SHOT_RADIUS } from './arena.ts'
import { type FingerprintHasher } from './fingerprint.ts'
import { type ShotView } from './output.ts'
import { type Obstacle, type ShotGrid } from './shotGrid.ts'
import { findMeetings, type Path, type Piece } from './shotMeetings.ts'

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

export interface ShotsMet {
  readonly at: Point
  readonly winner: ShotInFlight
  readonly loser: ShotInFlight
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

  step(): ShotsMet[] {
    const flown = this.#shots
      .map((shot) => ({ shot, side: shot.side, pieces: this.#fly(shot) }))
      .filter(({ shot }) => shot.value > 0)
    const met = this.#meet(flown)
    this.#shots = this.#shots.filter((shot) => {
      shot.age++
      return shot.value > 0 && inArena(shot) && shot.age < this.#rules.flightSteps
    })
    return met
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

  #fly(shot: Shot): Piece[] {
    const pieces: Piece[] = []
    let time = 0
    const moveTo = (fraction: number, x: number, y: number) => {
      const start = { x: shot.x, y: shot.y }
      const to = time + (1 - time) * fraction
      pieces.push({ from: time, to, start, end: { x, y } })
      shot.x = x
      shot.y = y
      time = to
    }
    for (let contacts = 0; contacts < MOST_CONTACTS_PER_STEP; contacts++) {
      const left = 1 - time
      const motion = { x: shot.vx * left, y: shot.vy * left }
      const contact = this.#grid.firstContact(shot, motion, (obstacle) =>
        this.#targets.passes(shot, obstacle),
      )
      if (!contact) {
        moveTo(1, shot.x + motion.x, shot.y + motion.y)
        return pieces
      }
      moveTo(
        contact.fraction,
        shot.x + motion.x * contact.fraction,
        shot.y + motion.y * contact.fraction,
      )
      if (contact.obstacle.target) {
        shot.value -= this.#targets.strike(shot, contact.obstacle)
        if (shot.value <= 0) return pieces
        continue
      }
      const { normal } = contact
      const into = shot.vx * normal.x + shot.vy * normal.y
      shot.vx -= 2 * into * normal.x
      shot.vy -= 2 * into * normal.y
    }
    moveTo(1, shot.x, shot.y)
    return pieces
  }

  #meet(flown: readonly (Path & { readonly shot: Shot })[]): ShotsMet[] {
    const met: ShotsMet[] = []
    for (const { first, second, at } of findMeetings(flown)) {
      const a = flown[first]!.shot
      const b = flown[second]!.shot
      if (a.value <= 0 || b.value <= 0) continue
      const [winner, loser] = b.value > a.value ? [b, a] : [a, b]
      met.push({ at, winner: { ...winner }, loser: { ...loser } })
      winner.value -= loser.value
      loser.value = 0
    }
    return met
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
