import { ARENA, type PartView, type Snapshot } from '../../engine/index.ts'
import { SHOT_SIZES } from '../everythingDrawn.ts'
import { type Renderer, type SpriteFrame, SpriteBatch, type Tint } from '../renderer.ts'
import { bakeAtlas } from '../spriteAtlas.ts'
import { type Ghost, type Theme, damageStageOf, DAMAGE_STAGES } from '../theme.ts'
import {
  BADGE_DROP,
  CANNON_REACH,
  DROPPER_CENTRE_Y,
  FILL_FROM_POOL,
  INK_COLOUR,
  LINE_HALF_THICKNESS,
  paintBackdrop,
  PICKUP_END,
  PICKUP_LENGTH,
  PIXELS_PER_STEP,
  pixelsSprites,
  TABLE,
  TURNS,
} from './sprites.ts'
import { type DrawPart, picturePainter, type Put } from './pictures.ts'
import { pixelsSounds } from './sounds.ts'
import { pixelsTrayIcons } from './trayIcons.ts'

const SHORTEST_WALL = 1
const SHORTEST_SPINNER = 2
const STRIPE_LENGTH = 3
const ARROW_LEAD = 0.75
const FLIGHT_STEPS = 24
const FLIGHT_HOPS = 8
const TRAIL_SPACING = 0.5
const MIDDLE_TUCK = 1 / PIXELS_PER_STEP

const GHOST: Tint = { towards: [1, 1, 1], amount: 0.35, opacity: 0.8 }
const REFUSED_GHOST: Tint = { towards: [0.55, 0.55, 0.6], amount: 0.85, opacity: 0.65 }

const PAGE = '#24245a'
const FACE = '#eaeaff'
const SHELF = '#4a4a9a'
const PLATE_DOWN_TO_THE_DOTS = 'calc(106.25% - var(--part-size) * 0.085)'

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
}

function stepped(angle: number): number {
  const turn = (2 * Math.PI) / TURNS
  return Math.round(angle / turn) * turn
}

interface Puck {
  readonly side: number
  readonly value: number
  readonly x: number
  readonly y: number
}

function flights(snapshot: Snapshot, trail: (puck: Puck) => void): Puck[] {
  const partsById = new Map(snapshot.parts.map((part) => [part.id, part]))
  return snapshot.queued.flatMap((queued) => {
    const doubler = partsById.get(queued.by)
    const dropper = partsById.get(queued.dropper)
    if (!doubler || !dropper) return []
    const hops = Math.floor(((snapshot.step - queued.queuedAt) / FLIGHT_STEPS) * FLIGHT_HOPS)
    const share = Math.min(Math.max(hops, 0), FLIGHT_HOPS) / FLIGHT_HOPS
    const dx = dropper.x - doubler.x
    const dy = dropper.y + DROPPER_CENTRE_Y - doubler.y
    const length = Math.hypot(dx, dy)
    const flown = length * share
    const at = (reach: number) => ({
      side: queued.side,
      value: queued.value,
      x: doubler.x + (length === 0 ? 0 : (dx * reach) / length),
      y: doubler.y + (length === 0 ? 0 : (dy * reach) / length),
    })
    for (let reach = 0; reach < flown; reach += TRAIL_SPACING) trail(at(reach))
    return [at(flown)]
  })
}

function isBroken(part: PartView): boolean {
  return part.health !== undefined && (part.damage ?? 0) >= part.health
}

function barrier(part: PartView): string {
  return part.setting.stopsShots === true ? '.barrier' : ''
}

