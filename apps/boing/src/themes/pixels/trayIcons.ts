import { type SideColours, type TrayIcons } from '../theme.ts'
import {
  beside,
  CLEAR,
  centredIn,
  disc,
  mirrored,
  outlined,
  overlaid,
  type Palette,
  type Pixels,
  rising,
  square,
  widthOf,
} from './pixelArt.ts'
import {
  BADGE_DROP,
  BLOCK,
  BUMPER,
  cannonBody,
  COLLECTOR_BADGE,
  COLLECTOR_END,
  COLLECTOR_MIDDLE,
  CORE,
  DOUBLER_BADGE,
  DOUBLER_END,
  DOUBLER_MIDDLE,
  DROPPER,
  FILL_FROM_POOL,
  NEUTRAL,
  PEG,
  PIXELS_PER_STEP,
  sidePalette,
} from './sprites.ts'

const ICON_PX = 192
const MARGIN = 2
const PICKUP_MIDDLES = 5
const LINE_LENGTH = 12

function pickup(end: Pixels, middle: Pixels, badge: Pixels, drop: number): Pixels {
  const body = beside(end, ...Array.from({ length: PICKUP_MIDDLES }, () => middle), mirrored(end))
  return centredIn(body, badge, Math.round(drop * PIXELS_PER_STEP))
}

function cannon(): Pixels {
  const barrel = overlaid(square(10, 10, CLEAR), rising(7, 2, 'D'), 3, 0)
  return outlined(overlaid(barrel, cannonBody(FILL_FROM_POOL.length), 0, 4))
}

function spinner(): Pixels {
  const line = mirrored(rising(LINE_LENGTH, 2, 'n'))
  return outlined(centredIn(line, outlined(disc(4, 'd'))))
}

const SIDE_COLOURED: Readonly<Record<string, Pixels>> = {
  dropper: outlined(DROPPER),
  collector: pickup(COLLECTOR_END, COLLECTOR_MIDDLE, COLLECTOR_BADGE, BADGE_DROP.collector),
  doubler: pickup(DOUBLER_END, DOUBLER_MIDDLE, DOUBLER_BADGE, BADGE_DROP.doubler),
  cannon: cannon(),
  block: BLOCK,
  core: CORE,
}

const NEUTRAL_ART: Readonly<Record<string, Pixels>> = {
  peg: PEG,
  wall: outlined(rising(LINE_LENGTH, 2, 'n')),
  spinner: spinner(),
  bumper: BUMPER,
}

function paintIcon(kind: string, art: Pixels, palettes: readonly Palette[]): string {
  const columns = widthOf(art)
  const rows = art.length
  const zoom = Math.floor(ICON_PX / (Math.max(columns, rows) + 2 * MARGIN))
  const left = Math.floor((ICON_PX - columns * zoom) / 2)
  const top = Math.floor((ICON_PX - rows * zoom) / 2)
  const canvas = document.createElement('canvas')
  canvas.width = ICON_PX
  canvas.height = ICON_PX
  const c = canvas.getContext('2d')
  if (!c) throw new Error('could not paint tray icons: no 2D canvas')
  art.forEach((row, y) => {
    ;[...row].forEach((key, x) => {
      if (key === CLEAR) return
      const colour = palettes[Math.floor((x * palettes.length) / columns)]![key]
      if (!colour) throw new Error(`pixels has no colour for "${key}" in the ${kind} icon`)
      c.fillStyle = colour
      c.fillRect(left + x * zoom, top + y * zoom, zoom, zoom)
    })
  })
  return canvas.toDataURL()
}

export function pixelsTrayIcons(sides: SideColours): TrayIcons {
  const palettes = sides.length > 0 ? sides.map(sidePalette) : [NEUTRAL]
  return new Map([
    ...Object.entries(SIDE_COLOURED).map(
      ([kind, art]) => [kind, paintIcon(kind, art, palettes)] as const,
    ),
    ...Object.entries(NEUTRAL_ART).map(
      ([kind, art]) => [kind, paintIcon(kind, art, [NEUTRAL])] as const,
    ),
  ])
}
