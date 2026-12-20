import type { Box } from './layout.ts'
import type { Point } from './scene.ts'
import type { ToySize } from './toy.ts'

export interface Body {
  x: number
  y: number
  rotation: number
  vx: number
  vy: number
  spin: number
}

export type Velocity = Pick<Body, 'vx' | 'vy' | 'spin'>

export interface PointerSample {
  x: number
  y: number
  time: number
}

const FRAME_MS = 16
const DRAG_LEAN = 0.12
const THROW_SAMPLES = 6
const THROW_STALE_MS = 80
const THROW_MAX_SPEED = 40 / FRAME_MS
const THROW_TWIST = 0.35
const SLIDE_KEPT_PER_FRAME = 0.9
const SPIN_KEPT_PER_FRAME = 0.86
const RESTING_SPEED = 0.08 / FRAME_MS
const RESTING_SPIN = 0.05 / FRAME_MS
const WALL_KEPT = 0.5
const ROOM_MARGIN = 0.3

const SLIDE_DECAY = -Math.log(SLIDE_KEPT_PER_FRAME) / FRAME_MS
const SPIN_DECAY = -Math.log(SPIN_KEPT_PER_FRAME) / FRAME_MS

function glide(decay: number, elapsedMs: number) {
  const kept = Math.exp(-decay * elapsedMs)
  return { kept, travelled: (1 - kept) / decay }
}

export function isResting(body: Body): boolean {
  return Math.hypot(body.vx, body.vy) < RESTING_SPEED && Math.abs(body.spin) < RESTING_SPIN
}

export function dragTo(body: Body, to: Point): Body {
  return {
    x: to.x,
    y: to.y,
    rotation: body.rotation + (to.x - body.x) * DRAG_LEAN,
    vx: 0,
    vy: 0,
    spin: 0,
  }
}

export function throwVelocity(samples: readonly PointerSample[], releasedAt: number): Velocity {
  const recent = samples.slice(-THROW_SAMPLES)
  const first = recent[0]
  const last = recent.at(-1)
  if (!first || !last || releasedAt - last.time > THROW_STALE_MS) return { vx: 0, vy: 0, spin: 0 }
  const span = Math.max(FRAME_MS, last.time - first.time)
  const vx = (last.x - first.x) / span
  const vy = (last.y - first.y) / span
  const cap = Math.min(1, THROW_MAX_SPEED / (Math.hypot(vx, vy) || 1))
  return { vx: vx * cap, vy: vy * cap, spin: vx * cap * THROW_TWIST }
}

export function roomFor(area: Box, toy: ToySize): Box {
  const margin = Math.min(toy.width, toy.height) * ROOM_MARGIN
  return {
    x: area.x + margin,
    y: area.y + margin,
    width: Math.max(0, area.width - 2 * margin),
    height: Math.max(0, area.height - 2 * margin),
  }
}

function bounce(at: number, speed: number, low: number, high: number) {
  if (at < low) return { at: low, speed: Math.abs(speed) * WALL_KEPT }
  if (at > high) return { at: high, speed: -Math.abs(speed) * WALL_KEPT }
  return { at, speed }
}

export function stepBody(body: Body, elapsedMs: number, room: Box): Body {
  const slide = glide(SLIDE_DECAY, elapsedMs)
  const turn = glide(SPIN_DECAY, elapsedMs)
  const across = bounce(
    body.x + body.vx * slide.travelled,
    body.vx * slide.kept,
    room.x,
    room.x + room.width,
  )
  const down = bounce(
    body.y + body.vy * slide.travelled,
    body.vy * slide.kept,
    room.y,
    room.y + room.height,
  )
  const next = {
    x: across.at,
    y: down.at,
    rotation: body.rotation + body.spin * turn.travelled,
    vx: across.speed,
    vy: down.speed,
    spin: body.spin * turn.kept,
  }
  return isResting(next) ? { ...next, vx: 0, vy: 0, spin: 0 } : next
}
