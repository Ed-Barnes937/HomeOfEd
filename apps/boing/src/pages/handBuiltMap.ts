import { type BoardMap, type MapPart } from '../engine/index.ts'

const PEG_ROWS = 9

function part(id: number, kind: string, x: number, y: number, size = 0, turn = 0): MapPart {
  return { id, kind, x, y, turn, size }
}

const pegs: MapPart[] = Array.from({ length: PEG_ROWS }, (_, row) =>
  Array.from({ length: 11 }, (_, column) => ({
    x: 28 + (row % 2) * 3 + column * 6,
    y: 12 + row * 5,
  })),
)
  .flat()
  .map(({ x, y }, i) => part(100 + i, 'peg', x, y))

export const HAND_BUILT_MAP: BoardMap = {
  parts: [
    part(1, 'dropper', 46, 3),
    part(2, 'dropper', 74, 3),
    ...pegs,
    part(10, 'wall', 40, 62, 24, 2),
    part(11, 'wall', 80, 62, 24, -2),
    part(12, 'wall', 18, 40, 16, 5),
    part(13, 'wall', 102, 40, 16, -5),
    part(20, 'collector', 55, 69),
    part(21, 'cannon', 8, 30, 0, 0),
    part(22, 'core', 8, 10),
    part(23, 'block', 13, 4),
    part(24, 'block', 13, 10),
    part(25, 'block', 13, 16),
    part(30, 'collector', 65, 69),
    part(31, 'cannon', 112, 10, 0, 12),
    part(32, 'core', 112, 30),
    part(33, 'block', 107, 24),
    part(34, 'block', 107, 30),
    part(35, 'block', 107, 36),
  ],
}
