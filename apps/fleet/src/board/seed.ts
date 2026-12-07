import { createContext } from 'react'

export const SeedContext = createContext<() => number>(() => Math.floor(Math.random() * 2 ** 31))
