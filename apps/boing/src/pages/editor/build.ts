import {
  angleOfTurn,
  ARENA,
  type BoardMap,
  effectiveCaps,
  type MapPart,
  type Mode,
  type PartKind,
  type Point,
  type Shape,
} from '../../engine/index.ts'

const FINEST_GRID = 1
const ROUNDING = 1e-9

type Placement = Pick<MapPart, 'x' | 'y' | 'turn' | 'size' | 'setting'>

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

export function stamp(build: BoardMap, kind: PartKind, tap: Point, mode: Mode): BoardMap | null {
  const at = keepInside(kind, { ...tap, turn: 0, size: kind.startSize ?? 0 })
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

export function keepInside(kind: PartKind, placement: Placement): Point {
  const grid = kind.grid ?? FINEST_GRID
  const reach = reachOf(kind, placement)
  return {
    x: snap(placement.x, grid, ARENA.width, reach.x),
    y: snap(placement.y, grid, ARENA.height, reach.y),
  }
}

function reachOf(kind: PartKind, placement: Placement): Point {
  const placed = {
    id: 0,
    kind: kind.name,
    at: placement,
    turn: placement.turn,
    size: placement.size,
    setting: { ...kind.settings, ...placement.setting },
  }
  const shape: Shape | null = kind.shape(placed) ?? kind.region?.(placed) ?? null
  if (!shape) return { x: 0, y: 0 }
  if (shape.type === 'circle') return { x: shape.radius, y: shape.radius }
  if (kind.spinStepsPerCircle) {
    const sweep = Math.hypot(shape.halfLength, shape.halfThickness)
    return { x: sweep, y: sweep }
  }
  const cos = Math.abs(Math.cos(angleOfTurn(placement.turn)))
  const sin = Math.abs(Math.sin(angleOfTurn(placement.turn)))
  return {
    x: shape.halfLength * cos + shape.halfThickness * sin,
    y: shape.halfLength * sin + shape.halfThickness * cos,
  }
}

function snap(value: number, grid: number, across: number, reach: number): number {
  const least = Math.max(grid, Math.ceil(reach / grid - ROUNDING) * grid)
  const most = Math.min(across - grid, Math.floor((across - reach) / grid + ROUNDING) * grid)
  return Math.min(Math.max(Math.round(value / grid) * grid, least), most)
}

function nextId(build: BoardMap): number {
  return build.parts.reduce((most, part) => Math.max(most, part.id), 0) + 1
}
