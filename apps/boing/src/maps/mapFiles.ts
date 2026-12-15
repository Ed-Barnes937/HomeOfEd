import { loadMapText } from './loadMap.ts'
import { type MapContext, type SavedMap } from './savedMap.ts'
import { type Shelf } from './shelf.ts'

export interface TakenFiles {
  readonly added: number
  readonly refused: number
}

export function mapFileText(map: SavedMap): string {
  return JSON.stringify(map)
}

export function takeMapFiles(
  shelf: Shelf,
  texts: readonly string[],
  context: MapContext,
): TakenFiles {
  let added = 0
  for (const text of texts) {
    const result = loadMapText(text, context)
    if (result.ok && shelf.add(result.map) !== null) added += 1
  }
  return { added, refused: texts.length - added }
}
