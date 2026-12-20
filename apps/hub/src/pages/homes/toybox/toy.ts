import type { ComponentType } from 'react'

import type { AppEntry } from '../../appRegistry.ts'

export interface ToySize {
  width: number
  height: number
}

export interface ToyArtProps {
  app: AppEntry
  hot?: boolean
}

export interface Toy {
  size: ToySize
  Art: ComponentType<ToyArtProps>
}