function partDrawers(put: Put): Record<string, DrawPart> {
  const line = (
    x: number,
    y: number,
    angle: number,
    length: number,
    fill: (at: number) => string,
  ) => {
    const cos = Math.cos(angle)
    const sin = Math.sin(angle)
    const reach = length / 2 - LINE_HALF_THICKNESS
    const pace = 1 / PIXELS_PER_STEP / Math.max(Math.abs(cos), Math.abs(sin))
    const dots = Math.max(1, Math.round((2 * reach) / pace) + 1)
    const along = (dot: number) => (dots === 1 ? 0 : -reach + (2 * reach * dot) / (dots - 1))
    for (let dot = 0; dot < dots; dot++) {
      put('lineInk', x + cos * along(dot), y + sin * along(dot))
    }
    for (let dot = 0; dot < dots; dot++) {
      put(fill(dot), x + cos * along(dot), y + sin * along(dot))
    }
  }

  const pickup = (kind: 'collector' | 'doubler') => (part: PartView) => {
    const length = Math.max(part.size, PICKUP_LENGTH)
    const cos = Math.cos(part.angle)
    const sin = Math.sin(part.angle)
    const toEnd = length / 2 - PICKUP_END / 2
    const name = `${kind}${part.side}`
    put(`${name}Middle`, part.x, part.y, part.angle, length - 2 * PICKUP_END + 2 * MIDDLE_TUCK)
    put(`${name}Left`, part.x - cos * toEnd, part.y - sin * toEnd, part.angle)
    put(`${name}Right`, part.x + cos * toEnd, part.y + sin * toEnd, part.angle)
    const drop = BADGE_DROP[kind]
    put(`${kind}Badge`, part.x - sin * drop, part.y + cos * drop, part.angle)
  }

  const stage = (part: PartView) => DAMAGE_STAGES.indexOf(damageStageOf(part))

  return {
    peg: (part) => put(`peg${barrier(part)}`, part.x, part.y),
    bumper: (part) => put(`bumper${barrier(part)}`, part.x, part.y),
    wall: (part) => {
      const striped = barrier(part) !== ''
      line(part.x, part.y, part.angle, Math.max(part.size, SHORTEST_WALL), (dot) =>
        !striped
          ? 'lineFill'
          : Math.floor(dot / STRIPE_LENGTH) % 2 === 0
            ? 'lineLight'
            : 'lineDark',
      )
    },
    spinner: (part) => {
      const angle = stepped(part.angle + (part.turned ?? 0))
      const length = Math.max(part.size, SHORTEST_SPINNER)
      line(part.x, part.y, angle, length, () => 'lineFill')
      put('hub', part.x, part.y)
      const way = part.setting.direction === -1 ? -1 : 1
      const reach = length / 2 - ARROW_LEAD
      for (const tip of [angle, angle + Math.PI]) {
        const ahead = tip + (way * ARROW_LEAD) / reach
        put(
          'spinArrow',
          part.x + Math.cos(ahead) * reach,
          part.y + Math.sin(ahead) * reach,
          tip + (way * Math.PI) / 2,
        )
      }
    },
    dropper: (part) => put(`dropper${part.side}`, part.x, part.y + DROPPER_CENTRE_Y),
    collector: pickup('collector'),
    doubler: pickup('doubler'),
    cannon: (part, snapshot) => {
      const view = snapshot.cannons.find((cannon) => cannon.id === part.id)
      const angle = stepped(view?.angle ?? part.angle)
      put(
        `cannonBarrel${part.side}`,
        part.x + Math.cos(angle) * CANNON_REACH,
        part.y + Math.sin(angle) * CANNON_REACH,
        angle,
      )
      const pool = snapshot.pools[part.side] ?? 0
      const fill = FILL_FROM_POOL.filter((from) => pool >= from).length
      put(`cannon${part.side}.${fill}${barrier(part)}`, part.x, part.y)
    },
    block: (part) => put(`block${part.side}.${stage(part)}`, part.x, part.y, part.angle),
    core: (part) => put(`core${part.side}.${stage(part)}`, part.x, part.y),
  }
}

export const pixels: Theme = {
  name: 'pixels',
  weight: 0.6,
  colours: {
    orange: '#f28c28',
    yellow: '#f0b000',
    green: '#4cb944',
    teal: '#1fa99c',
    blue: '#3a7fe0',
    purple: '#8e5bd6',
    pink: '#e14277',
    red: '#e0383a',
  },
  sounds: pixelsSounds,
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
    page: PAGE,
    face: FACE,
    ink: INK_COLOUR,
    shelf: SHELF,
    outline: 'max(2px, round(0.5vmin, 1px))',
    corner: '0',
    lift: 'max(1px, round(0.1vmin, 1px))',
    iconPlate: `linear-gradient(${TABLE} ${PLATE_DOWN_TO_THE_DOTS}, transparent 0)`,
  },
  motion: 'stepped',
  pixelGrid: { perStep: PIXELS_PER_STEP, turns: TURNS },
  trayIcons: pixelsTrayIcons,
  pictures: (sides) => picturePainter(pixelsSprites(sides), partDrawers, isBroken),
  bake(renderer, sides) {
    const drawings = pixelsSprites(sides)
    const atlas = bakeAtlas(drawings, PIXELS_PER_STEP)
    const sheet = renderer.loadSheet(atlas.image)
    const backdropImage = paintBackdrop()
    const backdrop = renderer.loadSheet(backdropImage)

    const sprites = new Map<string, Sprite>()
    for (const drawing of drawings) {
      const rect = atlas.rects.get(drawing.name)!
      sprites.set(drawing.name, {
        frame: sheet.frame(rect.x, rect.y, rect.width, rect.height),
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
        if (!sprite) throw new Error(`pixels has no sprite called "${name}"`)
        into.add(sprite.frame, x, y, width ?? sprite.width, sprite.height, angle)
      }
    const put = putInto(batch)
    const parts = partDrawers(put)
    const ghostParts = partDrawers(putInto(ghostBatch))

    const drawGhost = (renderer: Renderer, snapshot: Snapshot, { part, refused }: Ghost) => {
      const drawPart = ghostParts[part.kind]
      if (!drawPart) throw new Error(`pixels cannot draw a ghost of a "${part.kind}"`)
      ghostBatch.clear()
      drawPart(part, snapshot)
      renderer.draw(sheet, ghostBatch, 'normal', refused ? REFUSED_GHOST : GHOST)
      if (!refused) return
      markBatch.clear()
      putInto(markBatch)('refusedMark', part.x, part.y)
      renderer.draw(sheet, markBatch)
    }

    return {
      draw(renderer, snapshot, _view, ghost) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        for (const part of snapshot.parts) {
          const drawPart = parts[part.kind]
          if (!drawPart) throw new Error(`pixels cannot draw a "${part.kind}"`)
          if (isBroken(part)) continue
          drawPart(part, snapshot)
        }
        const pucks = flights(snapshot, (dot) => put(`trail${dot.side}`, dot.x, dot.y))
        for (const marble of [...snapshot.marbles, ...pucks]) {
          put(`marble${marble.side}x${marble.value}`, marble.x, marble.y)
        }
        for (const shot of snapshot.shots) {
          const size = Math.min(Math.max(Math.round(shot.value), 1), SHOT_SIZES)
          put(`shot${shot.side}.${size}`, shot.x, shot.y)
        }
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
