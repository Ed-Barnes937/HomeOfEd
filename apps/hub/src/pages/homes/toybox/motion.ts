import type { Box } from './layout.ts'
import { type Body, dragTo, isResting, stepBody, type Velocity } from './physics.ts'
import type { Point } from './scene.ts'

export interface FrameScheduler {
  request(callback: (now: number) => void): number
  cancel(handle: number): void
}

export const animationFrames: FrameScheduler = {
  request: (callback) => requestAnimationFrame(callback),
  cancel: (handle) => cancelAnimationFrame(handle),
}

export interface ToyMotionOptions {
  frames: FrameScheduler
  roomOf: (id: string) => Box
  bodies: ReadonlyMap<string, Body>
}

export type Bodies = ReadonlyMap<string, Body>

export type MotionListener = (bodies: Bodies) => void

export interface ToyMotion {
  get: (id: string) => Body | undefined
  snapshot: () => Bodies
  grab: (id: string) => void
  drag: (id: string, to: Point) => void
  release: (id: string, velocity: Velocity) => void
  subscribe: (listener: MotionListener) => () => void
  idle: () => boolean
  dispose: () => void
}

const FIRST_FRAME_MS = 1000 / 60

export function createToyMotion({ frames, roomOf, bodies: initial }: ToyMotionOptions): ToyMotion {
  let bodies: Bodies = new Map(initial)
  const moving = new Set<string>()
  const listeners = new Set<MotionListener>()
  let frame: number | null = null
  let lastFrameAt: number | null = null

  const update = (changes: Iterable<[string, Body]>) => {
    bodies = new Map([...bodies, ...changes])
    listeners.forEach((listener) => listener(bodies))
  }

  const tick = (now: number) => {
    frame = null
    const elapsed = lastFrameAt === null ? FIRST_FRAME_MS : now - lastFrameAt
    lastFrameAt = now
    const stepped = [...moving].map((id): [string, Body] => {
      const next = stepBody(bodies.get(id)!, elapsed, roomOf(id))
      if (isResting(next)) moving.delete(id)
      return [id, next]
    })
    update(stepped)
    wake()
  }

  const wake = () => {
    if (moving.size > 0) {
      frame ??= frames.request(tick)
      return
    }
    if (frame !== null) frames.cancel(frame)
    frame = null
    lastFrameAt = null
  }

  const change = (id: string, next: (body: Body) => Body) => {
    const body = bodies.get(id)
    if (body) update([[id, next(body)]])
    return body !== undefined
  }

  return {
    get: (id) => bodies.get(id),
    snapshot: () => bodies,
    grab(id) {
      moving.delete(id)
      change(id, (body) => ({ ...body, vx: 0, vy: 0, spin: 0 }))
      wake()
    },
    drag(id, to) {
      const room = roomOf(id)
      const held = {
        x: Math.min(Math.max(to.x, room.x), room.x + room.width),
        y: Math.min(Math.max(to.y, room.y), room.y + room.height),
      }
      change(id, (body) => dragTo(body, held))
    },
    release(id, velocity) {
      if (change(id, (body) => ({ ...body, ...velocity })) && !isResting(bodies.get(id)!)) {
        moving.add(id)
      }
      wake()
    },
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    idle: () => moving.size === 0,
    dispose() {
      moving.clear()
      listeners.clear()
      wake()
    },
  }
}
