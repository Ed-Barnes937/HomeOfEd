import { coreDestructionMapContext } from './coreDestructionContext.ts'
import { loadMap } from './loadMap.ts'
import { CORE_DESTRUCTION, CURRENT_FORMAT, type SavedMap } from './savedMap.ts'
import doublerLoop from './starters/doublerLoop.json' with { type: 'json' }
import fortress from './starters/fortress.json' with { type: 'json' }
import plain from './starters/plain.json' with { type: 'json' }

function starter(name: string, raw: unknown): SavedMap {
  const loaded = loadMap(raw, coreDestructionMapContext)
  if (!loaded.ok) throw new Error(`the ${name} starter no longer loads: ${loaded.reason}`)
  return loaded.map
}

export const PLAIN_STARTER = starter('plain', plain)

export const DOUBLER_LOOP_STARTER = starter('doubler loop', doublerLoop)

export const FORTRESS_STARTER = starter('fortress', fortress)

export const STARTERS: Readonly<Record<string, SavedMap>> = {
  plain: PLAIN_STARTER,
  doublerLoop: DOUBLER_LOOP_STARTER,
  fortress: FORTRESS_STARTER,
}

export const EMPTY_ARENA: SavedMap = {
  format: CURRENT_FORMAT,
  mode: CORE_DESTRUCTION,
  mirrorLink: true,
  parts: [],
}
