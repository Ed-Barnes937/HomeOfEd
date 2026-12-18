import { type BoardMap, type Mode } from '../../engine/index.ts'

const CORE = 'core'
const CHAIN = ['dropper', 'collector', 'cannon'] as const
const HINT_ORDER = [CORE, ...CHAIN]

function sidesLacking(build: BoardMap, mode: Mode, kind: string): number[] {
  return Array.from({ length: mode.sides }, (_, side) => side).filter(
    (side) => !build.parts.some((part) => part.kind === kind && mode.sideOf(part) === side),
  )
}

export function coreless(build: BoardMap, mode: Mode): number[] {
  return sidesLacking(build, mode, CORE)
}

export function hintedKinds(
  build: BoardMap,
  mode: Mode,
  playedAMatch: boolean,
): ReadonlySet<string> {
  if (build.parts.length === 0) return new Set(playedAMatch ? [] : [CORE])
  const hinted = new Set<string>(CHAIN.filter((kind) => sidesLacking(build, mode, kind).length > 0))
  const next = HINT_ORDER.find((kind) => sidesLacking(build, mode, kind).length > 0)
  if (!playedAMatch && next) hinted.add(next)
  return hinted
}
