import { type PartView, type Snapshot } from '../../engine/index.ts'
import { DAMAGE_STAGES, damageStageOf } from '../theme.ts'
import { ARROW_LENGTH, POOL_STEPS, SPINNER_END, TRACK_DOT } from './battleSprites.ts'
import { type Layer } from './paper.ts'
import { putSliced } from './slices.ts'
import {
  DROPPER_CENTRE_Y,
  PICKUP_END,
  PICKUP_LENGTH,
  type PickupKind,
  TAPE_PERIOD,
  WALL_END,
} from './sprites.ts'

export type Put = (name: string, x: number, y: number, angle?: number, width?: number) => void

export type DrawPart = (
  part: PartView,
  layer: Layer,
  x: number,
  y: number,
  snapshot: Snapshot,
) => void

export interface Shift {
  readonly x: number
  readonly y: number
}

export interface Pass {
  readonly layer: Layer
  readonly shift: Shift
}

const SHORTEST_WALL = 1
const SHORTEST_SPINNER = 2
const TAPE_CLEAR = 0.6
const TRACK_SPACING = 0.34
const TRACK_LONGEST = 2.6
const TRACK_SHARE = 0.9
const TRACK_LEAD = 0.35

function stackOf(depth: number, shadow: Shift, card: readonly (readonly [Layer, number])[]) {
  return {
    shadow: [{ layer: 'shadow' as const, shift: shadow }],
    stack: card.map(([layer, share]) => ({ layer, shift: { x: 0, y: depth * share } })),
    face: [{ layer: 'face' as const, shift: { x: 0, y: 0 } }],
  }
}

export const PART = stackOf(0.36, { x: 0.22, y: 0.5 }, [
  ['cardLight', 1],
  ['cardDark', 2 / 3],
  ['cardLight', 1 / 3],
])
export const MARBLE = stackOf(0.14, { x: 0.12, y: 0.3 }, [['cardDark', 1]])
export const SHOT = stackOf(0, { x: 0.22, y: 0.45 }, [])

export const DRAWN_PASSES: readonly Pass[] = [...PART.shadow, ...PART.stack, ...PART.face]

export function stopsShots(part: PartView): boolean {
  return part.setting.stopsShots === true
}

export function isBroken(part: PartView): boolean {
  return part.health !== undefined && (part.damage ?? 0) >= part.health
}

const TAPE_OF: Readonly<Record<string, string>> = {
  peg: 'pegTape',
  cannon: 'cannonTape',
  bumper: 'bumperTape',
}

export function tapeDrawer(put: Put): (part: PartView) => void {
  return (part) => {
    const tape = TAPE_OF[part.kind]
    if (tape && stopsShots(part)) put(tape, part.x, part.y)
  }
}

function fillOf(pool: number): number {
  return POOL_STEPS.filter((step) => pool >= step).length
}

function stageOf(part: PartView): number {
  return DAMAGE_STAGES.indexOf(damageStageOf(part))
}

export function partDrawers(put: Put): Record<string, DrawPart> {
  const tape = tapeDrawer(put)
  const pickup = (kind: PickupKind) => (part: PartView, layer: Layer, x: number, y: number) => {
    const length = Math.max(part.size, PICKUP_LENGTH)
    putSliced(put, `${kind}${part.side}`, layer, x, y, part.angle, length, PICKUP_END)
    if (layer === 'face') put(`${kind}Badge`, x, y, part.angle)
  }

  const wallTape = (x: number, y: number, angle: number, length: number) => {
    const count = Math.max(1, Math.floor((length - 2 * TAPE_CLEAR) / TAPE_PERIOD))
    for (let piece = 0; piece < count; piece++) {
      const along = (piece - (count - 1) / 2) * TAPE_PERIOD
      put('wallTape', x + Math.cos(angle) * along, y + Math.sin(angle) * along, angle)
    }
  }

  const shadowX = PART.shadow[0]!.shift.x
  const shadowY = PART.shadow[0]!.shift.y

  const track = (part: PartView, x: number, y: number, angle: number, length: number) => {
    const way = part.setting.direction === -1 ? -1 : 1
    const radius = length / 2 - TRACK_DOT
    const sweep = Math.min(TRACK_LONGEST, radius * TRACK_SHARE) / radius
    const start = TRACK_LEAD / radius
    const dots = Math.max(1, Math.ceil((sweep * radius) / TRACK_SPACING))
    for (const tip of [angle, angle + Math.PI]) {
      for (let dot = 0; dot <= dots; dot++) {
        const at = tip + way * (start + (sweep * dot) / dots)
        put('spinnerTrack', x + Math.cos(at) * radius, y + Math.sin(at) * radius)
      }
      const head = tip + way * (start + sweep + (ARROW_LENGTH * 0.5) / radius)
      put(
        'spinnerArrow',
        x + Math.cos(head) * radius,
        y + Math.sin(head) * radius,
        head + (way * Math.PI) / 2,
      )
    }
  }

  return {
    peg: (part, layer, x, y) => {
      if (layer === 'shadow') tape(part)
      put(`peg.${layer}`, x, y)
    },
    wall: (part, layer, x, y) => {
      const length = Math.max(part.size, SHORTEST_WALL)
      putSliced(put, 'wall', layer, x, y, part.angle, length, WALL_END)
      if (layer === 'face' && stopsShots(part)) wallTape(x, y, part.angle, length)
    },
    dropper: (part, layer, x, y) => put(`dropper${part.side}.${layer}`, x, y + DROPPER_CENTRE_Y),
    collector: pickup('collector'),
    doubler: pickup('doubler'),
    cannon: (part, layer, x, y, snapshot) => {
      if (layer === 'shadow') tape(part)
      const view = snapshot.cannons.find((cannon) => cannon.id === part.id)
      put(`cannonBarrel${part.side}.${layer}`, x, y, view?.angle ?? part.angle)
      put(`cannon${part.side}.${fillOf(snapshot.pools[part.side] ?? 0)}.${layer}`, x, y)
    },
    block: (part, layer, x, y) =>
      put(`block${part.side}.${stageOf(part)}.${layer}`, x, y, part.angle),
    core: (part, layer, x, y) => put(`core${part.side}.${stageOf(part)}.${layer}`, x, y),
    bumper: (part, layer, x, y) => {
      if (layer === 'shadow') tape(part)
      put(`bumper.${layer}`, x, y)
    },
    spinner: (part, layer, x, y) => {
      const angle = part.angle + (part.turned ?? 0)
      const length = Math.max(part.size, SHORTEST_SPINNER)
      if (layer === 'shadow') track(part, x - shadowX, y - shadowY, angle, length)
      putSliced(put, 'spinner', layer, x, y, angle, length, SPINNER_END)
      if (layer === 'face') put('spinnerHub', x, y)
    },
  }
}
