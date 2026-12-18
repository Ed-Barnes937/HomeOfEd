import { createContext } from 'react'

import {
  coreDestructionMapContext,
  createShelf,
  MemoryStorage,
  type KeyValueStorage,
  type Shelf,
} from '../maps/index.ts'

export const ShelfContext = createContext<Shelf | undefined>(undefined)

let deviceShelf: Shelf | undefined

function deviceStorage(): KeyValueStorage {
  try {
    return window.localStorage
  } catch {
    return new MemoryStorage()
  }
}

export function browserShelf(): Shelf {
  deviceShelf ??= createShelf(deviceStorage(), coreDestructionMapContext)
  return deviceShelf
}
