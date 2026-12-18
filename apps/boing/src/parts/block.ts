import { definePartKind, type PartKind } from '../engine/index.ts'

export function block(health: number): PartKind {
  return definePartKind({
    name: 'block',
    layer: 'shot',
    health,
    grid: 2,
    shape: () => ({ type: 'box', halfLength: 1, halfThickness: 1 }),
    initialState: () => ({}),
    onHit(part, _state, hit, world) {
      world.announce('blockCracked', part, hit)
    },
    onBroke(part, _state, hit, world) {
      world.announce('blockBroke', part, hit)
    },
  })
}
