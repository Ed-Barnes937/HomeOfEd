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
import { type Ghost } from '../../themes/index.ts'

const FINEST_GRID = 1
const ROUNDING = 1e-9
const STAMP_TURN = 0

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

export function stamp<Build extends BoardMap>(
  build: Build,
  kind: PartKind,
  tap: Point,
  mode: Mode,
): Build | null {
  const landing = landingOf(build, kind, tap, mode)
  if (landing.taken) return build
  if (landing.refused) return null
  const part: MapPart = {
    id: nextId(build),
    kind: kind.name,
    ...landing.at,
    turn: STAMP_TURN,
    size: landing.size,
  }
  return { ...build, parts: [...build.parts, part] }
}

export function ghostOf(build: BoardMap, kind: PartKind, tap: Point, mode: Mode): Ghost {
  const { at, size, refused } = landingOf(build, kind, tap, mode)
  return {
    refused,
    part: {
      id: 0,
      kind: kind.name,
      side: mode.sideOf(at),
      ...at,
      angle: angleOfTurn(STAMP_TURN),
      size,
      setting: { ...kind.settings },
    },
  }
}

function landingOf(build: BoardMap, kind: PartKind, tap: Point, mode: Mode) {
  const size = kind.startSize ?? kind.sizes?.smallest ?? 0
  const at = keepInside(kind, { ...tap, turn: STAMP_TURN, size })
  const taken = build.parts.some(
    (part) => part.kind === kind.name && part.x === at.x && part.y === at.y,
  )
  const refused =
    !taken &&
    (build.parts.length >= effectiveCaps(mode.rules.caps).parts ||
      supplyOf(build, mode, kind.name)?.left[mode.sideOf(at)] === 0)
  return { at, size, taken, refused }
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
