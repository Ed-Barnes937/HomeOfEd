import { loadMapText } from './loadMap.ts'
import { type MapContext, type SavedMap } from './savedMap.ts'
import { type Shelf } from './shelf.ts'

export const MAP_FILE_MAX_BYTES = 96 * 1024

export interface TakenFiles {
  readonly added: number
  readonly refused: number
}

const NOT_IN_FILE_NAMES = /[<>:"/\\|?*\p{Cc}]/gu

export function mapFileName(map: SavedMap, position: number): string {
  const safe = (map.name ?? '')
    .replace(NOT_IN_FILE_NAMES, '')
    .replace(/\s+/g, ' ')
    .replace(/^[\s.]+|[\s.]+$/g, '')
  return safe === '' ? `boing-map-${position}.json` : `${safe}.json`
}

export function mapFileText(map: SavedMap): string {
  return JSON.stringify(map)
}

export async function readMapFileText(file: {
  readonly size: number
  text(): Promise<string>
}): Promise<string | null> {
  if (file.size > MAP_FILE_MAX_BYTES) return null
  return file.text().catch(() => null)
}

export function takeMapFiles(
  shelf: Shelf,
  texts: readonly (string | null)[],
  context: MapContext,
): TakenFiles {
  let added = 0
  for (const text of texts) {
    const result = text === null ? null : loadMapText(text, context)
    if (result?.ok && shelf.add(result.map) !== null) added += 1
  }
  return { added, refused: texts.length - added }
}
