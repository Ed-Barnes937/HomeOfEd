export interface Flock {
  count: number
  x: Float32Array
  y: Float32Array
  vx: Float32Array
  vy: Float32Array
}

export interface Field {
  width: number
  floorY: number
  occupied(x: number, y: number): boolean
}

export interface Goal {
  x: number
  y: number
  eager: boolean
  fence?: { left: number; right: number; top: number; bottom: number }
}

const NEIGHBOUR_REACH_SQ = 2800
const CROWD_REACH_SQ = 340
const CROWD_PUSH = 0.12
const ALIGN = 0.05
const COHERE = 0.0012
const EAGER_PULL = 0.0028
const IDLE_PULL = 0.0007
const EAGER_SPEED = 2.4
const IDLE_SPEED = 1.5
const MIN_SPEED = 0.7
const CATCH_UP_FROM = 120
const CATCH_UP_SPAN = 160
const CATCH_UP = 1.75
const MARGIN = 30
const TOP_MARGIN = 90
const LOOK_AHEAD = 26
const SWERVE = 0.22
const LIFT = 0.08
const ESCAPE = 0.6
const FLOOR_CLEARANCE = 6
const FEELER_SPREAD = 0.7
const SCATTER_REACH = 160
const SCATTER_KICK = 6
const ARRIVED = 1.5
const LANDING_SPEED = 2.4
const LANDING_EASE = 0.09
const LANDING_STEER = 0.2

export const createFlock = (count: number): Flock => ({
  count,
  x: new Float32Array(count),
  y: new Float32Array(count),
  vx: new Float32Array(count),
  vy: new Float32Array(count),
})

export const centreOf = ({ count, x, y }: Flock): { x: number; y: number } => {
  let sumX = 0
  let sumY = 0
  for (let i = 0; i < count; i++) {
    sumX += x[i]!
    sumY += y[i]!
  }
  return { x: sumX / count, y: sumY / count }
}

const flockWithNeighbours = (flock: Flock, i: number): void => {
  const { count, x, y, vx, vy } = flock
  const bx = x[i]!
  const by = y[i]!
  let cx = 0
  let cy = 0
  let ax = 0
  let ay = 0
  let near = 0
  for (let j = 0; j < count; j++) {
    if (j === i) continue
    const dx = x[j]! - bx
    const dy = y[j]! - by
    const d2 = dx * dx + dy * dy
    if (d2 >= NEIGHBOUR_REACH_SQ) continue
    cx += x[j]!
    cy += y[j]!
    ax += vx[j]!
    ay += vy[j]!
    near++
    if (d2 < CROWD_REACH_SQ && d2 > 0) {
      const d = Math.sqrt(d2)
      vx[i]! -= (dx / d) * CROWD_PUSH
      vy[i]! -= (dy / d) * CROWD_PUSH
    }
  }
  if (near === 0) return
  vx[i]! += (ax / near - vx[i]!) * ALIGN + (cx / near - bx) * COHERE
  vy[i]! += (ay / near - vy[i]!) * ALIGN + (cy / near - by) * COHERE
}

const blocked = (field: Field, x: number, y: number): boolean =>
  y >= field.floorY - FLOOR_CLEARANCE || field.occupied(x, y)

const turn = (flock: Flock, i: number, angle: number): void => {
  const { vx, vy } = flock
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const turnedX = vx[i]! * cos - vy[i]! * sin
  vy[i] = vx[i]! * sin + vy[i]! * cos
  vx[i] = turnedX
}

