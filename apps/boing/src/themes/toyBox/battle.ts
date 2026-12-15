import { type PartView, type ShotView, type Snapshot } from '../../engine/index.ts'
import { CANNON_FILL_LEVELS, DAMAGE_STAGES, SHOT_VALUES } from './battleSprites.ts'
import { type Layer } from './sprites.ts'

export type Put = (name: string, x: number, y: number, angle?: number, width?: number) => void

export type DrawPart = (
  part: PartView,
  layer: Layer,
  x: number,
  y: number,
  snapshot: Snapshot,
) => void

const FILL_FROM_POOL = [1, 5, 9, 25]

export function barrier(part: PartView): string {
  return part.setting.stopsShots === true ? '.barrier' : ''
}

export function isBroken(part: PartView): boolean {
  return part.health !== undefined && (part.damage ?? 0) >= part.health
}

export function battleParts(put: Put): Record<string, DrawPart> {
  return {
    cannon: (part, layer, x, y, snapshot) => {
      const view = snapshot.cannons.find((cannon) => cannon.id === part.id)
      put(`cannonBarrel${part.side}${barrier(part)}.${layer}`, x, y, view?.angle ?? part.angle)
      const fill = fillOf(snapshot.pools[part.side] ?? 0)
      put(`cannon${part.side}.${fill}${barrier(part)}.${layer}`, x, y)
    },
    block: (part, layer, x, y) =>
      put(`block${part.side}.${stageOf(part)}.${layer}`, x, y, part.angle),
    core: (part, layer, x, y) => put(`core${part.side}.${stageOf(part)}.${layer}`, x, y),
  }
}

export function drawShot(put: Put, shot: ShotView, layer: Layer, x: number, y: number): void {
  const value = Math.min(Math.max(Math.round(shot.value), 1), SHOT_VALUES)
  put(`shot${shot.side}.${value}.${layer}`, x, y)
}

function fillOf(pool: number): number {
  const fill = FILL_FROM_POOL.filter((from) => pool >= from).length
  return Math.min(fill, CANNON_FILL_LEVELS - 1)
}

function stageOf(part: PartView): number {
  const damage = part.damage ?? 0
  const health = part.health ?? 1
  if (damage <= 0) return 0
  return Math.min(1 + Math.floor(((DAMAGE_STAGES - 1) * damage) / health), DAMAGE_STAGES - 1)
}
