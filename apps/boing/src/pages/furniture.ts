import { type CSSProperties } from 'react'

import { type FurnitureStyle, type Motion } from '../themes/index.ts'

const ON_HIGHLIGHT = '#2d2a3a'
const ON_YES_NO = '#fffaf0'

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
    '--furniture-on-yes-no': ON_YES_NO,
    '--furniture-shelf': furniture.shelf,
    '--furniture-outline': furniture.outline,
    '--furniture-corner': furniture.corner,
    '--furniture-lift': furniture.lift,
    '--furniture-icon-plate': furniture.iconPlate,
  } as CSSProperties
}
