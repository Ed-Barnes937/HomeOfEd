import { ARENA, type Snapshot } from '../../engine/index.ts'
import { type FlightTiming, flightTracker, type InFlight, puckOf, streakOf } from '../flight.ts'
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

const FLIGHT: FlightTiming = { steps: 24, lagSteps: 9, bow: 0.22 }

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

interface Sprite {
  readonly frame: SpriteFrame
  readonly width: number
  readonly height: number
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

    const fly = flightTracker(FLIGHT)

    const trail = (flying: InFlight) => {
      const sprite = sprites.get(`streak${flying.flight.side}`)!
      streakOf(flying, (at, radius) => batch.add(sprite.frame, at.x, at.y, 2 * radius, 2 * radius))
    }

    return {
      draw(renderer, snapshot, _view, ghost) {
        renderer.draw(backdrop, backdropBatch)
        batch.clear()
        const inFlight = fly(snapshot)
        const pucks = inFlight.filter(({ queued }) => queued).map(puckOf)
        for (const pass of PASSES) {
          for (const part of snapshot.parts) {
            const drawPart = parts[part.kind]
            if (!drawPart) throw new Error(`neon cannot draw a "${part.kind}"`)
            if (isBroken(part)) continue
            drawPart(part, pass.layer, part.x, part.y, snapshot)
          }
          if (pass === LINE_PASS_ON_FACE) {
            for (const flying of inFlight) trail(flying)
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
