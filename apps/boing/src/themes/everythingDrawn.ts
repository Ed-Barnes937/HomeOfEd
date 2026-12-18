import {
  ARENA,
  type PartKind,
  type PartView,
  type SettingValue,
  type Snapshot,
} from '../engine/index.ts'
import { DAMAGE_STAGES, type Ghost } from './theme.ts'

export const MARBLE_VALUES = [1, 2, 4, 8] as const

export const SHOT_SIZES = 8

const SIDE = 0
export const DRAWN_AT = { x: ARENA.width / 4, y: ARENA.height / 2 }
const DAMAGE_SHARE = { whole: 0, cracked: 0.25, nearlyGone: 0.75 } as const

export interface DrawnState {
  readonly state: string
  readonly snapshot: Snapshot
  readonly ghost: Ghost | null
}

export interface DrawnThing {
  readonly thing: string
  readonly states: readonly DrawnState[]
}

export const EMPTY_BOARD: Snapshot = {
  step: 1,
  pools: [0, 0],
  queued: [],
  parts: [],
  marbles: [],
  cannons: [],
  shots: [],
}

function placed(kind: PartKind, setting = kind.settings ?? {}, damage = 0): PartView {
  return {
    id: 1,
    kind: kind.name,
    side: SIDE,
    ...DRAWN_AT,
    angle: 0,
    size: kind.startSize ?? kind.sizes?.smallest ?? 0,
    setting,
    ...(kind.health === undefined ? {} : { damage, health: kind.health }),
  }
}

function onBoard(part: PartView): Snapshot {
  return { ...EMPTY_BOARD, parts: [part] }
}

function otherValues(value: SettingValue, choices: readonly number[] | undefined) {
  const all: readonly SettingValue[] = choices ?? (typeof value === 'boolean' ? [false, true] : [])
  return all.filter((other) => other !== value)
}

function partStates(kind: PartKind): DrawnState[] {
  const part = placed(kind)
  const health = kind.health
  const settings = Object.entries(kind.settings ?? {})
  return [
    { state: 'placed', snapshot: onBoard(part), ghost: null },
    { state: 'ghost', snapshot: EMPTY_BOARD, ghost: { part, refused: false } },
    { state: 'refused ghost', snapshot: EMPTY_BOARD, ghost: { part, refused: true } },
    ...(health === undefined
      ? []
      : DAMAGE_STAGES.slice(1).map((stage) => ({
          state: stage,
          snapshot: onBoard(placed(kind, part.setting, DAMAGE_SHARE[stage] * health)),
          ghost: null,
        }))),
    ...settings.flatMap(([name, value]) =>
      otherValues(value, kind.settingChoices?.[name]).map((other) => ({
        state: `${name} ${other}`,
        snapshot: onBoard(placed(kind, { ...part.setting, [name]: other })),
        ghost: null,
      })),
    ),
  ]
}

export function everythingDrawn(kinds: readonly PartKind[]): DrawnThing[] {
  return [
    ...kinds.map((kind) => ({ thing: kind.name, states: partStates(kind) })),
    {
      thing: 'marble',
      states: MARBLE_VALUES.map((value) => ({
        state: `${value}`,
        snapshot: {
          ...EMPTY_BOARD,
          marbles: [{ id: 1, side: SIDE, value, dropper: 0, ...DRAWN_AT }],
        },
        ghost: null,
      })),
    },
    {
      thing: 'shot',
      states: Array.from({ length: SHOT_SIZES }, (_, index) => ({
        state: `${index + 1}`,
        snapshot: {
          ...EMPTY_BOARD,
          shots: [{ id: 1, side: SIDE, cannon: 0, value: index + 1, ...DRAWN_AT }],
        },
        ghost: null,
      })),
    },
  ]
}
