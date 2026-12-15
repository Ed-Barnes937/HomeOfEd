import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { loadMap } from './loadMap.ts'
import { CORE_DESTRUCTION, CURRENT_FORMAT, type SavedMap } from './savedMap.ts'
import plain from './starters/plain.json' with { type: 'json' }

function starter(name: string, raw: unknown): SavedMap {
  const loaded = loadMap(raw, coreDestructionMapContext)
  if (!loaded.ok) throw new Error(`the ${name} starter no longer loads: ${loaded.reason}`)
  return loaded.map
}

export const PLAIN_STARTER = starter('plain', plain)

export const STARTERS: Readonly<Record<string, SavedMap>> = { plain: PLAIN_STARTER }

export const EMPTY_ARENA: SavedMap = {
  format: CURRENT_FORMAT,
  mode: CORE_DESTRUCTION,
  mirrorLink: true,
  parts: [],
}
