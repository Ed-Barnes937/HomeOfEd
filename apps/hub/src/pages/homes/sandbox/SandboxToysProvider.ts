import { createContext, useContext } from 'react'

import type { Toy } from './toy.ts'

const ExtraToysContext = createContext<ReadonlyMap<string, Toy>>(new Map())

export const SandboxToysProvider = ExtraToysContext.Provider

export function useExtraToys(): ReadonlyMap<string, Toy> {
  return useContext(ExtraToysContext)
}