const swerveRoundSolids = (flock: Flock, i: number, field: Field): void => {
  const { x, y, vx, vy } = flock
  const speed = Math.hypot(vx[i]!, vy[i]!) || 1
  const ux = vx[i]! / speed
  const uy = vy[i]! / speed
  const bx = x[i]!
  const by = y[i]!
  const reach = FEELER_SPREAD * LOOK_AHEAD
  const ahead = blocked(field, bx + ux * LOOK_AHEAD, by + uy * LOOK_AHEAD)
  const clockwise = blocked(field, bx + (ux - uy) * reach, by + (uy + ux) * reach)
  const anticlockwise = blocked(field, bx + (ux + uy) * reach, by + (uy - ux) * reach)
  if (ahead) {
    turn(flock, i, clockwise && !anticlockwise ? -SWERVE : SWERVE)
    vy[i]! -= LIFT
  } else if (clockwise !== anticlockwise) {
    turn(flock, i, clockwise ? -SWERVE / 2 : SWERVE / 2)
  }
  if (blocked(field, bx, by)) vy[i]! -= ESCAPE
}

const keepInside = (flock: Flock, i: number, field: Field, goal: Goal): void => {
  const { x, y, vx, vy } = flock
  if (x[i]! < Math.max(MARGIN, goal.fence?.left ?? 0)) vx[i]! += 0.2
  if (x[i]! > Math.min(field.width - MARGIN, goal.fence?.right ?? Infinity)) vx[i]! -= 0.2
  const top = goal.eager ? MARGIN : TOP_MARGIN
  if (y[i]! < Math.max(top, goal.fence?.top ?? 0)) vy[i] = Math.max(vy[i]!, -1) + 0.3
  if (y[i]! > Math.min(field.floorY - 40, goal.fence?.bottom ?? Infinity)) vy[i]! -= 0.25
}

const limitSpeed = (flock: Flock, i: number, max: number): void => {
  const { vx, vy } = flock
  const speed = Math.hypot(vx[i]!, vy[i]!) || 1
  const scale = speed > max ? max / speed : speed < MIN_SPEED ? MIN_SPEED / speed : 1
  vx[i]! *= scale
  vy[i]! *= scale
}

export function stepFlock(flock: Flock, field: Field, goal: Goal): void {
  const { count, x, y, vx, vy } = flock
  const pull = goal.eager ? EAGER_PULL : IDLE_PULL
  const cruise = goal.eager ? EAGER_SPEED : IDLE_SPEED
  for (let i = 0; i < count; i++) {
    const behind = Math.hypot(goal.x - x[i]!, goal.y - y[i]!) - CATCH_UP_FROM
    const max = cruise * (1 + (CATCH_UP - 1) * Math.min(1, Math.max(0, behind / CATCH_UP_SPAN)))
    flockWithNeighbours(flock, i)
    vx[i]! += (goal.x - x[i]!) * pull
    vy[i]! += (goal.y - y[i]!) * pull
    swerveRoundSolids(flock, i, field)
    keepInside(flock, i, field, goal)
    limitSpeed(flock, i, max)
    x[i]! += vx[i]!
    y[i]! += vy[i]!
  }
}

export function flyTo(flock: Flock, i: number, toX: number, toY: number): boolean {
  const { x, y, vx, vy } = flock
  const dx = toX - x[i]!
  const dy = toY - y[i]!
  const distance = Math.hypot(dx, dy)
  if (distance < ARRIVED) {
    x[i] = toX
    y[i] = toY
    vx[i] = 0
    vy[i] = 0
    return true
  }
  const speed = Math.min(LANDING_SPEED, distance * LANDING_EASE)
  vx[i]! += ((dx / distance) * speed - vx[i]!) * LANDING_STEER
  vy[i]! += ((dy / distance) * speed - vy[i]!) * LANDING_STEER
  x[i]! += vx[i]!
  y[i]! += vy[i]!
  return false
}

export function scatter(flock: Flock, fromX: number, fromY: number): void {
  const { count, x, y, vx, vy } = flock
  for (let i = 0; i < count; i++) {
    const dx = x[i]! - fromX
    const dy = y[i]! - fromY
    const d = Math.hypot(dx, dy) || 1
    if (d >= SCATTER_REACH) continue
    vx[i]! += (dx / d) * SCATTER_KICK
    vy[i]! += (dy / d) * SCATTER_KICK
  }
}
