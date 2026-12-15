import { createShelf, type KeyValueStorage, type Shelf } from './shelf.ts'
import { type Loading, type MapContext } from './savedMap.ts'
import { CURRENT_LOADING } from './upgradeSteps.ts'

export class MemoryStorage implements KeyValueStorage {
  private readonly entries: Map<string, string>
  private writable = true

  constructor(seed: Readonly<Record<string, string>> = {}) {
    this.entries = new Map(Object.entries(seed))
  }

  get length(): number {
    return this.entries.size
  }

  key(index: number): string | null {
    return [...this.entries.keys()][index] ?? null
  }

  keys(): string[] {
    return [...this.entries.keys()]
  }

  getItem(key: string): string | null {
    return this.entries.get(key) ?? null
  }

  setItem(key: string, value: string): void {
    if (!this.writable) throw new Error('storage is full')
    this.entries.set(key, value)
  }

  removeItem(key: string): void {
    this.entries.delete(key)
  }

  refuseWrites(): void {
    this.writable = false
  }
}

export interface InMemoryShelfOptions {
  readonly loading?: Loading
  readonly seed?: Readonly<Record<string, string>>
}

export function inMemoryShelf(
  context: MapContext,
  { loading = CURRENT_LOADING, seed }: InMemoryShelfOptions = {},
): { shelf: Shelf; storage: MemoryStorage } {
  const storage = new MemoryStorage(seed)
  return { shelf: createShelf(storage, context, loading), storage }
}
