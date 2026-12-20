import { profileStorage } from '@hoe/accounts'
import { createContext } from 'react'

import {
  coreDestructionMapContext,
  createShelf,
  DEVICE_KEY,
  MAP_KEY_PREFIX,
  MemoryStorage,
  type KeyValueStorage,
  type Shelf,
} from '../maps/index.ts'

export const ShelfContext = createContext<Shelf | undefined>(undefined)

let playerShelf: { readonly player: string | null; readonly shelf: Shelf } | undefined

function playerStorage(player: string | null): KeyValueStorage {
  try {
    return profileStorage(window.localStorage, player, {
      keys: [DEVICE_KEY],
      prefixes: [MAP_KEY_PREFIX],
    })
  } catch {
    return new MemoryStorage()
  }
}

export function browserShelf(player: string | null): Shelf {
  if (playerShelf?.player !== player) {
    playerShelf = { player, shelf: createShelf(playerStorage(player), coreDestructionMapContext) }
  }
  return playerShelf.shelf
}
