import {
  ARENA,
  type BoardMap,
  effectiveCaps,
  type MapPart,
  type Mode,
  type PartKind,
  type Point,
} from '../../engine/index.ts'

const FINEST_GRID = 1

export interface Supply {
  readonly limit: number
  readonly left: readonly number[]
}

export function supplyOf(build: BoardMap, mode: Mode, kind: string): Supply | null {
  const limit = mode.limitsPerSide[kind]
  if (limit === undefined) return null
  const left = Array.from({ length: mode.sides }, () => limit)
  for (const part of build.parts) {
    if (part.kind !== kind) continue
    const side = mode.sideOf(part)
    left[side] = Math.max(0, left[side]! - 1)
  }
  return { limit, left }
}

export function stamp<Build extends BoardMap>(
  build: Build,
  kind: PartKind,
  tap: Point,
  mode: Mode,
): Build | null {
  const grid = kind.grid ?? FINEST_GRID
  const at = { x: snap(tap.x, grid, ARENA.width), y: snap(tap.y, grid, ARENA.height) }
  if (build.parts.some((part) => part.kind === kind.name && part.x === at.x && part.y === at.y)) {
    return build
  }
  if (build.parts.length >= effectiveCaps(mode.rules.caps).parts) return null
  if (supplyOf(build, mode, kind.name)?.left[mode.sideOf(at)] === 0) return null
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
