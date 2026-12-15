import { ARENA, type Point, SHOT_RADIUS } from './arena.ts'
import { type Shape } from './partKind.ts'

const CELL = 4
const COLUMNS = Math.ceil(ARENA.width / CELL)
const ROWS = Math.ceil(ARENA.height / CELL)

export interface Obstacle {
  readonly part: number
  readonly at: Point
  readonly axis: Point
  readonly shape: Shape
  readonly target: boolean
}

export interface Contact {
  readonly obstacle: Obstacle
  readonly fraction: number
  readonly normal: Point
}

interface Touch {
  readonly fraction: number
  readonly normal: Point
}

interface Bounds {
  readonly left: number
  readonly top: number
  readonly right: number
  readonly bottom: number
}

export class ShotGrid {
  readonly #obstacles: readonly Obstacle[]
  readonly #cells: number[][] = Array.from({ length: COLUMNS * ROWS }, () => [])
  readonly #lastQuery: number[]
  #query = 0

  constructor(obstacles: readonly Obstacle[]) {
    this.#obstacles = obstacles
    this.#lastQuery = obstacles.map(() => 0)
    obstacles.forEach((obstacle, index) => {
      this.#eachCell(boundsOf(obstacle), (cell) => cell.push(index))
    })
  }

  firstContact(
    from: Point,
    motion: Point,
    passes: (obstacle: Obstacle) => boolean,
  ): Contact | null {
    this.#query++
    let first: Contact | null = null
    const to = { x: from.x + motion.x, y: from.y + motion.y }
    const swept = {
      left: Math.min(from.x, to.x),
      top: Math.min(from.y, to.y),
      right: Math.max(from.x, to.x),
      bottom: Math.max(from.y, to.y),
    }
    this.#eachCell(swept, (cell) => {
      for (const index of cell) {
        if (this.#lastQuery[index] === this.#query) continue
        this.#lastQuery[index] = this.#query
        const obstacle = this.#obstacles[index]!
        if (passes(obstacle)) continue
        const touch = touchOf(obstacle, from, motion)
        if (touch && (!first || touch.fraction < first.fraction)) first = { obstacle, ...touch }
      }
    })
    return first
  }

  #eachCell(bounds: Bounds, visit: (cell: number[]) => void): void {
    const left = cellIndex(bounds.left, COLUMNS)
    const right = cellIndex(bounds.right, COLUMNS)
    const top = cellIndex(bounds.top, ROWS)
    const bottom = cellIndex(bounds.bottom, ROWS)
    for (let row = top; row <= bottom; row++) {
      for (let column = left; column <= right; column++) visit(this.#cells[row * COLUMNS + column]!)
    }
  }
}

function cellIndex(at: number, count: number): number {
  return Math.min(Math.max(Math.floor(at / CELL), 0), count - 1)
}

function boundsOf({ at, axis, shape }: Obstacle): Bounds {
  const reach =
    shape.type === 'circle'
      ? { x: shape.radius, y: shape.radius }
      : {
          x: Math.abs(axis.x) * shape.halfLength + Math.abs(axis.y) * shape.halfThickness,
          y: Math.abs(axis.y) * shape.halfLength + Math.abs(axis.x) * shape.halfThickness,
        }
  return {
    left: at.x - reach.x - SHOT_RADIUS,
    top: at.y - reach.y - SHOT_RADIUS,
    right: at.x + reach.x + SHOT_RADIUS,
    bottom: at.y + reach.y + SHOT_RADIUS,
  }
}

function touchOf({ at, axis, shape }: Obstacle, from: Point, motion: Point): Touch | null {
  if (shape.type === 'circle') {
    return touchOfCircle({ x: from.x - at.x, y: from.y - at.y }, motion, shape.radius + SHOT_RADIUS)
  }
  const local = toLocal(axis, { x: from.x - at.x, y: from.y - at.y })
  const touch = touchOfRoundedBox(
    local,
    toLocal(axis, motion),
    shape.halfLength,
    shape.halfThickness,
  )
  return touch && { fraction: touch.fraction, normal: toWorld(axis, touch.normal) }
}

