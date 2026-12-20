import { type SavedMap } from './savedMap.ts'

export const MAP_NAME_LONGEST = 24

const CONTROL = /\p{Cc}/u
const CONTROLS = /\p{Cc}/gu

function lengthOf(text: string): number {
  return [...text].length
}

export function checkedName(raw: unknown): string | undefined | null {
  if (raw === undefined) return undefined
  if (typeof raw !== 'string' || CONTROL.test(raw)) return null
  const name = raw.trim()
  if (lengthOf(name) > MAP_NAME_LONGEST) return null
  return name === '' ? undefined : name
}

export function typedName(text: string): string {
  return [...text.replace(CONTROLS, '')].slice(0, MAP_NAME_LONGEST).join('')
}

export function named(map: SavedMap, typed: string | undefined): SavedMap {
  const name = typed === undefined ? '' : typedName(typed).trim()
  if (name !== '') return { ...map, name }
  const unnamed: { -readonly [Key in keyof SavedMap]: SavedMap[Key] } = { ...map }
  delete unnamed.name
  return unnamed
}
