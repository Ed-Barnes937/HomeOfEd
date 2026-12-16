import { type CSSProperties } from 'react'

import { type FurnitureStyle, type Motion } from '../themes/index.ts'

const ON_HIGHLIGHT = '#2d2a3a'

const EASING: Readonly<Record<Motion, string>> = {
  smooth: 'ease-in-out',
  stepped: 'steps(2, jump-none)',
}

export function furnitureStyle(furniture: FurnitureStyle, motion: Motion): CSSProperties {
  return {
    '--motion-easing': EASING[motion],
    '--furniture-page': furniture.page,
    '--furniture-face': furniture.face,
    '--furniture-ink': furniture.ink,
    '--furniture-on-highlight': ON_HIGHLIGHT,
    '--furniture-shelf': furniture.shelf,
    '--furniture-outline': furniture.outline,
    '--furniture-corner': furniture.corner,
    '--furniture-lift': furniture.lift,
  } as CSSProperties
}
