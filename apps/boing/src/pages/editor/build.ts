import {
  ARENA,
  type BoardMap,
  type MapPart,
  type PartKind,
  type Point,
} from '../../engine/index.ts'

const FINEST_GRID = 1

export function stamp(build: BoardMap, kind: PartKind, tap: Point): BoardMap {
  const grid = kind.grid ?? FINEST_GRID
  const at = { x: snap(tap.x, grid, ARENA.width), y: snap(tap.y, grid, ARENA.height) }
  if (build.parts.some((part) => part.kind === kind.name && part.x === at.x && part.y === at.y)) {
    return build
  }
  const part: MapPart = {
    id: nextId(build),
    kind: kind.name,
    ...at,
    turn: 0,
    size: kind.startSize ?? 0,
  }
  return { ...build, parts: [...build.parts, part] }
}

function snap(value: number, grid: number, across: number): number {
  return Math.min(Math.max(Math.round(value / grid) * grid, grid), across - grid)
}

function nextId(build: BoardMap): number {
  return build.parts.reduce((most, part) => Math.max(most, part.id), 0) + 1
}
