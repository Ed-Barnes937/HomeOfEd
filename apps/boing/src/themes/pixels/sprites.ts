import { ARENA, MARBLE_RADIUS } from '../../engine/index.ts'
import { MARBLE_VALUES, SHOT_SIZES } from '../everythingDrawn.ts'
import { type SpriteDrawing } from '../spriteAtlas.ts'
import { DAMAGE_STAGES, type SideColours } from '../theme.ts'
import {
  bevelled,
  CLEAR,
  damaged,
  diamond,
  disc,
  mirrored,
  mix,
  outlined,
  overlaid,
  type Palette,
  pixelSprite,
  type Pixels,
  ring,
  square,
} from './pixelArt.ts'

export const PIXELS_PER_STEP = 4
export const TURNS = 32

export const INK_COLOUR = '#07071a'
export const TABLE = '#181838'
const TABLE_TILE = '#1b1b40'
const TABLE_DOT = '#2c2c64'
const TILE = 8
const DOT_EVERY = 4

export const NEUTRAL: Palette = {
  k: INK_COLOUR,
  w: '#ffffff',
  l: '#eaeaff',
  n: '#b0b0e0',
  d: '#6a6aa6',
  r: '#e0483e',
}

export function sidePalette(colour: string): Palette {
  return {
    ...NEUTRAL,
    L: mix(colour, '#ffffff', 0.45),
    S: colour,
    D: mix(colour, INK_COLOUR, 0.45),
  }
}

export const DROPPER_CENTRE_Y = -0.75
export const PICKUP_LENGTH = 8
export const PICKUP_END = 1.5
export const LINE_HALF_THICKNESS = 0.25
export const CANNON_REACH = 1
export const BADGE_DROP = { collector: 0.375, doubler: 0.125 } as const

export const DROPPER: Pixels = [
  'LLLLLLLLLLLL',
  'SSSSSSSSSSSS',
  'SDDDDDDDDDDS',
  '.SDDDDDDDDS.',
  '..SDDDDDDS..',
  '...SDDDDS...',
  '....SDDS....',
  '....SSSS....',
]

export const COLLECTOR_END: Pixels = [
  '.kkkkk',
  'kLLLLL',
  'kSSSSS',
  'kSSSSS',
  'kDDDDD',
  'kkkkkk',
  '.kLSSS',
  '.kLSSS',
  '.kLSSS',
  '.kLSSS',
  '.kLSSS',
  '.kLSSS',
  '.kLSSS',
  '..kSSS',
  '..kDDD',
  '...kkk',
]

export const COLLECTOR_MIDDLE: Pixels = 'kLSSDkSSSSSSSSDk'.split('')

export const DOUBLER_END: Pixels = [
  'kkkkkk',
  'kLLLLL',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kLSSSS',
  'kDDDDD',
  'kkkkkk',
]

export const DOUBLER_MIDDLE: Pixels = 'kLSSSSSSSSSSSSDk'.split('')

export const COLLECTOR_BADGE: Pixels = outlined(['wwwww', '.www.', '..w..'])

export const DOUBLER_BADGE: Pixels = outlined([
  '..w..',
  '.www.',
  'ww.ww',
  '..w..',
  '.www.',
  'ww.ww',
])

const REFUSED_MARK: Pixels = outlined([
  'rr.....rr',
  'rrr...rrr',
  '.rrr.rrr.',
  '..rrrrr..',
  '...rrr...',
  '..rrrrr..',
  '.rrr.rrr.',
  'rrr...rrr',
  'rr.....rr',
])

const SPIN_ARROW: Pixels = outlined(['w..', 'ww.', 'www', 'ww.', 'w..'])

const MARBLE_SIZE = Math.round(2 * MARBLE_RADIUS * PIXELS_PER_STEP) - 1

const SHINE = square(2, 2, 'w')

function marble(value: number): Pixels {
  const body = square(MARBLE_SIZE, MARBLE_SIZE, 'S')
  const shone = value >= 2 ? overlaid(body, SHINE) : body
  const twice = value >= 4 ? overlaid(shone, SHINE, MARBLE_SIZE - 2, MARBLE_SIZE - 2) : shone
  return outlined(twice, value >= 8 ? 'w' : 'k')
}

function shot(value: number): Pixels {
  const size = value + 1
  const body = diamond(size, 'S')
  const core = size >= 5 ? overlaid(body, diamond(size - 4, 'w'), 2, 2) : body
  return outlined(core)
}

const BLOCK_FACE: Pixels = ['LLLLLS', 'LDDDSD', 'LDSSLD', 'LDSSLD', 'LSLLLD', 'SDDDDD']

const BLOCK_DAMAGE: readonly Pixels[] = [
  [],
  ['....kx', '...k..', '...k..', '....k.'],
  ['...kxx', '..k.xx', '.k..k.', '...k..', 'x.k...', 'xxk...'],
]

function gem(lit: boolean): Pixels {
  const face = lit ? 'L' : 'D'
  return overlaid(overlaid(diamond(6, 'D'), diamond(4, face), 1, 1), [lit ? 'w' : 'D'], 2, 2)
}

const CORE_DAMAGE: readonly Pixels[] = [
  [],
  ['......x...', '......k...', '.....k....', '.....k....', '....k.....'],
  [
    '.....xxx..',
    '......xx..',
    '....k..xx.',
    '....k...xx',
    '...k.k....',
    '..k...k...',
    '.k........',
    'xx......k.',
    '.xx....k..',
    '..xx......',
  ],
]

function block(stage: number): Pixels {
  return outlined(damaged(BLOCK_FACE, BLOCK_DAMAGE[stage]!))
}

