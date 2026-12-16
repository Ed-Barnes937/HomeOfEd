import {
  ARENA,
  MARBLE_RADIUS,
  type PartView,
  type Point,
  type Snapshot,
} from '../../engine/index.ts'
import { type Renderer, type SpriteFrame, SpriteBatch, type Tint } from '../renderer.ts'
import { bakeAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type Ghost, type SideColours, type Theme } from '../theme.ts'
import { barrier, battleParts, type DrawPart, drawShot, isBroken, type Put } from './battle.ts'
import { battleSprites } from './battleSprites.ts'
import { ARROW_LENGTH, spinnerAndBumperSprites, TRACK_RADIUS } from './spinnerAndBumperSprites.ts'
import {
  DROPPER_CENTRE_Y,
  type Layer,
  PAD,
  paintBackdrop,
  PICKUP_END,
  PICKUP_LENGTH,
  PICKUP_MIDDLE_OVERLAP,
  STRIPE_PERIOD,
  type PickupKind,
  toyBoxSprites,
  WALL_END,
  WALL_MIDDLE_OVERLAP,
} from './sprites.ts'
import { picturePainter } from './pictures.ts'
import { toyBoxSounds } from './sounds.ts'
import { isStretched, paintTrayIcons } from './trayIcons.ts'

const PX_PER_STEP = 40
const BACKDROP_PX_PER_STEP = 10
const SHORTEST_WALL = 1
const SHORTEST_SPINNER = 2
const STRIPE_CLEAR = 0.45
const TRACK_SPACING = 0.1
const TRACK_LONGEST = 2.6
const TRACK_SHARE = 0.9
const TRACK_LEAD = 0.35

const RAISE_STEPS = 3
const FLIGHT_STEPS = 24
const TRAIL_LAG_STEPS = 9
const TRAIL_SPACING = 0.15
const TRAIL_MOST_DOTS = 320
const TRAIL_TAIL_RADIUS = 0.2
const ARC_BOW = 0.22

interface Shift {
  readonly x: number
  readonly y: number
}

interface Pass {
  readonly layer: Layer
  readonly shift: Shift
}

function passes(raise: number, shadow: Shift): Record<'shadow' | 'raise' | 'face', Pass[]> {
  const steps = Array.from({ length: RAISE_STEPS }, (_, step) => ({
    x: 0,
    y: (raise * (RAISE_STEPS - step)) / RAISE_STEPS,
  }))
  return {
    shadow: [{ layer: 'shadow', shift: shadow }],
    raise: [
      ...steps.map((shift) => ({ layer: 'edge' as const, shift })),
      ...steps.map((shift) => ({ layer: 'side' as const, shift })),
    ],
    face: [{ layer: 'face', shift: { x: 0, y: 0 } }],
  }
}

const GHOST: Tint = { towards: [1, 1, 1], amount: 0.3, opacity: 0.6 }
const REFUSED_GHOST: Tint = { towards: [0.55, 0.55, 0.6], amount: 0.85, opacity: 0.5 }

const PART = passes(0.34, { x: 0.18, y: 0.5 })
const MARBLE = passes(0.2, { x: 0.14, y: 0.34 })
const SHOT = passes(0.16, { x: 0.3, y: 0.7 })

interface Flight {
  readonly from: Point
  readonly bend: Point
  readonly to: Point
  readonly side: number
  readonly value: number
  readonly queuedAt: number
}

interface InFlight {
  readonly flight: Flight
  readonly tail: number
  readonly head: number
  readonly queued: boolean
}

interface Puck {
  readonly side: number
  readonly value: number
  readonly x: number
  readonly y: number
}

function easeOut(t: number): number {
  return 1 - (1 - t) ** 3
}

function clamp01(t: number): number {
  return Math.min(1, Math.max(0, t))
}

function along(flight: Flight, t: number): Point {
  const u = 1 - t
  return {
    x: u * u * flight.from.x + 2 * u * t * flight.bend.x + t * t * flight.to.x,
    y: u * u * flight.from.y + 2 * u * t * flight.bend.y + t * t * flight.to.y,
  }
}

