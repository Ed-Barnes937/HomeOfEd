import { createContext } from 'react'

import { freshSeed } from '../runner/onScreen/index.ts'

export const SeedContext = createContext<() => number>(freshSeed)
