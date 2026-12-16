import { ARENA, type Point, type Snapshot } from '../../engine/index.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { type SideColours } from '../theme.ts'
import { circle, paintShadow, SHADOW_SPREAD, sticker } from './paper.ts'
import { STICKER_BORDER } from './sprites.ts'

const HOP_STEPS = 28
const TRAIL_LAG_STEPS = 10
const HOP_BOW = 0.3
const CONFETTI_SPACING = 0.95
const CONFETTI_RADIUS = 0.24

interface Hop {
  readonly from: Point
  readonly bend: Point
  readonly to: Point
  readonly side: number
  readonly value: number
  readonly queuedAt: number
}

export interface Hopping {
  readonly hop: Hop
  readonly tail: number
  readonly head: number
  readonly waiting: boolean
}

export interface Puck extends Point {
  readonly side: number
  readonly value: number
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3
}

function clamp01(t: number): number {
  return Math.min(1, Math.max(0, t))
}

function along(hop: Hop, t: number): Point {
  const u = 1 - t
  return {
    x: u * u * hop.from.x + 2 * u * t * hop.bend.x + t * t * hop.to.x,
    y: u * u * hop.from.y + 2 * u * t * hop.bend.y + t * t * hop.to.y,
  }
}

function bendBetween(from: Point, to: Point): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const outward = (from.x + to.x) / 2 < ARENA.width / 2 ? -1 : 1
  const sign = Math.sign(-dy * outward) || 1
  return {
    x: (from.x + to.x) / 2 - dy * HOP_BOW * sign,
    y: (from.y + to.y) / 2 + dx * HOP_BOW * sign,
  }
}

export function confettiSprites(sides: SideColours): SpriteDrawing[] {
  const size = 2 * (CONFETTI_RADIUS + STICKER_BORDER + SHADOW_SPREAD)
  const dot = circle(0, 0, CONFETTI_RADIUS)
  return sides.flatMap((colour, side) => [
    {
      name: `confetti${side}.shadow`,
      width: size,
      height: size,
      paint: (c) => paintShadow(c, dot),
    },
    {
      name: `confetti${side}.face`,
      width: size,
      height: size,
      paint: (c) => sticker(c, dot, colour, STICKER_BORDER),
    },
  ])
}

export function hopTracker(): (snapshot: Snapshot) => Hopping[] {
  const hops = new Map<string, Hop>()
  let lastStep = -1
  return (snapshot) => {
    if (snapshot.step < lastStep) hops.clear()
    lastStep = snapshot.step
    const partsById = new Map(snapshot.parts.map((part) => [part.id, part]))
    const queued = new Set<string>()
    for (const marble of snapshot.queued) {
      const key = `${marble.dropper}:${marble.by}:${marble.queuedAt}:${marble.value}`
      queued.add(key)
      if (hops.has(key)) continue
      const doubler = partsById.get(marble.by)
      const dropper = partsById.get(marble.dropper)
      if (!doubler || !dropper) continue
      const from = { x: doubler.x, y: doubler.y }
      const to = { x: dropper.x, y: dropper.y }
      hops.set(key, { ...marble, from, to, bend: bendBetween(from, to) })
    }
    const hopping: Hopping[] = []
    for (const [key, hop] of hops) {
      const age = snapshot.step - hop.queuedAt
      const waiting = queued.has(key)
      const tail = easeOut(clamp01((age - TRAIL_LAG_STEPS) / HOP_STEPS))
      if (!waiting && tail >= 1) {
        hops.delete(key)
        continue
      }
      const head = waiting ? easeOut(clamp01(age / HOP_STEPS)) : 1
      hopping.push({ hop, tail, head, waiting })
    }
    return hopping
  }
}

export function puckOf({ hop, head }: Hopping): Puck {
  return { side: hop.side, value: hop.value, ...along(hop, head) }
}

export function confettiOf({ hop, tail, head }: Hopping): Point[] {
  const reach = Math.hypot(hop.to.x - hop.from.x, hop.to.y - hop.from.y)
  const dots = Math.max(1, Math.floor(reach / CONFETTI_SPACING))
  const laid: Point[] = []
  for (let dot = 1; dot < dots; dot++) {
    const t = dot / dots
    if (t >= tail && t < head) laid.push(along(hop, t))
  }
  return laid
}
