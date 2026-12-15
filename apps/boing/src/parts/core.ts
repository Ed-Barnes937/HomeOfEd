import { definePartKind, type PartKind } from '../engine/index.ts'

export function core(health: number): PartKind {
  return definePartKind({
    name: 'core',
    layer: 'shot',
    health,
    shape: () => ({ type: 'circle', radius: 1.5 }),
    initialState: () => ({}),
    onHit(part, _state, hit, world) {
      world.announce('coreCracked', part, hit)
    },
    onBroke(part, _state, hit, world) {
      world.announce('coreBroke', part, hit)
    },
  })
}
