import {
  angleOfTurn,
  ARENA,
  type Caps,
  ENGINE_CAPS,
  MARBLE_RADIUS,
  type Point,
  STEPS_PER_SECOND,
} from './arena.ts'
import { Cannons, type Firing } from './cannons.ts'
import { directionOfTurn } from './directions.ts'
import { FingerprintHasher } from './fingerprint.ts'
import { SeededGenerator } from './generator.ts'
import { type BoardMap } from './map.ts'
import { type Mode, type ModeWorld } from './mode.ts'
import { type MarbleMomentKind, type Moment, type PartMomentKind, type Snapshot } from './output.ts'
import {
  type Hit,
  type MarbleHandle,
  type PartKind,
  type PartSettings,
  type PartState,
  type PartWorld,
  type PlacedPart,
  type Shape,
} from './partKind.ts'
import { type Body, type BodyState, Physics } from './physics.ts'
import { type Obstacle, ShotGrid } from './shotGrid.ts'
import { ShotField, type ShotInFlight, type ShotTargets } from './shots.ts'

const STILL_SPEED_SQUARED = 0.25 * 0.25
const FRESH_MARBLE_VALUE = 1
const HIGHEST_MARBLE_VALUE = 8
const TWO_PI = 2 * Math.PI

export interface EngineRules {
  readonly stillStepsToFade: number
  readonly cannonBeatSteps: number
  readonly cannonSwingDegrees: number
  readonly cannonSwingPeriodSteps: number
  readonly shotSpeed: number
  readonly shotFlightSteps: number
  readonly caps?: Partial<Caps>
}

export interface EngineSetup {
  readonly map: BoardMap
  readonly seed: number
  readonly kinds: readonly PartKind[]
  readonly mode: Mode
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
  readonly anchor: Body | null
  readonly region: Shape | null
  readonly side: number
  readonly radiansPerStep: number
  turned: number
  damage: number
}

interface Marble extends MarbleHandle {
  readonly body: Body
  stillSteps: number
  last: BodyState
  gone: boolean
}

interface QueuedMarble {
  readonly id: number
  readonly value: number
  readonly side: number
  readonly dropper: number
  readonly by: number
  readonly queuedAt: number
}

export function effectiveCaps(asked: Partial<Caps> = {}): Caps {
  return {
    marbles: Math.min(ENGINE_CAPS.marbles, asked.marbles ?? ENGINE_CAPS.marbles),
    shots: Math.min(ENGINE_CAPS.shots, asked.shots ?? ENGINE_CAPS.shots),
    parts: Math.min(ENGINE_CAPS.parts, asked.parts ?? ENGINE_CAPS.parts),
  }
}

export async function createEngine(setup: EngineSetup): Promise<Engine> {
  const caps = effectiveCaps(setup.mode.rules.caps)
  if (setup.map.parts.length > caps.parts) {
    throw new RangeError(`the map has ${setup.map.parts.length} parts; the cap is ${caps.parts}`)
  }
  const kinds = new Map(setup.kinds.map((kind) => [kind.name, kind]))
  for (const part of setup.map.parts) {
    if (!kinds.has(part.kind)) throw new Error(`no part kind called "${part.kind}"`)
  }
  return new MarbleEngine(await Physics.create(), setup, kinds, caps)
}

function resolveSettings(declared: PartSettings = {}, asked: PartSettings = {}): PartSettings {
  return Object.fromEntries(
    Object.entries(declared).map(([name, fallback]) => {
      const value = asked[name]
      return [name, value !== undefined && typeof value === typeof fallback ? value : fallback]
    }),
  )
}

function shotLayerObstacle({ placed, kind }: LivePart): Obstacle[] {
  const bounces = placed.setting.stopsShots === true
  const target = !bounces && kind.health !== undefined
  const shape = bounces || target ? kind.shape(placed) : null
  return shape
    ? [{ part: placed.id, at: placed.at, axis: directionOfTurn(placed.turn), shape, target }]
    : []
}

