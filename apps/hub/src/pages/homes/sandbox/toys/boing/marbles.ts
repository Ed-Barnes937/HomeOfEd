export interface Marbles {
  count: number
  capacity: number
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
  r: Float32Array
  colour: Uint8Array
}

export interface Field {
  width: number
  floorY: number
  occupied(x: number, y: number): boolean
}

export interface Marble {
  x: number
  y: number
  vx: number
  vy: number
  r: number
  colour: number
}

const GRAVITY = 0.3
const SUBSTEP_TRAVEL = 3
const PROBES = 12
const PUSH_OUT = 0.5
const MAX_PUSHES = 6
const BOUNCE = 0.62
const SURFACE_DRAG = 0.99
const WALL_BOUNCE = 0.7
const FLOOR_BOUNCE = 0.55
const FLOOR_DRAG = 0.985
const REST_SPEED = 0.6
const SUPPORT_REACH = 1.5
const KNOCK = 0.9

const PROBE_X = Float32Array.from({ length: PROBES }, (_, k) =>
  Math.cos((k * Math.PI * 2) / PROBES),
)
const PROBE_Y = Float32Array.from({ length: PROBES }, (_, k) =>
  Math.sin((k * Math.PI * 2) / PROBES),
)

export const createMarbles = (capacity: number): Marbles => ({
  count: 0,
  capacity,
  x: new Float32Array(capacity),
  y: new Float32Array(capacity),
  vx: new Float32Array(capacity),
  vy: new Float32Array(capacity),
  r: new Float32Array(capacity),
  colour: new Uint8Array(capacity),
})

export const dropOldest = (marbles: Marbles): void => {
  const { x, y, vx, vy, r, colour } = marbles
  for (const lane of [x, y, vx, vy, r, colour]) lane.copyWithin(0, 1)
  marbles.count--
}

export const addMarble = (marbles: Marbles, marble: Marble): void => {
  const { x, y, vx, vy, r, colour } = marbles
  if (marbles.count === marbles.capacity) dropOldest(marbles)
  const i = marbles.count++
  x[i] = marble.x
  y[i] = marble.y
  vx[i] = marble.vx
  vy[i] = marble.vy
  r[i] = marble.r
  colour[i] = marble.colour
}

const blocked = (field: Field, x: number, y: number): boolean => {
  if (x < 0 || x >= field.width || y >= field.floorY) return true
  if (y < 0) return false
  return field.occupied(x, y)
}

const restsFlat = (field: Field, x: number, y: number, r: number): boolean =>
  blocked(field, x, y + r + SUPPORT_REACH) &&
  blocked(field, x - r * 0.5, y + r + SUPPORT_REACH) &&
  blocked(field, x + r * 0.5, y + r + SUPPORT_REACH)

const bounceOffSurfaces = (marbles: Marbles, field: Field, i: number): boolean => {
  const { x, y, vx, vy, r } = marbles
  let nx = 0
  let ny = 0
  let hits = 0
  for (let k = 0; k < PROBES; k++)
    if (blocked(field, x[i]! + PROBE_X[k]! * r[i]!, y[i]! + PROBE_Y[k]! * r[i]!)) {
      nx -= PROBE_X[k]!
      ny -= PROBE_Y[k]!
      hits++
    }
  if (hits === 0) return false
  const length = Math.hypot(nx, ny)
  if (length < 0.01 || hits > 9) {
    nx = 0
    ny = -1
  } else {
    nx /= length
    ny /= length
  }
  for (let push = 0; push < MAX_PUSHES; push++) {
    x[i]! += nx * PUSH_OUT
    y[i]! += ny * PUSH_OUT
    if (!blocked(field, x[i]! + -nx * r[i]!, y[i]! + -ny * r[i]!)) break
  }
  const along = vx[i]! * nx + vy[i]! * ny
  if (along < 0) {
    vx[i] = (vx[i]! - (1 + BOUNCE) * along * nx) * SURFACE_DRAG
    vy[i] = (vy[i]! - (1 + BOUNCE) * along * ny) * SURFACE_DRAG
  }
  return true
}

const moveOne = (marbles: Marbles, field: Field, i: number): void => {
  const { x, y, vx, vy, r } = marbles
  if (restsFlat(field, x[i]!, y[i]!, r[i]!) && Math.hypot(vx[i]!, vy[i]!) < REST_SPEED) {
    vx[i] = 0
    vy[i] = 0
    return
  }
  vy[i]! += GRAVITY
  const steps = Math.max(1, Math.ceil(Math.hypot(vx[i]!, vy[i]!) / SUBSTEP_TRAVEL))
  for (let s = 0; s < steps; s++) {
    x[i]! += vx[i]! / steps
    y[i]! += vy[i]! / steps
    bounceOffSurfaces(marbles, field, i)
  }
  if (x[i]! < r[i]!) {
    x[i] = r[i]!
    vx[i] = Math.abs(vx[i]!) * WALL_BOUNCE
  }
  if (x[i]! > field.width - r[i]!) {
    x[i] = field.width - r[i]!
    vx[i] = -Math.abs(vx[i]!) * WALL_BOUNCE
  }
  if (y[i]! > field.floorY - r[i]!) {
    y[i] = field.floorY - r[i]!
    if (vy[i]! > 0) vy[i]! *= -FLOOR_BOUNCE
    vx[i]! *= FLOOR_DRAG
  }
}

const knockTogether = (marbles: Marbles, i: number, j: number): void => {
  const { x, y, vx, vy, r } = marbles
  const dx = x[j]! - x[i]!
  const dy = y[j]! - y[i]!
  const distance = Math.hypot(dx, dy)
  const reach = r[i]! + r[j]!
  if (distance === 0 || distance >= reach) return
  const nx = dx / distance
  const ny = dy / distance
  const overlap = (reach - distance) / 2
  x[i]! -= nx * overlap
  y[i]! -= ny * overlap
  x[j]! += nx * overlap
  y[j]! += ny * overlap
  const closing = (vx[j]! - vx[i]!) * nx + (vy[j]! - vy[i]!) * ny
  if (closing >= 0) return
  const impulse = -closing * KNOCK
  vx[i]! -= impulse * nx
  vy[i]! -= impulse * ny
  vx[j]! += impulse * nx
  vy[j]! += impulse * ny
}

export const stepMarbles = (marbles: Marbles, field: Field): void => {
  for (let i = 0; i < marbles.count; i++) moveOne(marbles, field, i)
  for (let i = 0; i < marbles.count; i++)
    for (let j = i + 1; j < marbles.count; j++) knockTogether(marbles, i, j)
}
