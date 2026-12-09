import { createContext } from 'react'

import { builtThemes, type BuiltTheme } from './registry.ts'

export const ThemesContext = createContext<readonly BuiltTheme[]>(builtThemes)
