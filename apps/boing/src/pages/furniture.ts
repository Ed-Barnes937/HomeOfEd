import { type CSSProperties } from 'react'

import { type FurnitureStyle } from '../themes/index.ts'

export function furnitureStyle(furniture: FurnitureStyle): CSSProperties {
  return {
    '--furniture-page': furniture.page,
    '--furniture-face': furniture.face,
    '--furniture-ink': furniture.ink,
    '--furniture-shelf': furniture.shelf,
    '--furniture-outline': furniture.outline,
    '--furniture-corner': furniture.corner,
  } as CSSProperties
}
