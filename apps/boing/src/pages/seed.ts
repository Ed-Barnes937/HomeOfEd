import { createContext } from 'react'

export const SeedContext = createContext<(() => number) | undefined>(undefined)