function touchOfCircle(from: Point, motion: Point, radius: number): Touch | null {
  const along = from.x * motion.x + from.y * motion.y
  const outside = from.x * from.x + from.y * from.y - radius * radius
  if (along >= 0) return null
  if (outside < 0) return { fraction: 0, normal: unit(from) }
  const speedSquared = motion.x * motion.x + motion.y * motion.y
  const discriminant = along * along - speedSquared * outside
  if (discriminant < 0) return null
  const fraction = (-along - Math.sqrt(discriminant)) / speedSquared
  if (fraction > 1) return null
  return {
    fraction,
    normal: {
      x: (from.x + fraction * motion.x) / radius,
      y: (from.y + fraction * motion.y) / radius,
    },
  }
}

function touchOfRoundedBox(
  from: Point,
  motion: Point,
  halfLength: number,
  halfThickness: number,
): Touch | null {
  if (insideRoundedBox(from, halfLength, halfThickness)) {
    const normal = outwardFromInside(from, halfLength, halfThickness)
    return normal.x * motion.x + normal.y * motion.y < 0 ? { fraction: 0, normal } : null
  }
  const touches = [
    touchOfFace(from.x, motion.x, halfLength + SHOT_RADIUS, from.y, motion.y, halfThickness),
    swap(touchOfFace(from.y, motion.y, halfThickness + SHOT_RADIUS, from.x, motion.x, halfLength)),
    ...[-1, 1].flatMap((sx) =>
      [-1, 1].map((sy) =>
        touchOfCircle(
          { x: from.x - sx * halfLength, y: from.y - sy * halfThickness },
          motion,
          SHOT_RADIUS,
        ),
      ),
    ),
  ]
  let first: Touch | null = null
  for (const touch of touches) {
    if (touch && (!first || touch.fraction < first.fraction)) first = touch
  }
  return first
}

function touchOfFace(
  across: number,
  acrossSpeed: number,
  reach: number,
  along: number,
  alongSpeed: number,
  span: number,
): Touch | null {
  const side = acrossSpeed > 0 && across <= -reach ? -1 : acrossSpeed < 0 && across >= reach ? 1 : 0
  if (side === 0) return null
  const fraction = (side * reach - across) / acrossSpeed
  if (fraction > 1 || Math.abs(along + fraction * alongSpeed) > span) return null
  return { fraction, normal: { x: side, y: 0 } }
}

function swap(touch: Touch | null): Touch | null {
  return touch && { fraction: touch.fraction, normal: { x: touch.normal.y, y: touch.normal.x } }
}

function insideRoundedBox(at: Point, halfLength: number, halfThickness: number): boolean {
  const x = Math.max(Math.abs(at.x) - halfLength, 0)
  const y = Math.max(Math.abs(at.y) - halfThickness, 0)
  return x * x + y * y < SHOT_RADIUS * SHOT_RADIUS
}

function outwardFromInside(at: Point, halfLength: number, halfThickness: number): Point {
  const beyond = {
    x: at.x - Math.min(Math.max(at.x, -halfLength), halfLength),
    y: at.y - Math.min(Math.max(at.y, -halfThickness), halfThickness),
  }
  if (beyond.x !== 0 || beyond.y !== 0) return unit(beyond)
  return halfThickness - Math.abs(at.y) <= halfLength - Math.abs(at.x)
    ? { x: 0, y: at.y < 0 ? -1 : 1 }
    : { x: at.x < 0 ? -1 : 1, y: 0 }
}

function unit(v: Point): Point {
  const length = Math.sqrt(v.x * v.x + v.y * v.y)
  return { x: v.x / length, y: v.y / length }
}

function toLocal(axis: Point, v: Point): Point {
  return { x: v.x * axis.x + v.y * axis.y, y: v.y * axis.x - v.x * axis.y }
}

function toWorld(axis: Point, v: Point): Point {
  return { x: v.x * axis.x - v.y * axis.y, y: v.x * axis.y + v.y * axis.x }
}
