import { ARENA, type PartView, type Snapshot } from '../../engine/index.ts'
import { bakeAtlas, type BakedAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type PaintPicture, type TrayIcons } from '../theme.ts'
import { paintBackdrop } from './backdrop.ts'
import { DRAWN_PASSES, type DrawPart, isBroken, type Put } from './drawers.ts'
import { isStretched } from './slices.ts'

export const ICON_PLATE_PERCENT = 95
const ICON_PX = 192
const ICON_ATLAS_PX_PER_STEP = 64
const PICTURE_PX_PER_STEP = 4
const PICTURE_ATLAS_PX_PER_STEP = 16

interface Framing {
  readonly across: number
  readonly x?: number
  readonly y?: number
  readonly size?: number
  readonly angle?: number
}

const FRAMING: Readonly<Record<string, Framing>> = {
  dropper: { across: 4, y: 0.4 },
  collector: { across: 9.2, y: -0.2 },
  doubler: { across: 9.2, y: -0.2 },
  cannon: { across: 4.8, x: -0.6, y: 0.4, angle: -Math.PI / 4 },
  block: { across: 3, y: -0.25 },
  core: { across: 4, y: -0.25 },
  peg: { across: 1.8, y: -0.22 },
  wall: { across: 6.4, y: -0.3, size: 7, angle: -Math.PI / 4 },
  spinner: { across: 7.4, size: 6, angle: Math.PI / 4 },
  bumper: { across: 3.2, y: -0.2 },
}

const NOTHING_HAPPENING: Snapshot = {
  step: 0,
  pools: [],
  queued: [],
  parts: [],
  marbles: [],
  cannons: [],
  shots: [],
}

function putOnCanvas(
  context: CanvasRenderingContext2D,
  atlas: BakedAtlas,
  byName: ReadonlyMap<string, SpriteDrawing>,
): Put {
  return (name, x, y, angle = 0, width) => {
    const drawing = byName.get(name)
    const rect = atlas.rects.get(name)
    if (!drawing || !rect) throw new Error(`cardboard and paper has no sprite called "${name}"`)
    const from = isStretched(name) ? { ...rect, x: rect.x + rect.width / 2 - 0.5, width: 1 } : rect
    const drawnWidth = width ?? drawing.width
    context.save()
    context.translate(x, y)
    context.rotate(angle)
    context.drawImage(
      atlas.image,
      from.x,
      from.y,
      from.width,
      from.height,
      -drawnWidth / 2,
      -drawing.height / 2,
      drawnWidth,
      drawing.height,
    )
    context.restore()
  }
}

function canvasOf(width: number, height: number): CanvasRenderingContext2D {
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('could not paint a picture: no 2D canvas')
  return context
}

export function paintTrayIcons(
  sides: number,
  drawings: readonly SpriteDrawing[],
  drawersFor: (put: Put) => Record<string, DrawPart>,
): TrayIcons {
  const atlas = bakeAtlas(drawings, ICON_ATLAS_PX_PER_STEP)
  const byName = new Map(drawings.map((drawing) => [drawing.name, drawing]))
  const icons = new Map<string, string>()

  for (const [kind, framing] of Object.entries(FRAMING)) {
    const context = canvasOf(ICON_PX, ICON_PX)
    const draw = drawersFor(putOnCanvas(context, atlas, byName))[kind]
    if (!draw) throw new Error(`cardboard and paper cannot draw a "${kind}"`)
    const slice = ICON_PX / sides
    for (let side = 0; side < sides; side++) {
      const part: PartView = {
        id: 0,
        kind,
        x: (ARENA.width * (side + 0.5)) / sides,
        y: ARENA.height / 2,
        angle: framing.angle ?? 0,
        size: framing.size ?? 0,
        side,
        setting: {},
      }
      context.save()
      context.beginPath()
      context.rect(side * slice, 0, slice, Math.floor((ICON_PX * ICON_PLATE_PERCENT) / 100))
      context.clip()
      context.translate(ICON_PX / 2, ICON_PX / 2)
      context.scale(ICON_PX / framing.across, ICON_PX / framing.across)
      for (const { layer, shift } of DRAWN_PASSES) {
        draw(part, layer, (framing.x ?? 0) + shift.x, (framing.y ?? 0) + shift.y, NOTHING_HAPPENING)
      }
      context.restore()
    }
    icons.set(kind, context.canvas.toDataURL())
  }
  return icons
}

export function picturePainter(
  drawings: readonly SpriteDrawing[],
  drawersFor: (put: Put) => Record<string, DrawPart>,
): PaintPicture {
  let baked: { atlas: BakedAtlas; backdrop: HTMLCanvasElement } | null = null
  const byName = new Map(drawings.map((drawing) => [drawing.name, drawing]))

  return (snapshot) => {
    baked ??= {
      atlas: bakeAtlas(drawings, PICTURE_ATLAS_PX_PER_STEP),
      backdrop: paintBackdrop(PICTURE_PX_PER_STEP),
    }
    const { atlas, backdrop } = baked
    const context = canvasOf(ARENA.width * PICTURE_PX_PER_STEP, ARENA.height * PICTURE_PX_PER_STEP)
    context.drawImage(backdrop, 0, 0)
    context.scale(PICTURE_PX_PER_STEP, PICTURE_PX_PER_STEP)
    const drawers = drawersFor(putOnCanvas(context, atlas, byName))
    for (const { layer, shift } of DRAWN_PASSES) {
      for (const part of snapshot.parts) {
        const draw = drawers[part.kind]
        if (!draw) throw new Error(`cardboard and paper cannot draw a "${part.kind}"`)
        if (isBroken(part)) continue
        draw(part, layer, part.x + shift.x, part.y + shift.y, snapshot)
      }
    }
    return context.canvas.toDataURL()
  }
}
