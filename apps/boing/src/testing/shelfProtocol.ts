import { type MemoryStorage, type Shelf } from '../maps/index.ts'

export const BOING_SHELF_KEY = '__boingShelf'

export const BOING_RELOAD_KEY = '__boingReload'

export interface BoingShelfHook {
  readonly shelf: Shelf
  readonly storage: MemoryStorage
}
