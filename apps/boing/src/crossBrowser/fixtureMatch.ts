import type { BoardMap, MapPart } from '../engine/index.ts'
import type { HeadlessMatch } from '../runner/headless/index.ts'

function part(
  id: number,
  kind: string,
  x: number,
  y: number,
  extra: Partial<MapPart> = {},
): MapPart {
  return { id, kind, x, y, turn: 0, size: 0, ...extra }
}

const bothSides: BoardMap = {
  parts: [
    part(1, 'dropper', 30, 2),
    part(7, 'dropper', 20, 2),
    part(2, 'doubler', 20, 14),
    part(3, 'collector', 30, 40),
    part(4, 'cannon', 10, 60),
    part(5, 'block', 50, 66),
    part(6, 'core', 10, 66),
    part(11, 'dropper', 90, 2),
    part(17, 'dropper', 80, 2),
    part(12, 'doubler', 80, 14),
    part(13, 'collector', 90, 40),
    part(14, 'cannon', 110, 66, { turn: 12 }),
    part(18, 'cannon', 100, 66, { turn: 12 }),
    part(15, 'block', 70, 60),
    part(16, 'core', 110, 60),
  ],
}

export const fixtureMatch: HeadlessMatch = {
  map: bothSides,
  seed: 20261215,
  steps: 6000,
  rules: { coreHealth: 6 },
}