function arc(from: Point, to: Point): Point {
  const dx = to.x - from.x
  const dy = to.y - from.y
  const middle = { x: (from.x + to.x) / 2, y: (from.y + to.y) / 2 }
  const outward = middle.x < ARENA.width / 2 ? -1 : 1
  const sign = Math.sign(-dy * outward) || 1
  return { x: middle.x - dy * ARC_BOW * sign, y: middle.y + dx * ARC_BOW * sign }
}

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
}

export function partDrawers(put: Put): Record<string, DrawPart> {
  const pickup = (kind: PickupKind) => (part: PartView, layer: Layer, x: number, y: number) => {
    const length = Math.max(part.size, PICKUP_LENGTH)
    const cos = Math.cos(part.angle)
    const sin = Math.sin(part.angle)
    const middle = length - 2 * PICKUP_END + 2 * PICKUP_MIDDLE_OVERLAP
    const name = `${kind}${part.side}`
    put(`${name}Middle.${layer}`, x, y, part.angle, middle)
    const toEnd = length / 2 - (PICKUP_END - PAD) / 2
    put(`${name}Left.${layer}`, x - cos * toEnd, y - sin * toEnd, part.angle)
    put(`${name}Right.${layer}`, x + cos * toEnd, y + sin * toEnd, part.angle)
    if (layer === 'face') put(`${kind}Badge`, x, y, part.angle)
  }

  const bar = (
    striped: boolean,
    layer: Layer,
    x: number,
    y: number,
    angle: number,
    length: number,
  ) => {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const middle = length - 2 * WALL_END + 2 * WALL_MIDDLE_OVERLAP
    if (middle > 0) put(`wallMiddle.${layer}`, x, y, angle, middle)
    const toEnd = length / 2 - (WALL_END - PAD) / 2
    put(`wallEnd.${layer}`, x - cos * toEnd, y - sin * toEnd, angle)
    put(`wallEnd.${layer}`, x + cos * toEnd, y + sin * toEnd, angle + Math.PI)
    if (!striped || layer !== 'face') return
    const count = Math.max(1, Math.floor((length - 2 * STRIPE_CLEAR) / STRIPE_PERIOD) + 1)
    for (let stripe = 0; stripe < count; stripe++) {
      const along = (stripe - (count - 1) / 2) * STRIPE_PERIOD
      put('wallStripe', x + cos * along, y + sin * along, angle)
    }
  }

  const track = (part: PartView, angle: number, length: number) => {
    const way = part.setting.direction === -1 ? -1 : 1
    const radius = length / 2 - TRACK_RADIUS
    const sweep = Math.min(TRACK_LONGEST, radius * TRACK_SHARE) / radius
    const start = TRACK_LEAD / radius
    const dots = Math.ceil((sweep * radius) / TRACK_SPACING)
    for (const tip of [angle, angle + Math.PI]) {
      for (let dot = 0; dot <= dots; dot++) {
        const at = tip + way * (start + (sweep * dot) / dots)
        put('spinnerTrack', part.x + Math.cos(at) * radius, part.y + Math.sin(at) * radius)
      }
      const head = tip + way * (start + sweep + (ARROW_LENGTH * 0.4) / radius)
      put(
        'spinnerArrow',
        part.x + Math.cos(head) * radius,
        part.y + Math.sin(head) * radius,
        head + (way * Math.PI) / 2,
      )
    }
  }

  return {
    peg: (part, layer, x, y) => {
      if (layer === 'shadow' && barrier(part) !== '') put('pegTape', part.x, part.y)
      put(`peg.${layer}`, x, y)
    },
    bumper: (part, layer, x, y) => put(`bumper${barrier(part)}.${layer}`, x, y),
    dropper: (part, layer, x, y) => put(`dropper${part.side}.${layer}`, x, y + DROPPER_CENTRE_Y),
    wall: (part, layer, x, y) =>
      bar(barrier(part) !== '', layer, x, y, part.angle, Math.max(part.size, SHORTEST_WALL)),
    spinner: (part, layer, x, y) => {
      const angle = part.angle + (part.turned ?? 0)
      const length = Math.max(part.size, SHORTEST_SPINNER)
      if (layer === 'shadow') track(part, angle, length)
      bar(false, layer, x, y, angle, length)
      if (layer === 'face') put('spinnerHub', x, y)
    },
    ...battleParts(put),
    collector: pickup('collector'),
    doubler: pickup('doubler'),
  }
}