function core(stage: number): Pixels {
  const face = overlaid(bevelled(disc(10, 'S'), 'S', 'L', 'D'), gem(stage < 2), 2, 2)
  return outlined(damaged(face, CORE_DAMAGE[stage]!))
}

export const BLOCK = block(0)
export const CORE = core(0)
export const FILL_FROM_POOL = [1, 5, 9, 25] as const

const LOAD_PIXELS: readonly (readonly [number, number])[] = [
  [2, 3],
  [3, 3],
  [2, 2],
  [3, 2],
]

export function cannonBody(fill: number): Pixels {
  const empty = overlaid(disc(6, 'S'), square(2, 2, 'D'), 2, 2)
  return LOAD_PIXELS.slice(0, fill).reduce((loaded, [x, y]) => overlaid(loaded, ['w'], x, y), empty)
}

function cannon(fill: number): Pixels {
  return outlined(cannonBody(fill))
}
const BARREL = outlined(overlaid(square(6, 2, 'D'), ['L', 'L'], 5, 0))
export const PEG = outlined(bevelled(disc(4, 'n'), 'n', 'l', 'd'))
export const BUMPER = outlined(overlaid(bevelled(disc(8, 'l'), 'l', 'w', 'n'), ring(6, 'd'), 1, 1))
export const HUB = outlined(disc(4, 'd'))

function barrierAround(pixels: Pixels): Pixels {
  const size = pixels.length + 2
  const dashes = ring(size, 'w').map((row, y) =>
    [...row].map((key, x) => (key !== CLEAR && Math.floor((x + y) / 2) % 2 ? 'd' : key)).join(''),
  )
  return overlaid(dashes, pixels, 1, 1)
}

function sprite(name: string, pixels: Pixels, palette: Palette = NEUTRAL): SpriteDrawing {
  return pixelSprite(name, pixels, palette, PIXELS_PER_STEP)
}

function pickupSprites(kind: string, side: number, end: Pixels, middle: Pixels, palette: Palette) {
  return [
    sprite(`${kind}${side}Left`, end, palette),
    sprite(`${kind}${side}Middle`, middle, palette),
    sprite(`${kind}${side}Right`, mirrored(end), palette),
  ]
}

export function pixelsSprites(sides: SideColours): SpriteDrawing[] {
  return [
    sprite('peg', PEG),
    sprite('peg.barrier', barrierAround(PEG)),
    sprite('bumper', BUMPER),
    sprite('bumper.barrier', barrierAround(BUMPER)),
    sprite('hub', HUB),
    sprite('spinArrow', SPIN_ARROW),
    sprite('lineInk', square(4, 4, 'k')),
    sprite('lineFill', square(2, 2, 'n')),
    sprite('lineLight', square(2, 2, 'w')),
    sprite('lineDark', square(2, 2, 'd')),
    sprite('collectorBadge', COLLECTOR_BADGE),
    sprite('doublerBadge', DOUBLER_BADGE),
    sprite('refusedMark', REFUSED_MARK),
    ...sides.flatMap((colour, side) => {
      const palette = sidePalette(colour)
      return [
        sprite(`dropper${side}`, outlined(DROPPER), palette),
        ...pickupSprites('collector', side, COLLECTOR_END, COLLECTOR_MIDDLE, palette),
        ...pickupSprites('doubler', side, DOUBLER_END, DOUBLER_MIDDLE, palette),
        ...MARBLE_VALUES.map((value) => sprite(`marble${side}x${value}`, marble(value), palette)),
        ...Array.from({ length: SHOT_SIZES }, (_, index) =>
          sprite(`shot${side}.${index + 1}`, shot(index + 1), palette),
        ),
        ...Array.from({ length: FILL_FROM_POOL.length + 1 }, (_, fill) => [
          sprite(`cannon${side}.${fill}`, cannon(fill), palette),
          sprite(`cannon${side}.${fill}.barrier`, barrierAround(cannon(fill)), palette),
        ]).flat(),
        sprite(`cannonBarrel${side}`, BARREL, palette),
        sprite(`trail${side}`, ['L'], palette),
        ...DAMAGE_STAGES.flatMap((_, stage) => [
          sprite(`block${side}.${stage}`, block(stage), palette),
          sprite(`core${side}.${stage}`, core(stage), palette),
        ]),
      ]
    }),
  ]
}

export function paintBackdrop(): HTMLCanvasElement {
  const image = document.createElement('canvas')
  image.width = ARENA.width * PIXELS_PER_STEP
  image.height = ARENA.height * PIXELS_PER_STEP
  const c = image.getContext('2d')
  if (!c) throw new Error('could not paint the backdrop: no 2D canvas')
  c.scale(PIXELS_PER_STEP, PIXELS_PER_STEP)
  c.fillStyle = TABLE
  c.fillRect(0, 0, ARENA.width, ARENA.height)
  c.fillStyle = TABLE_TILE
  for (let y = 0; y < ARENA.height; y += TILE) {
    for (let x = (y / TILE) % 2 === 0 ? 0 : TILE; x < ARENA.width; x += 2 * TILE) {
      c.fillRect(x, y, TILE, TILE)
    }
  }
  c.fillStyle = TABLE_DOT
  for (let y = DOT_EVERY; y < ARENA.height; y += DOT_EVERY) {
    for (let x = DOT_EVERY; x < ARENA.width; x += DOT_EVERY) {
      c.fillRect(x, y, 1 / PIXELS_PER_STEP, 1 / PIXELS_PER_STEP)
    }
  }
  return image
}
