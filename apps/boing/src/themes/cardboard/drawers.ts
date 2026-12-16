import { type PartView, type Snapshot } from '../../engine/index.ts'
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
import { standInParts } from './standIns.ts'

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
const TAPE_CLEAR = 0.6

function stackOf(depth: number, shadow: Shift, card: readonly (readonly [Layer, number])[]) {
  return {
    shadow: [{ layer: 'shadow' as const, shift: shadow }],
    stack: card.map(([layer, share]) => ({ layer, shift: { x: 0, y: depth * share } })),
    face: [{ layer: 'face' as const, shift: { x: 0, y: 0 } }],
  }
}

export const PART = stackOf(0.36, { x: 0.22, y: 0.5 }, [
  ['cardDark', 1],
  ['cardLight', 0.8],
  ['cardLight', 0.6],
  ['cardDark', 0.4],
  ['cardLight', 0.2],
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

export function partDrawers(put: Put): Record<string, DrawPart> {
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

  return {
    peg: (part, layer, x, y) => {
      if (layer === 'shadow' && stopsShots(part)) put('pegTape', part.x, part.y)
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
    ...standInParts(put),
  }
}
