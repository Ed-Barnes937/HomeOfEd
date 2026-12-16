import box2dFactory, { type Box2DModule } from 'box2d3-wasm/compat'

const STEP_SECONDS = 1 / 60
const SUBSTEPS = 4
const BURST_STEPS = 480

const PEG_ROWS = 20
const PEG_COLUMNS = 25
const PEG_SPACING = 0.8
const PEG_RADIUS = 0.15

const BALL_ROWS = 20
const BALL_COLUMNS = 25
const BALL_RADIUS = 0.2

const HALF_WIDTH = 10.5
const ARENA_HEIGHT = 30

const MOVERS = 6000
const MOVER_RADIUS = 0.1
const CELL = 1.6
const GRID_COLUMNS = Math.ceil((HALF_WIDTH * 2) / CELL)
const GRID_ROWS = Math.ceil(ARENA_HEIGHT / CELL)

export interface Calibration {
  readonly timeBurst: () => number
}

function addStatic(b2: Box2DModule, world: ReturnType<Box2DModule['b2CreateWorld']>, x: number, y: number) {
  const bodyDef = b2.b2DefaultBodyDef()
  bodyDef.position.x = x
  bodyDef.position.y = y
  const body = b2.b2CreateBody(world, bodyDef)
  bodyDef.delete()
  return body
}

function buildWorld(b2: Box2DModule) {
  const worldDef = b2.b2DefaultWorldDef()
  worldDef.enableSleep = false
  const world = b2.b2CreateWorld(worldDef)
  worldDef.delete()
  const shapeDef = b2.b2DefaultShapeDef()
  shapeDef.material.restitution = 0.3
  shapeDef.material.friction = 0.05

  for (const [x, y, halfX, halfY] of [
    [0, -0.5, HALF_WIDTH + 1, 0.5],
    [-HALF_WIDTH - 0.5, 15, 0.5, 15],
    [HALF_WIDTH + 0.5, 15, 0.5, 15],
  ] as const) {
    const box = b2.b2MakeBox(halfX, halfY)
    b2.b2CreatePolygonShape(addStatic(b2, world, x, y), shapeDef, box)
    box.delete()
  }

  const peg = new b2.b2Circle()
  peg.radius = PEG_RADIUS
  for (let row = 0; row < PEG_ROWS; row++) {
    for (let column = 0; column < PEG_COLUMNS; column++) {
      const at = pegAt(row, column)
      b2.b2CreateCircleShape(addStatic(b2, world, at.x, at.y), shapeDef, peg)
    }
  }
  peg.delete()

  const ball = new b2.b2Circle()
  ball.radius = BALL_RADIUS
  for (let row = 0; row < BALL_ROWS; row++) {
    for (let column = 0; column < BALL_COLUMNS; column++) {
      const bodyDef = b2.b2DefaultBodyDef()
      bodyDef.type = b2.b2BodyType.b2_dynamicBody
      bodyDef.position.x = (column - (BALL_COLUMNS - 1) / 2) * PEG_SPACING + 0.2
      bodyDef.position.y = 2.4 + row * PEG_SPACING
      bodyDef.linearVelocity.x = (row + column) % 2 === 0 ? 1 : -1
      b2.b2CreateCircleShape(b2.b2CreateBody(world, bodyDef), shapeDef, ball)
      bodyDef.delete()
    }
  }
  ball.delete()
  shapeDef.delete()
  return world
}

interface Point {
  readonly x: number
  readonly y: number
}

interface Mover {
  x: number
  y: number
  vx: number
  vy: number
}

function pegAt(row: number, column: number): Point {
  return {
    x: (column - (PEG_COLUMNS - 1) / 2) * PEG_SPACING + (row % 2) * (PEG_SPACING / 2),
    y: 2 + row * PEG_SPACING,
  }
}

function cellOf(x: number, y: number): number {
  const column = Math.min(GRID_COLUMNS - 1, Math.max(0, Math.floor((x + HALF_WIDTH) / CELL)))
  const row = Math.min(GRID_ROWS - 1, Math.max(0, Math.floor(y / CELL)))
  return row * GRID_COLUMNS + column
}

function buildPegGrid(): Point[][] {
  const cells: Point[][] = Array.from({ length: GRID_COLUMNS * GRID_ROWS }, () => [])
  for (let row = 0; row < PEG_ROWS; row++) {
    for (let column = 0; column < PEG_COLUMNS; column++) {
      const peg = pegAt(row, column)
      cells[cellOf(peg.x, peg.y)]!.push(peg)
    }
  }
  return cells
}

function buildMovers(): Mover[] {
  return Array.from({ length: MOVERS }, (_, index) => ({
    x: ((index * 37) % 200) / 10 - HALF_WIDTH + 0.5,
    y: ((index * 53) % 280) / 10 + 1,
    vx: (((index * 7) % 11) - 5) * 0.04,
    vy: (((index * 13) % 11) - 5) * 0.04,
  }))
}

function firstHit(pegs: readonly Point[][], from: Point, to: Point): Point | null {
  const reach = PEG_RADIUS + MOVER_RADIUS
  const first = cellOf(Math.min(from.x, to.x) - reach, Math.min(from.y, to.y) - reach)
  const last = cellOf(Math.max(from.x, to.x) + reach, Math.max(from.y, to.y) + reach)
  const motion = { x: to.x - from.x, y: to.y - from.y }
  const length = motion.x * motion.x + motion.y * motion.y
  let nearest: { peg: Point; fraction: number } | null = null
  for (let row = Math.floor(first / GRID_COLUMNS); row <= Math.floor(last / GRID_COLUMNS); row++) {
    for (let column = first % GRID_COLUMNS; column <= last % GRID_COLUMNS; column++) {
      for (const peg of pegs[row * GRID_COLUMNS + column]!) {
        const along = ((peg.x - from.x) * motion.x + (peg.y - from.y) * motion.y) / length
        const fraction = Math.min(1, Math.max(0, along))
        const closest = { x: from.x + motion.x * fraction, y: from.y + motion.y * fraction }
        const apart = { x: peg.x - closest.x, y: peg.y - closest.y }
        if (apart.x * apart.x + apart.y * apart.y < reach * reach) {
          if (nearest === null || fraction < nearest.fraction) nearest = { peg, fraction }
        }
      }
    }
  }
  return nearest?.peg ?? null
}

function moveAll(pegs: readonly Point[][], movers: readonly Mover[]): void {
  for (const mover of movers) {
    const to = { x: mover.x + mover.vx, y: mover.y + mover.vy }
    if (firstHit(pegs, mover, to) !== null) {
      mover.vx = -mover.vx
      mover.vy = -mover.vy
      continue
    }
    if (to.x < -HALF_WIDTH || to.x > HALF_WIDTH) mover.vx = -mover.vx
    if (to.y < 0 || to.y > ARENA_HEIGHT) mover.vy = -mover.vy
    mover.x = to.x
    mover.y = to.y
  }
}

export async function loadCalibration(): Promise<Calibration> {
  const b2 = await box2dFactory()
  const pegs = buildPegGrid()
  return {
    timeBurst: () => {
      const world = buildWorld(b2)
      const movers = buildMovers()
      const startedAt = performance.now()
      for (let step = 0; step < BURST_STEPS; step++) {
        b2.b2World_Step(world, STEP_SECONDS, SUBSTEPS)
        moveAll(pegs, movers)
      }
      const meanMillis = (performance.now() - startedAt) / BURST_STEPS
      b2.b2DestroyWorld(world)
      return meanMillis
    },
  }
}
