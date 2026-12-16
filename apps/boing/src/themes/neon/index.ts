import { ARENA, MARBLE_RADIUS, type Point, type Snapshot } from '../../engine/index.ts'
import { type Renderer, type SpriteFrame, SpriteBatch, type Tint } from '../renderer.ts'
import { bakeAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type FurnitureStyle, type Ghost, type SideColours, type Theme } from '../theme.ts'
import { drawShot, isBroken } from '../toyBox/battle.ts'
import { partDrawers } from '../toyBox/index.ts'
import { type Layer } from '../toyBox/sprites.ts'
import { isStretched, paintTrayIcons } from '../toyBox/trayIcons.ts'
import { neonBattleSprites } from './battleSprites.ts'
import { neonPicturePainter } from './pictures.ts'
import { neonSounds } from './sounds.ts'
import { neonSpinnerAndBumperSprites } from './spinnerAndBumperSprites.ts'
import { NEON_LAYERS, neonSprites, NIGHT, paintNeonBackdrop } from './sprites.ts'

const PX_PER_STEP = 40
const BACKDROP_PX_PER_STEP = 10

const FLIGHT_STEPS = 24
const TRAIL_LAG_STEPS = 9
const TRAIL_SPACING = 0.15
const TRAIL_MOST_DOTS = 320
const TRAIL_TAIL_RADIUS = 0.2
const ARC_BOW = 0.22

const FURNITURE: FurnitureStyle = {
  page: '#0b0a16',
  face: NIGHT,
  ink: '#cfd4ff',
  shelf: '#12102a',
  outline: '0.35vmin',
  corner: '2vmin',
  lift: '0.05vmin',
  iconPlate: `linear-gradient(${NIGHT} 0 0) top / 100% 88% no-repeat`,
}

interface Pass {
  readonly layer: Layer
  readonly shift: { readonly x: number; readonly y: number }
}

const [GLOW_PASS_ON_SHADOW, LINE_PASS_ON_FACE] = NEON_LAYERS.map((layer): Pass => ({
  layer,
  shift: { x: 0, y: 0 },
})) as [Pass, Pass]
const PASSES = [GLOW_PASS_ON_SHADOW, LINE_PASS_ON_FACE]

const GHOST: Tint = { towards: [1, 1, 1], amount: 0.2, opacity: 0.55 }
const REFUSED_GHOST: Tint = { towards: [0.4, 0.4, 0.45], amount: 0.85, opacity: 0.4 }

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

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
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

function allSprites(sides: SideColours): SpriteDrawing[] {
  return [...neonSprites(sides), ...neonBattleSprites(sides), ...neonSpinnerAndBumperSprites()]
}

export const neon: Theme = {
  name: 'neon',
  weight: 0.6,
  colours: {
    orange: '#ff8a1c',
    yellow: '#ffe11a',
    green: '#3dff5a',
    teal: '#16f0d0',
    blue: '#3d8bff',
    purple: '#a95cff',
    pink: '#ff4aa6',
    red: '#ff3a3a',
  },
  sounds: neonSounds,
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
  furniture: FURNITURE,
  motion: 'smooth',
  pixelGrid: null,
  trayIcons: (sides) => paintTrayIcons(sides.length, allSprites(sides), partDrawers, PASSES),
  pictures: (sides) => neonPicturePainter(allSprites(sides), partDrawers, PASSES),
  bake(renderer, sides) {
    const drawings = allSprites(sides)
    const atlas = bakeAtlas(drawings, PX_PER_STEP)
    const sheet = renderer.loadSheet(atlas.image)
    const backdropImage = paintNeonBackdrop(BACKDROP_PX_PER_STEP)
    const backdrop = renderer.loadSheet(backdropImage)

    const sprites = new Map<string, Sprite>()
    for (const drawing of drawings) {
      const rect = atlas.rects.get(drawing.name)!
      sprites.set(drawing.name, {
        frame: isStretched(drawing.name)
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
      (into: SpriteBatch) =>
      (name: string, x: number, y: number, angle = 0, width?: number) => {
        const sprite = sprites.get(name)
        if (!sprite) throw new Error(`neon has no sprite called "${name}"`)
        into.add(sprite.frame, x, y, width ?? sprite.width, sprite.height, angle)
      }
    const put = putInto(batch)
    const parts = partDrawers(put)
    const ghostParts = partDrawers(putInto(ghostBatch))

    const drawGhost = (renderer: Renderer, snapshot: Snapshot, { part, refused }: Ghost) => {
      const drawPart = ghostParts[part.kind]
      if (!drawPart) throw new Error(`neon cannot draw a ghost of a "${part.kind}"`)
      ghostBatch.clear()
      for (const pass of PASSES) drawPart(part, pass.layer, part.x, part.y, snapshot)
      renderer.draw(sheet, ghostBatch, 'additive', refused ? REFUSED_GHOST : GHOST)
      if (!refused) return
      markBatch.clear()
      putInto(markBatch)('refusedMark', part.x, part.y)
      renderer.draw(sheet, markBatch, 'additive')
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
      const sprite = sprites.get(`streak${flight.side}`)!
      for (let dot = 0; dot <= dots; dot++) {
        const share = dots === 0 ? 1 : dot / dots
        const at = along(flight, tail + (head - tail) * share)
        const radius = TRAIL_TAIL_RADIUS + (MARBLE_RADIUS * 1.25 - TRAIL_TAIL_RADIUS) * share
        batch.add(sprite.frame, at.x, at.y, 2 * radius, 2 * radius)
      }
    }

    return {
      draw(renderer, snapshot, _view, ghost) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        const inFlight = fly(snapshot)
        const pucks = inFlight
          .filter(({ queued }) => queued)
          .map(({ flight, head }) => ({ ...flight, ...along(flight, head) }))
        for (const pass of PASSES) {
          for (const part of snapshot.parts) {
            const drawPart = parts[part.kind]
            if (!drawPart) throw new Error(`neon cannot draw a "${part.kind}"`)
            if (isBroken(part)) continue
            drawPart(part, pass.layer, part.x, part.y, snapshot)
          }
          if (pass === LINE_PASS_ON_FACE) {
            for (const { flight, tail, head } of inFlight) trail(flight, tail, head)
          }
          for (const marble of [...snapshot.marbles, ...pucks]) {
            put(`marble${marble.side}x${marble.value}.${pass.layer}`, marble.x, marble.y)
          }
          for (const shot of snapshot.shots) drawShot(put, shot, pass.layer, shot.x, shot.y)
        }
        renderer.draw(sheet, batch, 'additive')
        if (ghost) drawGhost(renderer, snapshot, ghost)
      },
      release(renderer) {
        renderer.unloadSheet(sheet)
        renderer.unloadSheet(backdrop)
      },
    }
  },
}
