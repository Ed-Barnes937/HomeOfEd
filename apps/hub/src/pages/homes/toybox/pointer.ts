import { createContext, useContext } from 'react'

export interface PointerAt {
  x: number
  y: number
}

export interface ToyPointer {
  current(): PointerAt | null
  subscribe(listener: (at: PointerAt | null) => void): () => void
}

export interface ToyPointerFeed extends ToyPointer {
  move(x: number, y: number): void
  leave(): void
}

export function createToyPointer(): ToyPointerFeed {
  let at: PointerAt | null = null
  const listeners = new Set<(at: PointerAt | null) => void>()
  const tell = () => listeners.forEach((listener) => listener(at))
  return {
    current: () => at,
    subscribe(listener) {
      listeners.add(listener)
      return () => listeners.delete(listener)
    },
    move(x, y) {
      at = { x, y }
      tell()
    },
    leave() {
      at = null
      tell()
    },
  }
}

const ToyPointerContext = createContext<ToyPointer>(createToyPointer())

export const ToyPointerProvider = ToyPointerContext.Provider

export function useToyPointer(): ToyPointer {
  return useContext(ToyPointerContext)
}
