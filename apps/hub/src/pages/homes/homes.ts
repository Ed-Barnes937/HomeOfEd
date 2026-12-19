import type { ComponentType } from 'react'

import { CardsThumbnail } from './polish/CardsThumbnail.tsx'
import type { Theme } from '../useColourTheme.ts'

export interface HomeProps {
  theme: Theme
  setTheme: (next: Theme | ((prev: Theme) => Theme)) => void
}

export interface HomeEntry {
  id: string
  label: string
  load: () => Promise<{ default: ComponentType<HomeProps> }>
  thumbnail: ComponentType | null
}

export const HOMES: readonly HomeEntry[] = [
  {
    id: 'polish',
    label: 'Cards',
    load: () => import('./polish/PolishHome.tsx'),
    thumbnail: CardsThumbnail,
  },
]

export const DEFAULT_HOME = 'polish'
