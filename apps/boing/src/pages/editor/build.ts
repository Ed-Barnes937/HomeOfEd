import {
  angleOfTurn,
  ARENA,
  type BoardMap,
  effectiveCaps,
  type MapPart,
  type Mode,
  type PartKind,
  type Point,
  type SettingValue,
  type Shape,
  TURNS_PER_CIRCLE,
} from '../../engine/index.ts'
import { type Ghost } from '../../themes/index.ts'

const FINEST_GRID = 1
const ROUNDING = 1e-9
const STAMP_TURN = 0
const TAP_SLACK = 2

type Placement = Pick<MapPart, 'x' | 'y' | 'turn' | 'size' | 'setting'>

export type RingAction =
  | { readonly type: 'turn'; readonly part: number; readonly by: 1 | -1 }
  | { readonly type: 'resize'; readonly part: number; readonly by: 1 | -1 }
  | { readonly type: 'flip'; readonly part: number; readonly setting: string }
  | { readonly type: 'bin'; readonly part: number }

export type RingButton = RingAction extends infer Action
  ? Action extends RingAction
    ? Omit<Action, 'part'>
    : never
  : never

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

export function move<Build extends BoardMap>(
  build: Build,
  kinds: ReadonlyMap<string, PartKind>,
  mode: Mode,
  part: number,
  to: Point,
): Build | null {
  const landing = movingOf(build, kinds, mode, part, to)
  if (!landing || landing.refused) return null
  const { moving, at } = landing
  if (moving.x === at.x && moving.y === at.y) return build
  const moved = { ...moving, ...at }
  return { ...build, parts: build.parts.map((found) => (found === moving ? moved : found)) }
}

export function movedGhostOf(
  build: BoardMap,
  kinds: ReadonlyMap<string, PartKind>,
  mode: Mode,
  part: number,
  to: Point,
): Ghost | null {
  const landing = movingOf(build, kinds, mode, part, to)
  if (!landing) return null
  const { moving, kind, at, refused } = landing
  return {
    refused,
    part: {
      id: moving.id,
      kind: moving.kind,
      side: mode.sideOf(at),
      ...at,
      angle: angleOfTurn(moving.turn),
      size: moving.size,
      setting: { ...kind.settings, ...moving.setting },
    },
  }
}

function movingOf(
  build: BoardMap,
  kinds: ReadonlyMap<string, PartKind>,
  mode: Mode,
  part: number,
  to: Point,
) {
  const moving = build.parts.find((found) => found.id === part)
  const kind = moving && kinds.get(moving.kind)
  if (!moving || !kind) return null
  const at = keepInside(kind, { ...moving, ...to })
  const side = mode.sideOf(at)
  const crossing = side !== mode.sideOf(moving)
  const taken = build.parts.some(
    (found) =>
      found !== moving && found.kind === moving.kind && found.x === at.x && found.y === at.y,
  )
  const refused = taken || (crossing && supplyOf(build, mode, moving.kind)?.left[side] === 0)
  return { moving, kind, at, refused }
}

export function ringOf(kind: PartKind): readonly RingButton[] {
  const buttons: RingButton[] = []
  if (kind.turns) buttons.push({ type: 'turn', by: -1 }, { type: 'turn', by: 1 })
  if (kind.sizes) buttons.push({ type: 'resize', by: 1 }, { type: 'resize', by: -1 })
  for (const setting of Object.keys(kind.settings ?? {})) buttons.push({ type: 'flip', setting })
  buttons.push({ type: 'bin' })
  return buttons
}

export function change<Build extends BoardMap>(
  build: Build,
  kinds: ReadonlyMap<string, PartKind>,
  action: RingAction,
): Build | null {
  const part = build.parts.find((found) => found.id === action.part)
  const kind = part && kinds.get(part.kind)
  if (!part || !kind) return null
  if (action.type === 'bin') {
    return { ...build, parts: build.parts.filter((found) => found !== part) }
  }
  const changed = changedPart(part, kind, action)
  if (!changed) return null
  const moved = action.type === 'flip' ? changed : { ...changed, ...keepInside(kind, changed) }
  return { ...build, parts: build.parts.map((found) => (found === part ? moved : found)) }
}

function changedPart(
  part: MapPart,
  kind: PartKind,
  action: Exclude<RingAction, { type: 'bin' }>,
): MapPart | null {
  switch (action.type) {
    case 'turn':
      return { ...part, turn: (part.turn + action.by + TURNS_PER_CIRCLE) % TURNS_PER_CIRCLE }
    case 'resize': {
      const sizes = kind.sizes
      if (!sizes) return null
      const size = Math.min(
        Math.max(part.size + action.by * sizes.step, sizes.smallest),
        sizes.largest,
      )
      return size === part.size ? null : { ...part, size }
    }
    case 'flip': {
      const now = { ...kind.settings, ...part.setting }[action.setting]
      if (now === undefined) return null
      return {
        ...part,
        setting: { ...part.setting, [action.setting]: flipped(kind, action.setting, now) },
      }
    }
  }
}

function flipped(kind: PartKind, setting: string, now: SettingValue): SettingValue {
  if (typeof now === 'boolean') return !now
  const choices = kind.settingChoices?.[setting] ?? [now]
  return choices[(choices.indexOf(now) + 1) % choices.length]!
}

export function partAt(
  build: BoardMap,
  kinds: ReadonlyMap<string, PartKind>,
  tap: Point,
): MapPart | null {
  let nearest: { part: MapPart; gap: number; fromCentre: number } | null = null
  for (const part of build.parts) {
    const kind = kinds.get(part.kind)
    if (!kind) continue
    const gap = gapTo(kind, part, tap)
    const fromCentre = Math.hypot(tap.x - part.x, tap.y - part.y)
    if (gap > TAP_SLACK) continue
    if (
      nearest &&
      (gap > nearest.gap || (gap === nearest.gap && fromCentre > nearest.fromCentre))
    ) {
      continue
    }
    nearest = { part, gap, fromCentre }
  }
  return nearest?.part ?? null
}

export function gapTo(kind: PartKind, part: MapPart, tap: Point): number {
  const shape = shapeOf(kind, part)
  const dx = tap.x - part.x
  const dy = tap.y - part.y
  if (!shape) return Math.hypot(dx, dy)
  if (shape.type === 'circle') return Math.max(0, Math.hypot(dx, dy) - shape.radius)
  const angle = angleOfTurn(part.turn)
  const along = Math.abs(dx * Math.cos(angle) + dy * Math.sin(angle)) - shape.halfLength
  const across = Math.abs(dy * Math.cos(angle) - dx * Math.sin(angle)) - shape.halfThickness
  return Math.hypot(Math.max(0, along), Math.max(0, across))
}

export function keepInside(kind: PartKind, placement: Placement): Point {
  const grid = kind.grid ?? FINEST_GRID
  const reach = reachOf(kind, placement)
  return {
    x: snap(placement.x, grid, ARENA.width, reach.x),
    y: snap(placement.y, grid, ARENA.height, reach.y),
  }
}

function shapeOf(kind: PartKind, placement: Placement): Shape | null {
  const placed = {
    id: 0,
    kind: kind.name,
    at: placement,
    turn: placement.turn,
    size: placement.size,
    setting: { ...kind.settings, ...placement.setting },
  }
  return kind.shape(placed) ?? kind.region?.(placed) ?? null
}

function reachOf(kind: PartKind, placement: Placement): Point {
  const shape = shapeOf(kind, placement)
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
