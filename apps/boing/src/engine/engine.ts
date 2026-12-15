import { angleOfTurn, ARENA, type Caps, ENGINE_CAPS, MARBLE_RADIUS, type Point } from './arena.ts'
import { FingerprintHasher } from './fingerprint.ts'
import { SeededGenerator } from './generator.ts'
import { type BoardMap } from './map.ts'
import { type Moment, type MomentKind, type Snapshot } from './output.ts'
import {
  type PartKind,
  type PartState,
  type PartWorld,
  type PlacedPart,
} from './partKind.ts'
import { type Body, type BodyState, Physics } from './physics.ts'

const STILL_SPEED_SQUARED = 0.25 * 0.25
const FRESH_MARBLE_VALUE = 1

export interface EngineRules {
  readonly stillStepsToFade: number
  readonly caps?: Partial<Caps>
}

export interface EngineSetup {
  readonly map: BoardMap
  readonly seed: number
  readonly kinds: readonly PartKind[]
  readonly rules: EngineRules
  sideOf(at: Point): number
}

export interface Engine {
  step(): readonly Moment[]
  snapshot(): Snapshot
  fingerprint(): string
  destroy(): void
}

interface LivePart {
  readonly placed: PlacedPart
  readonly kind: PartKind
  readonly state: PartState
  readonly body: Body | null
}

interface Marble {
  readonly id: number
  readonly value: number
  readonly side: number
  readonly dropper: number
  readonly body: Body
  stillSteps: number
  last: BodyState
}

function effectiveCaps(asked: Partial<Caps> = {}): Caps {
  return {
    marbles: Math.min(ENGINE_CAPS.marbles, asked.marbles ?? ENGINE_CAPS.marbles),
    parts: Math.min(ENGINE_CAPS.parts, asked.parts ?? ENGINE_CAPS.parts),
  }
}

export async function createEngine(setup: EngineSetup): Promise<Engine> {
  const caps = effectiveCaps(setup.rules.caps)
  if (setup.map.parts.length > caps.parts) {
    throw new RangeError(`the map has ${setup.map.parts.length} parts; the cap is ${caps.parts}`)
  }
  const kinds = new Map(setup.kinds.map((kind) => [kind.name, kind]))
  for (const part of setup.map.parts) {
    if (!kinds.has(part.kind)) throw new Error(`no part kind called "${part.kind}"`)
  }
  return new MarbleEngine(await Physics.create(), setup, kinds, caps)
}

class MarbleEngine implements Engine {
  readonly #physics: Physics
  readonly #setup: EngineSetup
  readonly #caps: Caps
  readonly #generator: SeededGenerator
  readonly #parts: readonly LivePart[]
  readonly #partWorld: PartWorld
  #marbles: Marble[] = []
  #moments: Moment[] = []
  #step = 0
  #nextMarbleId = 1

  constructor(
    physics: Physics,
    setup: EngineSetup,
    kinds: ReadonlyMap<string, PartKind>,
    caps: Caps,
  ) {
    this.#physics = physics
    this.#setup = setup
    this.#caps = caps
    this.#generator = new SeededGenerator(setup.seed)
    this.#parts = [...setup.map.parts]
      .sort((a, b) => a.id - b.id)
      .map((part) => {
        const kind = kinds.get(part.kind)!
        const placed: PlacedPart = {
          id: part.id,
          kind: part.kind,
          at: { x: part.x, y: part.y },
          turn: part.turn,
          size: part.size,
        }
        const shape = kind.layer === 'marble' ? kind.shape(placed) : null
        const body = shape ? physics.addPart(placed.at, angleOfTurn(placed.turn), shape) : null
        return { placed, kind, state: kind.initialState(), body }
      })
    this.#partWorld = this.#makePartWorld()
  }

  step(): readonly Moment[] {
    this.#step++
    this.#moments = []
    for (const part of this.#parts) part.kind.onStep?.(part.placed, part.state, this.#partWorld)
    this.#physics.step()
    this.#keepHouse()
    return this.#moments
  }

  snapshot(): Snapshot {
    return {
      step: this.#step,
      parts: this.#parts.map(({ placed }) => ({
        id: placed.id,
        kind: placed.kind,
        x: placed.at.x,
        y: placed.at.y,
        angle: angleOfTurn(placed.turn),
        size: placed.size,
      })),
      marbles: this.#marbles.map((marble) => ({
        id: marble.id,
        value: marble.value,
        side: marble.side,
        dropper: marble.dropper,
        x: marble.last.x,
        y: marble.last.y,
      })),
    }
  }

  fingerprint(): string {
    const hasher = new FingerprintHasher()
      .word(this.#step)
      .word(this.#generator.state)
      .word(this.#nextMarbleId)
    for (const part of this.#parts) {
      hasher.word(part.placed.id)
      for (const value of Object.values(part.state)) hasher.float(value)
      if (part.body) this.#hashBody(hasher, this.#physics.read(part.body))
    }
    for (const marble of this.#marbles) {
      hasher.word(marble.id).word(marble.value).word(marble.side).word(marble.dropper)
      hasher.word(marble.stillSteps)
      this.#hashBody(hasher, this.#physics.read(marble.body))
    }
    return hasher.bigint(this.#physics.stateHash()).digest()
  }

  destroy(): void {
    this.#physics.destroy()
  }

  #makePartWorld(): PartWorld {
    const engine = this
    return {
      get step() {
        return engine.#step
      },
      nextFraction: () => this.#generator.nextFraction(),
      releaseMarble: (from, sideways) => this.#releaseMarble(from, sideways),
    }
  }

  #releaseMarble(from: PlacedPart, sideways: number): boolean {
    if (this.#marbles.length >= this.#caps.marbles) return false
    const body = this.#physics.addMarble(from.at, { x: sideways, y: 0 })
    const marble: Marble = {
      id: this.#nextMarbleId++,
      value: FRESH_MARBLE_VALUE,
      side: this.#setup.sideOf(from.at),
      dropper: from.id,
      body,
      stillSteps: 0,
      last: this.#physics.read(body),
    }
    this.#marbles.push(marble)
    this.#emit('marbleReleased', marble, from.at)
    return true
  }

  #keepHouse(): void {
    const kept: Marble[] = []
    for (const marble of this.#marbles) {
      const state = this.#physics.read(marble.body)
      marble.last = state
      const at = { x: state.x, y: state.y }
      if (state.y > ARENA.height + MARBLE_RADIUS) {
        this.#physics.remove(marble.body)
        this.#emit('marbleLost', marble, at)
        continue
      }
      const still = state.vx * state.vx + state.vy * state.vy < STILL_SPEED_SQUARED
      marble.stillSteps = still ? marble.stillSteps + 1 : 0
      if (marble.stillSteps >= this.#setup.rules.stillStepsToFade) {
        this.#physics.remove(marble.body)
        this.#emit('marbleFaded', marble, at)
        continue
      }
      kept.push(marble)
    }
    this.#marbles = kept
  }

  #emit(kind: MomentKind, marble: Marble, at: Point): void {
    this.#moments.push({ step: this.#step, kind, side: marble.side, at, marble: marble.id })
  }

  #hashBody(hasher: FingerprintHasher, state: BodyState): void {
    hasher.float(state.x).float(state.y).float(state.vx).float(state.vy)
    hasher.float(state.cos).float(state.sin).float(state.spin)
  }
}
