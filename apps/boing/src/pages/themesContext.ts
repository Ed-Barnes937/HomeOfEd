import { createContext } from 'react'

import { type Theme, THEMES } from '../themes/index.ts'

export const ThemesContext = createContext<readonly Theme[]>(THEMES)
