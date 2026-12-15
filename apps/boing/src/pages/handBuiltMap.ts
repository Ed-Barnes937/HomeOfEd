import { type MapPart } from '../engine/index.ts'
import { CORE_DESTRUCTION, CURRENT_FORMAT, type SavedMap } from '../maps/index.ts'

const PEG_ROWS = 9

function part(id: number, kind: string, x: number, y: number, size = 0, turn = 0): MapPart {
  return { id, kind, x, y, turn, size }
}

const pegs: MapPart[] = Array.from({ length: PEG_ROWS }, (_, row) =>
  Array.from({ length: 11 - (row % 2) }, (_, column) => ({
    x: 30 + (row % 2) * 3 + column * 6,
    y: 12 + row * 5,
  })),
)
  .flat()
  .map(({ x, y }, i) => part(100 + i, 'peg', x, y))

export const HAND_BUILT_MAP: SavedMap = {
  format: CURRENT_FORMAT,
  mode: CORE_DESTRUCTION,
  mirrorLink: false,
  parts: [
    part(1, 'dropper', 46, 3),
    part(2, 'dropper', 74, 3),
    part(3, 'doubler', 42, 55, 8),
    part(4, 'doubler', 78, 55, 8),
    part(5, 'collector', 54, 69, 8),
    part(6, 'collector', 66, 69, 8),
    ...pegs,
    part(10, 'wall', 40, 60, 24, 2),
    part(11, 'wall', 80, 60, 24, 22),
    part(12, 'wall', 18, 40, 16, 5),
    part(13, 'wall', 102, 40, 16, 19),
    part(21, 'cannon', 8, 25, 0, 0),
    part(22, 'core', 8, 10),
    part(23, 'block', 13, 4),
    part(24, 'block', 13, 10),
    part(25, 'block', 13, 16),
    part(31, 'cannon', 112, 25, 0, 12),
    part(32, 'core', 112, 10),
    part(33, 'block', 107, 4),
    part(34, 'block', 107, 10),
    part(35, 'block', 107, 16),
  ],
}
