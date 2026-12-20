import type { ComponentType } from 'react'

import { ConsoleThumbnail } from './console/ConsoleThumbnail.tsx'
import { CardsThumbnail } from './polish/CardsThumbnail.tsx'
import type { Theme } from '../useColourTheme.ts'
import { SandboxThumbnail } from './sandbox/SandboxThumbnail.tsx'
import { ToyboxThumbnail } from './toybox/ToyboxThumbnail.tsx'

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
  {
    id: 'sandbox',
    label: 'Sandbox',
    load: () => import('./sandbox/SandboxHome.tsx'),
    thumbnail: SandboxThumbnail,
  },
  {
    id: 'console',
    label: 'Console',
    load: () => import('./console/ConsoleHome.tsx'),
    thumbnail: ConsoleThumbnail,
  },
  {
    id: 'toybox',
    label: 'Toy box',
    load: () => import('./toybox/ToyboxHome.tsx'),
    thumbnail: ToyboxThumbnail,
  },
]

export const DEFAULT_HOME = 'sandbox'
