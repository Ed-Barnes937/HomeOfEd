import {
  ARENA,
  ENGINE_CAPS,
  TURNS_PER_CIRCLE,
  type MapPart,
  type PartKind,
  type SettingValue,
} from '../engine/index.ts'
import {
  type LoadResult,
  type Loading,
  type MapContext,
  type SavedMap,
  type Unreadable,
} from './savedMap.ts'
import { checkedName } from './mapName.ts'
import { CURRENT_LOADING } from './upgradeSteps.ts'

type Raw = Record<string, unknown>

function refused(reason: Unreadable): LoadResult {
  return { ok: false, reason }
}

function isRaw(value: unknown): value is Raw {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isWhole(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value)
}

export function loadMapText(
  text: string,
  context: MapContext,
  loading: Loading = CURRENT_LOADING,
): LoadResult {
  try {
    return loadMap(JSON.parse(text), context, loading)
  } catch {
    return refused('damaged')
  }
}

export function loadMap(
  raw: unknown,
  context: MapContext,
  loading: Loading = CURRENT_LOADING,
): LoadResult {
  try {
    return read(raw, context, loading)
  } catch {
    return refused('damaged')
  }
}

function read(raw: unknown, context: MapContext, { current, steps }: Loading): LoadResult {
  if (!isRaw(raw) || !isWhole(raw.format) || raw.format < 1) return refused('damaged')
  if (raw.format > current) return refused('newer')
  let map: Raw = raw
  let format = raw.format
  while (format < current) {
    const step = steps[format]
    const next = step ? step(map) : null
    if (!isRaw(next)) return refused('damaged')
    format += 1
    map = { ...next, format }
  }
  const result = checked(map, context, format)
  return result.ok ? { ...result, upgraded: format !== raw.format } : result
}

function checked(map: Raw, context: MapContext, format: number): LoadResult {
  if (map.mode !== context.mode || typeof map.mirrorLink !== 'boolean') return refused('damaged')
  if (!Array.isArray(map.parts)) return refused('damaged')
  if (map.parts.length > ENGINE_CAPS.parts) return refused('tooBig')
  const kinds = new Map(context.kinds.map((kind) => [kind.name, kind]))
  const parts: MapPart[] = []
  for (const entry of map.parts) {
    const part = checkedPart(entry, kinds)
    if (part === null) return refused('damaged')
    parts.push(part)
  }
  if (new Set(parts.map((part) => part.id)).size !== parts.length) return refused('damaged')
  const name = checkedName(map.name)
  if (name === null) return refused('damaged')
  const saved: SavedMap = {
    format,
    mode: context.mode,
    mirrorLink: map.mirrorLink,
    parts,
    ...(name !== undefined && { name }),
  }
  return { ok: true, map: { ...saved, parts: withAgreedTwins(parts) }, upgraded: false }
}

function checkedPart(entry: unknown, kinds: ReadonlyMap<string, PartKind>): MapPart | null {
  if (!isRaw(entry)) return null
  const { id, kind: name, x, y, turn, size, twin } = entry
  const kind = typeof name === 'string' ? kinds.get(name) : undefined
  if (!kind || !isWhole(id) || !isWhole(x) || !isWhole(y) || !isWhole(turn) || !isWhole(size)) {
    return null
  }
  const insideArena = x >= 0 && x <= ARENA.width && y >= 0 && y <= ARENA.height
  const turnsWithin = turn >= 0 && turn < TURNS_PER_CIRCLE
  const sizeWithin = kind.sizes
    ? size >= kind.sizes.smallest && size <= kind.sizes.largest
    : size === 0
  if (!insideArena || !turnsWithin || !sizeWithin) return null
  if (twin !== undefined && !isWhole(twin)) return null
  const setting = allowedSettings(kind, entry.setting)
  return {
    id,
    kind: kind.name,
    x,
    y,
    turn,
    size,
    ...(Object.keys(setting).length > 0 && { setting }),
    ...(twin !== undefined && { twin }),
  }
}

function allowedSettings(kind: PartKind, asked: unknown): Record<string, SettingValue> {
  if (!isRaw(asked)) return {}
  const allowed: Record<string, SettingValue> = {}
  for (const [name, fallback] of Object.entries(kind.settings ?? {})) {
    const value = asked[name]
    const choices = kind.settingChoices?.[name]
    const fits =
      typeof fallback === 'boolean'
        ? typeof value === 'boolean'
        : isWhole(value) && (choices === undefined || choices.includes(value))
    if (fits) allowed[name] = value as SettingValue
  }
  return allowed
}

function withAgreedTwins(parts: readonly MapPart[]): MapPart[] {
  const byId = new Map(parts.map((part) => [part.id, part]))
  return parts.map((part) => {
    if (part.twin === undefined) return part
    const partner = byId.get(part.twin)
    if (partner && partner.id !== part.id && partner.twin === part.id) return part
    const plain: { -readonly [Key in keyof MapPart]: MapPart[Key] } = { ...part }
    delete plain.twin
    return plain
  })
}