function allSprites(sides: SideColours): SpriteDrawing[] {
  return [...toyBoxSprites(sides), ...battleSprites(sides), ...spinnerAndBumperSprites()]
}

export const toyBox: Theme = {
  name: 'toy box',
  weight: 1,
  colours: {
    orange: '#f28c28',
    yellow: '#f0b000',
    green: '#4cb944',
    teal: '#1fa99c',
    blue: '#3a7fe0',
    purple: '#8e5bd6',
    pink: '#e2489f',
    red: '#e0383a',
  },
  sounds: toyBoxSounds,
  effects: {
    marbleReleased: 'nothing',
    marbleLost: 'nothing',
    marbleFaded: 'nothing',
    marbleCollected: 'nothing',
    marbleDoubled: 'flight',
    cannonFired: 'nothing',
    shotsMet: 'nothing',
    blockCracked: 'nothing',
    blockBroke: 'nothing',
    coreCracked: 'nothing',
    coreBroke: 'nothing',
    matchWon: 'crown',
    bumperBoing: 'nothing',
  },
  modeLayers: { coreDestruction: 'empty' },
  furniture: {
    page: '#e6dbc2',
    face: '#fffaf0',
    ink: '#2d2a3a',
    shelf: '#d9c9a6',
    outline: '0.5vmin',
    corner: '2vmin',
    lift: '0.1vmin',
    iconPlate: 'transparent',
  },
  motion: 'smooth',
  pixelGrid: null,
  trayIcons: (sides) =>
    paintTrayIcons(sides.length, allSprites(sides), partDrawers, [
      ...PART.shadow,
      ...PART.raise,
      ...PART.face,
    ]),
  pictures: (sides) =>
    picturePainter(allSprites(sides), partDrawers, [...PART.shadow, ...PART.raise, ...PART.face]),
  bake(renderer, sides) {
    const drawings = allSprites(sides)
    const atlas = bakeAtlas(drawings, PX_PER_STEP)
    const sheet = renderer.loadSheet(atlas.image)
    const backdropImage = paintBackdrop(BACKDROP_PX_PER_STEP)
    const backdrop = renderer.loadSheet(backdropImage)

    const sprites = new Map<string, Sprite>()
    for (const drawing of drawings) {
      const rect = atlas.rects.get(drawing.name)!
      const stretched = isStretched(drawing.name)
      sprites.set(drawing.name, {
        frame: stretched
          ? sheet.frame(rect.x + rect.width / 2 - 0.5, rect.y, 1, rect.height)
          : sheet.frame(rect.x, rect.y, rect.width, rect.height),
        width: drawing.width,
        height: drawing.height,
      })
    }

    const backdropBatch = new SpriteBatch(1)
    backdropBatch.add(
      backdrop.frame(0, 0, backdropImage.width, backdropImage.height),
      ARENA.width / 2,
      ARENA.height / 2,
      ARENA.width,
      ARENA.height,
    )
    const batch = new SpriteBatch(4096)
    const ghostBatch = new SpriteBatch(256)
    const markBatch = new SpriteBatch(1)

    const putInto =
      (into: SpriteBatch): Put =>
      (name, x, y, angle = 0, width) => {
        const sprite = sprites.get(name)
        if (!sprite) throw new Error(`toy box has no sprite called "${name}"`)
        into.add(sprite.frame, x, y, width ?? sprite.width, sprite.height, angle)
      }
    const put = putInto(batch)

    const parts = partDrawers(put)
    const ghostParts = partDrawers(putInto(ghostBatch))

    const drawGhost = (renderer: Renderer, snapshot: Snapshot, { part, refused }: Ghost) => {
      const drawPart = ghostParts[part.kind]
      if (!drawPart) throw new Error(`toy box cannot draw a ghost of a "${part.kind}"`)
      ghostBatch.clear()
      for (const pass of [...PART.raise, ...PART.face]) {
        drawPart(part, pass.layer, part.x + pass.shift.x, part.y + pass.shift.y, snapshot)
      }
      renderer.draw(sheet, ghostBatch, 'normal', refused ? REFUSED_GHOST : GHOST)
      if (!refused) return
      markBatch.clear()
      putInto(markBatch)('refusedMark', part.x, part.y)
      renderer.draw(sheet, markBatch)
    }

    const flights = new Map<string, Flight>()
    let lastStep = -1

    const fly = (snapshot: Snapshot) => {
      if (snapshot.step < lastStep) flights.clear()
      lastStep = snapshot.step
      const partsById = new Map(snapshot.parts.map((part) => [part.id, part]))
      const waiting = new Set<string>()
      for (const queued of snapshot.queued) {
        const key = `${queued.dropper}:${queued.by}:${queued.queuedAt}:${queued.value}`
        waiting.add(key)
        if (flights.has(key)) continue
        const doubler = partsById.get(queued.by)
        const dropper = partsById.get(queued.dropper)
        if (!doubler || !dropper) continue
        const from = { x: doubler.x, y: doubler.y }
        const to = { x: dropper.x, y: dropper.y }
        flights.set(key, { ...queued, from, to, bend: arc(from, to) })
      }
      const inFlight: InFlight[] = []
      for (const [key, flight] of flights) {
        const age = snapshot.step - flight.queuedAt
        const queued = waiting.has(key)
        const tail = easeOut(clamp01((age - TRAIL_LAG_STEPS) / FLIGHT_STEPS))
        if (!queued && tail >= 1) {
          flights.delete(key)
          continue
        }
        const head = queued ? easeOut(clamp01(age / FLIGHT_STEPS)) : 1
        inFlight.push({ flight, tail, head, queued })
      }
      return inFlight
    }

    const trail = (flight: Flight, tail: number, head: number) => {
      const reach = Math.hypot(flight.to.x - flight.from.x, flight.to.y - flight.from.y)
      const dots = Math.min(TRAIL_MOST_DOTS, Math.ceil(((head - tail) * reach) / TRAIL_SPACING))
      for (let dot = 0; dot <= dots; dot++) {
        const share = dots === 0 ? 1 : dot / dots
        const at = along(flight, tail + (head - tail) * share)
        const radius = TRAIL_TAIL_RADIUS + (MARBLE_RADIUS * 1.25 - TRAIL_TAIL_RADIUS) * share
        const sprite = sprites.get(`streak${flight.side}`)!
        batch.add(sprite.frame, at.x, at.y, 2 * radius, 2 * radius)
      }
    }

    return {
      draw(renderer, snapshot, _view, ghost) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        const drawParts = (pass: Pass) => {
          for (const part of snapshot.parts) {
            const drawPart = parts[part.kind]
            if (!drawPart) throw new Error(`toy box cannot draw a "${part.kind}"`)
            if (isBroken(part)) continue
            drawPart(part, pass.layer, part.x + pass.shift.x, part.y + pass.shift.y, snapshot)
          }
        }
        const inFlight = fly(snapshot)
        const pucks: Puck[] = inFlight
          .filter(({ queued }) => queued)
          .map(({ flight, head }) => ({ ...flight, ...along(flight, head) }))
        const drawMarbles = (pass: Pass) => {
          for (const marble of [...snapshot.marbles, ...pucks]) {
            put(
              `marble${marble.side}x${marble.value}.${pass.layer}`,
              marble.x + pass.shift.x,
              marble.y + pass.shift.y,
            )
          }
        }
        const drawShots = (pass: Pass) => {
          for (const shot of snapshot.shots) {
            drawShot(put, shot, pass.layer, shot.x + pass.shift.x, shot.y + pass.shift.y)
          }
        }
        PART.shadow.forEach(drawParts)
        MARBLE.shadow.forEach(drawMarbles)
        SHOT.shadow.forEach(drawShots)
        PART.raise.forEach(drawParts)
        PART.face.forEach(drawParts)
        for (const { flight, tail, head } of inFlight) trail(flight, tail, head)
        MARBLE.raise.forEach(drawMarbles)
        MARBLE.face.forEach(drawMarbles)
        SHOT.raise.forEach(drawShots)
        SHOT.face.forEach(drawShots)
        renderer.draw(sheet, batch)
        if (ghost) drawGhost(renderer, snapshot, ghost)
      },
      release(renderer) {
        renderer.unloadSheet(sheet)
        renderer.unloadSheet(backdrop)
      },
    }
  },
}
