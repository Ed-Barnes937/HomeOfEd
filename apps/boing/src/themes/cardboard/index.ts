import { ARENA, type Snapshot } from '../../engine/index.ts'
import { SHOT_SIZES } from '../everythingDrawn.ts'
import { type Renderer, type SpriteFrame, SpriteBatch, type Tint } from '../renderer.ts'
import { bakeAtlas, type BakedAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type Ghost, type SideColours, type Theme } from '../theme.ts'
import { paintBackdrop } from './backdrop.ts'
import { battleSprites } from './battleSprites.ts'
import { ICON_PLATE_PERCENT, paintTrayIcons, picturePainter } from './canvasPictures.ts'
import {
  isBroken,
  MARBLE,
  PART,
  type Pass,
  partDrawers,
  type Put,
  SHOT,
  tapeDrawer,
} from './drawers.ts'
import { flightTracker, puckOf } from '../flight.ts'
import { confettiOf, confettiSprites, HOP } from './flight.ts'
import { CARD_DARK, CARD_LIGHT, PAPER, TABLE, UNDER_TABLE } from './paper.ts'
import { isStretched } from './slices.ts'
import { cardboardSounds } from './sounds.ts'
import { cardboardSprites } from './sprites.ts'

const PX_PER_STEP = 40
const BACKDROP_PX_PER_STEP = 10

const GHOST: Tint = { towards: [1, 1, 1], amount: 0.3, opacity: 0.6 }
const REFUSED_GHOST: Tint = { towards: [0.55, 0.55, 0.6], amount: 0.85, opacity: 0.5 }

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
}

function allSprites(sides: SideColours): SpriteDrawing[] {
  return [...cardboardSprites(sides), ...battleSprites(sides), ...confettiSprites(sides)]
}

let lastAtlas: { key: string; drawings: SpriteDrawing[]; atlas: BakedAtlas } | null = null

function atlasFor(sides: SideColours) {
  const key = sides.join()
  if (lastAtlas?.key !== key) {
    const drawings = allSprites(sides)
    lastAtlas = { key, drawings, atlas: bakeAtlas(drawings, PX_PER_STEP) }
  }
  return lastAtlas
}

function shotSize(value: number): number {
  return Math.min(Math.max(Math.round(value), 1), SHOT_SIZES)
}

export const cardboard: Theme = {
  name: 'cardboard and paper',
  weight: 0.7,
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
  sounds: cardboardSounds,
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
    page: UNDER_TABLE,
    face: PAPER,
    ink: CARD_DARK,
    shelf: CARD_LIGHT,
    outline: '0.35vmin',
    corner: '1.2vmin',
    lift: '0.14vmin',
    iconPlate: `linear-gradient(${TABLE}, ${TABLE}) top / 100% ${ICON_PLATE_PERCENT}% no-repeat`,
  },
  motion: 'smooth',
  pixelGrid: null,
  trayIcons: (sides) => paintTrayIcons(sides.length, allSprites(sides), partDrawers),
  pictures: (sides) => picturePainter(allSprites(sides), partDrawers),
  bake(renderer, sides) {
    const { drawings, atlas } = atlasFor(sides)
    const sheet = renderer.loadSheet(atlas.image)
    const backdropImage = paintBackdrop(BACKDROP_PX_PER_STEP)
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
      (into: SpriteBatch): Put =>
      (name, x, y, angle = 0, width) => {
        const sprite = sprites.get(name)
        if (!sprite) throw new Error(`cardboard and paper has no sprite called "${name}"`)
        into.add(sprite.frame, x, y, width ?? sprite.width, sprite.height, angle)
      }
    const put = putInto(batch)
    const parts = partDrawers(put)
    const ghostParts = partDrawers(putInto(ghostBatch))
    const ghostTape = tapeDrawer(putInto(ghostBatch))

    const drawGhost = (renderer: Renderer, snapshot: Snapshot, { part, refused }: Ghost) => {
      const drawPart = ghostParts[part.kind]
      if (!drawPart) throw new Error(`cardboard and paper cannot draw a ghost of a "${part.kind}"`)
      ghostBatch.clear()
      ghostTape(part)
      for (const pass of [...PART.stack, ...PART.face]) {
        drawPart(part, pass.layer, part.x + pass.shift.x, part.y + pass.shift.y, snapshot)
      }
      renderer.draw(sheet, ghostBatch, 'normal', refused ? REFUSED_GHOST : GHOST)
      if (!refused) return
      markBatch.clear()
      putInto(markBatch)('refusedMark', part.x, part.y)
      renderer.draw(sheet, markBatch)
    }

    const hops = flightTracker(HOP)

    return {
      draw(renderer, snapshot, _view, ghost) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        const drawParts = (pass: Pass) => {
          for (const part of snapshot.parts) {
            const drawPart = parts[part.kind]
            if (!drawPart) throw new Error(`cardboard and paper cannot draw a "${part.kind}"`)
            if (isBroken(part)) continue
            drawPart(part, pass.layer, part.x + pass.shift.x, part.y + pass.shift.y, snapshot)
          }
        }
        const hopping = hops(snapshot)
        const pucks = hopping.filter(({ queued }) => queued).map(puckOf)
        const confetti = hopping.flatMap((hop) =>
          confettiOf(hop).map((at) => ({ ...at, side: hop.flight.side })),
        )
        const drawConfetti = (pass: Pass) => {
          for (const dot of confetti) {
            put(`confetti${dot.side}.${pass.layer}`, dot.x + pass.shift.x, dot.y + pass.shift.y)
          }
        }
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
            put(
              `shot${shot.side}.${shotSize(shot.value)}.${pass.layer}`,
              shot.x + pass.shift.x,
              shot.y + pass.shift.y,
            )
          }
        }
        PART.shadow.forEach(drawParts)
        MARBLE.shadow.forEach(drawMarbles)
        SHOT.shadow.forEach(drawShots)
        PART.stack.forEach(drawParts)
        PART.face.forEach(drawParts)
        SHOT.shadow.forEach(drawConfetti)
        SHOT.face.forEach(drawConfetti)
        MARBLE.stack.forEach(drawMarbles)
        MARBLE.face.forEach(drawMarbles)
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
