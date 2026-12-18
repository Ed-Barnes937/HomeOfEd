import { ARENA, type PartView, type Snapshot } from '../../engine/index.ts'
import { bakeAtlas, type BakedAtlas, type SpriteDrawing } from '../spriteAtlas.ts'
import { type TrayIcons } from '../theme.ts'
import { type DrawPart, type Put } from './battle.ts'
import { type Layer } from './sprites.ts'

const ICON_PX = 192
const ATLAS_PX_PER_STEP = 64

interface Framing {
  readonly across: number
  readonly x?: number
  readonly y?: number
  readonly size?: number
  readonly angle?: number
}

const FRAMING: Readonly<Record<string, Framing>> = {
  dropper: { across: 4, y: 0.5 },
  collector: { across: 9.2 },
  doubler: { across: 9.2 },
  cannon: { across: 4.8, x: -0.6, y: 0.4, angle: -Math.PI / 4 },
  block: { across: 3 },
  core: { across: 4 },
  peg: { across: 1.8 },
  wall: { across: 6.4, size: 7, angle: -Math.PI / 4 },
  spinner: { across: 6.4, size: 7, angle: Math.PI / 4 },
  bumper: { across: 3.2 },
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

export interface IconPass {
  readonly layer: Layer
  readonly shift: { readonly x: number; readonly y: number }
}

export function isStretched(name: string): boolean {
  return name.includes('Middle.')
}

export function putOnCanvas(
  context: CanvasRenderingContext2D,
  atlas: BakedAtlas,
  byName: ReadonlyMap<string, SpriteDrawing>,
): Put {
  return (name, x, y, angle = 0, width) => {
    const drawing = byName.get(name)
    const rect = atlas.rects.get(name)
    if (!drawing || !rect) throw new Error(`toy box has no sprite called "${name}"`)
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

export function paintTrayIcons(
  sides: number,
  drawings: readonly SpriteDrawing[],
  drawersFor: (put: Put) => Record<string, DrawPart>,
  passes: readonly IconPass[],
): TrayIcons {
  const atlas = bakeAtlas(drawings, ATLAS_PX_PER_STEP)
  const byName = new Map(drawings.map((drawing) => [drawing.name, drawing]))
  const icons = new Map<string, string>()

  for (const [kind, framing] of Object.entries(FRAMING)) {
    const canvas = document.createElement('canvas')
    canvas.width = ICON_PX
    canvas.height = ICON_PX
    const context = canvas.getContext('2d')
    if (!context) throw new Error('could not paint tray icons: no 2D canvas')

    const draw = drawersFor(putOnCanvas(context, atlas, byName))[kind]
    if (!draw) throw new Error(`toy box cannot draw a "${kind}"`)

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
      context.rect(side * slice, 0, slice, ICON_PX)
      context.clip()
      context.translate(ICON_PX / 2, ICON_PX / 2)
      context.scale(ICON_PX / framing.across, ICON_PX / framing.across)
      for (const { layer, shift } of passes) {
        draw(part, layer, (framing.x ?? 0) + shift.x, (framing.y ?? 0) + shift.y, NOTHING_HAPPENING)
      }
      context.restore()
    }
    icons.set(kind, canvas.toDataURL())
  }
  return icons
}
