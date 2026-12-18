import box2dFactory from 'box2d3-wasm/compat'
import { type b2BodyId, type b2WorldId, type Box2DModule } from 'box2d3-wasm/compat'

import { MARBLE_RADIUS, type Point } from './arena.ts'
import { type Shape } from './partKind.ts'

const METRES_PER_GRID = 0.2
const GRID_PER_METRE = 5
const GRAVITY_GRID_PER_SECOND_SQUARED = 100
const STEP_SECONDS = 1 / 60
const SUBSTEPS = 4

const MARBLE = 0x0001
const MARBLE_LAYER_PART = 0x0002

const MARBLE_FRICTION = 0.05
const MARBLE_RESTITUTION = 0.3
const PART_FRICTION = 0.05
const PART_RESTITUTION = 0.3

export type Body = b2BodyId

export interface BodyState {
  readonly x: number
  readonly y: number
  readonly vx: number
  readonly vy: number
  readonly cos: number
  readonly sin: number
  readonly spin: number
}

let loading: Promise<Box2DModule> | undefined

function loadBox2D(): Promise<Box2DModule> {
  loading ??= box2dFactory()
  return loading
}

export class Physics {
  readonly #b2: Box2DModule
  readonly #world: b2WorldId

  private constructor(b2: Box2DModule) {
    this.#b2 = b2
    const worldDef = b2.b2DefaultWorldDef()
    worldDef.gravity.x = 0
    worldDef.gravity.y = GRAVITY_GRID_PER_SECOND_SQUARED * METRES_PER_GRID
    this.#world = b2.b2CreateWorld(worldDef)
    worldDef.delete()
  }

  static async create(): Promise<Physics> {
    return new Physics(await loadBox2D())
  }

  addAnchor(at: Point, angle: number, spin = 0): Body {
    const b2 = this.#b2
    const bodyDef = b2.b2DefaultBodyDef()
    if (spin !== 0) {
      bodyDef.type = b2.b2BodyType.b2_kinematicBody
      bodyDef.angularVelocity = spin
    }
    bodyDef.position.x = at.x * METRES_PER_GRID
    bodyDef.position.y = at.y * METRES_PER_GRID
    const rotation = b2.b2MakeRot(angle)
    bodyDef.rotation = rotation
    const body = b2.b2CreateBody(this.#world, bodyDef)
    rotation.delete()
    bodyDef.delete()
    return body
  }

  contains(anchor: Body, shape: Shape, at: Point): boolean {
    const b2 = this.#b2
    const world = new b2.b2Vec2(at.x * METRES_PER_GRID, at.y * METRES_PER_GRID)
    const local = b2.b2Body_GetLocalPoint(anchor, world)
    const x = local.x * GRID_PER_METRE
    const y = local.y * GRID_PER_METRE
    world.delete()
    local.delete()
    if (shape.type === 'circle') return x * x + y * y <= shape.radius * shape.radius
    return Math.abs(x) <= shape.halfLength && Math.abs(y) <= shape.halfThickness
  }

  addPart(at: Point, angle: number, shape: Shape, spin = 0): Body {
    const b2 = this.#b2
    const body = this.addAnchor(at, angle, spin)

    const shapeDef = this.#shapeDef(MARBLE_LAYER_PART, MARBLE, PART_FRICTION, PART_RESTITUTION)
    if (shape.type === 'circle') {
      const circle = new b2.b2Circle()
      circle.radius = shape.radius * METRES_PER_GRID
      b2.b2CreateCircleShape(body, shapeDef, circle)
      circle.delete()
    } else {
      const box = b2.b2MakeBox(
        shape.halfLength * METRES_PER_GRID,
        shape.halfThickness * METRES_PER_GRID,
      )
      b2.b2CreatePolygonShape(body, shapeDef, box)
      box.delete()
    }
    shapeDef.delete()
    return body
  }

  addMarble(at: Point, velocity: Point): Body {
    const b2 = this.#b2
    const bodyDef = b2.b2DefaultBodyDef()
    bodyDef.type = b2.b2BodyType.b2_dynamicBody
    bodyDef.position.x = at.x * METRES_PER_GRID
    bodyDef.position.y = at.y * METRES_PER_GRID
    bodyDef.linearVelocity.x = velocity.x * METRES_PER_GRID
    bodyDef.linearVelocity.y = velocity.y * METRES_PER_GRID
    const body = b2.b2CreateBody(this.#world, bodyDef)
    bodyDef.delete()

    const shapeDef = this.#shapeDef(
      MARBLE,
      MARBLE | MARBLE_LAYER_PART,
      MARBLE_FRICTION,
      MARBLE_RESTITUTION,
    )
    const circle = new b2.b2Circle()
    circle.radius = MARBLE_RADIUS * METRES_PER_GRID
    b2.b2CreateCircleShape(body, shapeDef, circle)
    circle.delete()
    shapeDef.delete()
    return body
  }

  kick(body: Body, velocity: Point): void {
    const b2 = this.#b2
    const metres = new b2.b2Vec2(velocity.x * METRES_PER_GRID, velocity.y * METRES_PER_GRID)
    b2.b2Body_SetLinearVelocity(body, metres)
    metres.delete()
  }

  remove(body: Body): void {
    this.#b2.b2DestroyBody(body)
  }

  step(): void {
    this.#b2.b2World_Step(this.#world, STEP_SECONDS, SUBSTEPS)
  }

  read(body: Body): BodyState {
    const b2 = this.#b2
    const position = b2.b2Body_GetPosition(body)
    const velocity = b2.b2Body_GetLinearVelocity(body)
    const rotation = b2.b2Body_GetRotation(body)
    const state = {
      x: position.x * GRID_PER_METRE,
      y: position.y * GRID_PER_METRE,
      vx: velocity.x * GRID_PER_METRE,
      vy: velocity.y * GRID_PER_METRE,
      cos: rotation.c,
      sin: rotation.s,
      spin: b2.b2Body_GetAngularVelocity(body),
    }
    position.delete()
    velocity.delete()
    rotation.delete()
    return state
  }

  stateHash(): bigint {
    return this.#b2.b2World_GetStateHash(this.#world)
  }

  destroy(): void {
    this.#b2.b2DestroyWorld(this.#world)
  }

  #shapeDef(category: number, mask: number, friction: number, restitution: number) {
    const shapeDef = this.#b2.b2DefaultShapeDef()
    shapeDef.filter.categoryBits = category
    shapeDef.filter.maskBits = mask
    shapeDef.material.friction = friction
    shapeDef.material.restitution = restitution
    return shapeDef
  }
}