class MarbleEngine implements Engine {
  readonly #physics: Physics
  readonly #setup: EngineSetup
  readonly #caps: Caps
  readonly #generator: SeededGenerator
  readonly #parts: readonly LivePart[]
  readonly #partsById: ReadonlyMap<number, LivePart>
  readonly #partWorld: PartWorld
  readonly #pools: number[]
  readonly #retired: boolean[]
  readonly #modeWorld: ModeWorld
  readonly #cannons: Cannons
  readonly #shots: ShotField
  #queued: QueuedMarble[] = []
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
    this.#pools = Array.from({ length: setup.mode.sides }, () => 0)
    this.#retired = Array.from({ length: setup.mode.sides }, () => false)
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
          setting: resolveSettings(kind.settings, part.setting),
        }
        const stepsPerCircle = kind.spinStepsPerCircle?.(placed) ?? 0
        const radiansPerStep = stepsPerCircle === 0 ? 0 : TWO_PI / stepsPerCircle
        const shape = kind.layer === 'marble' ? kind.shape(placed) : null
        const body = shape
          ? physics.addPart(
              placed.at,
              angleOfTurn(placed.turn),
              shape,
              radiansPerStep * STEPS_PER_SECOND,
            )
          : null
        const region = kind.region?.(placed) ?? null
        const anchor = region ? physics.addAnchor(placed.at, angleOfTurn(placed.turn)) : null
        const side = setup.mode.sideOf(placed.at)
        return {
          placed,
          kind,
          state: kind.initialState(),
          body,
          anchor,
          region,
          side,
          radiansPerStep,
          turned: 0,
          damage: 0,
        }
      })
    this.#partsById = new Map(this.#parts.map((part) => [part.placed.id, part]))
    this.#partWorld = this.#makePartWorld()
    this.#modeWorld = this.#makeModeWorld()
    const { rules } = setup.mode
    this.#cannons = new Cannons(
      this.#parts.flatMap(({ placed, kind }) =>
        kind.cannon ? [{ placed, side: setup.mode.sideOf(placed.at), spec: kind.cannon }] : [],
      ),
      setup.mode.sides,
      rules.cannonBeatSteps,
      { degreesEachWay: rules.cannonSwingDegrees, periodSteps: rules.cannonSwingPeriodSteps },
    )
    this.#shots = new ShotField(
      { speed: rules.shotSpeed, flightSteps: rules.shotFlightSteps },
      new ShotGrid(this.#parts.flatMap(shotLayerObstacle)),
      this.#makeShotTargets(),
    )
  }

  step(): readonly Moment[] {
    this.#step++
    this.#moments = []
    for (const part of this.#parts) {
      part.turned += part.radiansPerStep
      part.kind.onStep?.(part.placed, part.state, this.#partWorld)
    }
    this.#physics.step()
    this.#keepHouse()
    for (const { at, winner, loser } of this.#shots.step()) {
      this.#moments.push({
        step: this.#step,
        kind: 'shotsMet',
        side: winner.side,
        at,
        shot: winner.id,
        value: winner.value,
        other: loser.id,
        otherValue: loser.value,
      })
    }
    this.#cannons.fire(this.#step, this.#pools, (firing) => this.#launch(firing))
    this.#setup.mode.onStep?.(this.#moments, this.#modeWorld)
    return this.#moments
  }

  snapshot(): Snapshot {
    return {
      step: this.#step,
      pools: [...this.#pools],
      queued: this.#queued.map(({ dropper, value, by, side, queuedAt }) => ({
        dropper,
        value,
        by,
        side,
        queuedAt,
      })),
      parts: this.#parts.map(({ placed, kind, side, damage, radiansPerStep, turned }) => ({
        id: placed.id,
        kind: placed.kind,
        side,
        x: placed.at.x,
        y: placed.at.y,
        angle: angleOfTurn(placed.turn),
        size: placed.size,
        setting: placed.setting,
        ...(radiansPerStep === 0 ? {} : { turned }),
        ...(kind.health === undefined ? {} : { damage, health: kind.health }),
      })),
      marbles: this.#marbles.map((marble) => ({
        id: marble.id,
        value: marble.value,
        side: marble.side,
        dropper: marble.dropper,
        x: marble.last.x,
        y: marble.last.y,
      })),
      cannons: this.#cannons.views(this.#step),
      shots: this.#shots.views(),
    }
  }

  fingerprint(): string {
    const hasher = new FingerprintHasher()
      .word(this.#step)
      .word(this.#generator.state)
      .word(this.#nextMarbleId)
    for (const pool of this.#pools) hasher.word(pool)
    for (const retired of this.#retired) hasher.word(retired ? 1 : 0)
    for (const queued of this.#queued) {
      hasher.word(queued.id).word(queued.value).word(queued.side).word(queued.dropper)
      hasher.word(queued.by).word(queued.queuedAt)
    }
    for (const value of Object.values(this.#setup.mode.state)) hasher.float(value)
    for (const part of this.#parts) {
      hasher.word(part.placed.id).word(part.damage)
      for (const value of Object.values(part.state)) hasher.float(value)
      if (part.body) this.#hashBody(hasher, this.#physics.read(part.body))
    }
    for (const marble of this.#marbles) {
      hasher.word(marble.id).word(marble.value).word(marble.side).word(marble.dropper)
      hasher.word(marble.stillSteps)
      this.#hashBody(hasher, this.#physics.read(marble.body))
    }
    this.#cannons.hash(hasher)
    this.#shots.hash(hasher)
    return hasher.bigint(this.#physics.stateHash()).digest()
  }

  destroy(): void {
    this.#physics.destroy()
  }

  #makePartWorld(): PartWorld {
    return {
      nextFraction: () => this.#generator.nextFraction(),
      releaseMarble: (from, sideways) => this.#releaseMarble(from, sideways),
      collect: (marble, by) => this.#collect(this.#liveMarble(marble), by),
      sendBack: (marble, by) => this.#sendBack(this.#liveMarble(marble), by),
      announce: (kind, part, hit) => this.#announce(kind, part, hit),
      push: (marble, from, speed) => this.#push(this.#liveMarble(marble), from, speed),
      boing: (part, marble) => this.#boing(part, this.#liveMarble(marble)),
    }
  }

  #makeModeWorld(): ModeWorld {
    return {
      standing: (kind, side) =>
        this.#parts.filter(
          (part) => part.placed.kind === kind && part.side === side && !isBroken(part),
        ).length,
      retire: (side) => {
        this.#retired[side] = true
      },
      declareWinner: (side, at) => {
        this.#moments.push({ step: this.#step, kind: 'matchWon', side, at })
      },
    }
  }

  #makeShotTargets(): ShotTargets {
    return {
      passes: (shot, obstacle) => {
        const part = this.#partsById.get(obstacle.part)!
        return obstacle.target && (part.side === shot.side || isBroken(part))
      },
      strike: (shot, obstacle) => this.#strike(shot, this.#partsById.get(obstacle.part)!),
    }
  }

  #strike(shot: ShotInFlight, part: LivePart): number {
    const health = part.kind.health ?? 0
    const damage = Math.min(shot.value, health - part.damage)
    part.damage += damage
    const hit: Hit = { shot: shot.id, damage: part.damage, health }
    if (isBroken(part)) part.kind.onBroke?.(part.placed, part.state, hit, this.#partWorld)
    else part.kind.onHit?.(part.placed, part.state, hit, this.#partWorld)
    return damage
  }

  #announce(kind: PartMomentKind, placed: PlacedPart, hit: Hit): void {
    this.#moments.push({
      step: this.#step,
      kind,
      side: this.#partsById.get(placed.id)!.side,
      at: placed.at,
      part: placed.id,
      shot: hit.shot,
      damage: hit.damage,
      health: hit.health,
    })
  }

  #push(marble: Marble, from: PlacedPart, speed: number): void {
    const dx = marble.last.x - from.at.x
    const dy = marble.last.y - from.at.y
    const distance = Math.sqrt(dx * dx + dy * dy)
    const away = distance === 0 ? { x: 0, y: -1 } : { x: dx / distance, y: dy / distance }
    this.#physics.kick(marble.body, { x: away.x * speed, y: away.y * speed })
  }

  #boing(placed: PlacedPart, marble: Marble): void {
    this.#moments.push({
      step: this.#step,
      kind: 'bumperBoing',
      side: this.#partsById.get(placed.id)!.side,
      at: placed.at,
      part: placed.id,
      marble: marble.id,
    })
  }

  #releaseMarble(from: PlacedPart, sideways: number): boolean {
    if (this.#marbles.length >= this.#caps.marbles) return false
    const body = this.#physics.addMarble(from.at, { x: sideways, y: 0 })
    const returning = this.#takeQueued(from.id)
    const marble: Marble = {
      id: returning?.id ?? this.#nextMarbleId++,
      value: returning?.value ?? FRESH_MARBLE_VALUE,
      side: returning?.side ?? this.#setup.mode.sideOf(from.at),
      dropper: from.id,
      body,
      stillSteps: 0,
      last: this.#physics.read(body),
      gone: false,
    }
    this.#marbles.push(marble)
    this.#emit('marbleReleased', marble, from.at)
    return true
  }

  #launch({ cannon, side, aim, value }: Firing): boolean {
    if (this.#retired[side] || this.#shots.count >= this.#caps.shots) return false
    const shot = this.#shots.launch({ from: cannon.at, aim, value, side, cannon: cannon.id })
    this.#moments.push({
      step: this.#step,
      kind: 'cannonFired',
      side,
      at: cannon.at,
      value,
      cannon: cannon.id,
      shot,
    })
    return true
  }

  #takeQueued(dropper: number): QueuedMarble | undefined {
    const index = this.#queued.findIndex((queued) => queued.dropper === dropper)
    return index < 0 ? undefined : this.#queued.splice(index, 1)[0]
  }

  #liveMarble(handle: MarbleHandle): Marble {
    const marble = this.#marbles.find((candidate) => candidate.id === handle.id)
    if (!marble || marble.gone) throw new Error(`marble ${handle.id} is not in play`)
    return marble
  }

  #collect(marble: Marble, by: PlacedPart): void {
    const side = this.#partsById.get(by.id)!.side
    this.#pools[side] = (this.#pools[side] ?? 0) + marble.value
    this.#takeOut(marble, 'marbleCollected', by.at, marble.value, side)
  }

  #sendBack(marble: Marble, by: PlacedPart): void {
    const value = Math.min(marble.value * 2, HIGHEST_MARBLE_VALUE)
    this.#queued.push({
      id: marble.id,
      value,
      side: marble.side,
      dropper: marble.dropper,
      by: by.id,
      queuedAt: this.#step,
    })
    this.#takeOut(marble, 'marbleDoubled', by.at, value)
  }

  #takeOut(
    marble: Marble,
    kind: MarbleMomentKind,
    at: Point,
    value = marble.value,
    side = marble.side,
  ): void {
    this.#physics.remove(marble.body)
    marble.gone = true
    this.#emit(kind, marble, at, value, side)
  }

  #servedByAPart(marble: Marble): boolean {
    const at = { x: marble.last.x, y: marble.last.y }
    for (const part of this.#parts) {
      if (!part.anchor || !part.region || !this.#physics.contains(part.anchor, part.region, at)) {
        continue
      }
      part.kind.onMarbleInside?.(part.placed, part.state, marble, this.#partWorld)
      if (marble.gone) return true
    }
    return false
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
      if (this.#servedByAPart(marble)) continue
      const still = state.vx * state.vx + state.vy * state.vy < STILL_SPEED_SQUARED
      marble.stillSteps = still ? marble.stillSteps + 1 : 0
      if (marble.stillSteps >= this.#setup.mode.rules.stillStepsToFade) {
        this.#physics.remove(marble.body)
        this.#emit('marbleFaded', marble, at)
        continue
      }
      kept.push(marble)
    }
    this.#marbles = kept
  }

  #emit(
    kind: MarbleMomentKind,
    marble: Marble,
    at: Point,
    value = marble.value,
    side = marble.side,
  ): void {
    this.#moments.push({
      step: this.#step,
      kind,
      side,
      at,
      marble: marble.id,
      value,
      dropper: marble.dropper,
    })
  }

  #hashBody(hasher: FingerprintHasher, state: BodyState): void {
    hasher.float(state.x).float(state.y).float(state.vx).float(state.vy)
    hasher.float(state.cos).float(state.sin).float(state.spin)
  }
}

function isBroken({ kind, damage }: LivePart): boolean {
  return kind.health !== undefined && damage >= kind.health
}
