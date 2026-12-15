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
    part(3, 'doubler', 42, 55),
    part(4, 'doubler', 78, 55),
    part(5, 'collector', 54, 69),
    part(6, 'collector', 66, 69),
    ...pegs,
    part(10, 'wall', 40, 60, 24, 2),
    part(11, 'wall', 80, 60, 24, -2),
    part(12, 'wall', 18, 40, 16, 5),
    part(13, 'wall', 102, 40, 16, -5),
  ],
}
