import { describe, expect, test } from 'vitest'

import {
  contrastRatio,
  deltaE2000,
  fillContrast,
  labOf,
  type Picture,
  tellApart,
} from './tellApart.ts'

function picture(...pixels: (readonly [number, number, number])[]): Picture {
  return {
    width: pixels.length,
    height: 1,
    data: Uint8ClampedArray.from(pixels.flatMap(([r, g, b]) => [r, g, b, 255])),
  }
}

function square(size: number, ...black: (readonly [number, number])[]): Picture {
  const data = new Uint8ClampedArray(size * size * 4).fill(255)
  for (const [x, y] of black) data.fill(0, (y * size + x) * 4, (y * size + x) * 4 + 3)
  return { width: size, height: size, data }
}

const WHITE = [255, 255, 255] as const
const BLACK = [0, 0, 0] as const
const RED = [224, 56, 58] as const
const GREEN = [76, 185, 68] as const

describe('the colour maths', () => {
  test.each([
    [[50, 2.6772, -79.7751], [50, 0, -82.7485], 2.0425],
    [[50, 2.5, 0], [73, 25, -18], 27.1492],
    [[50, 2.5, 0], [61, -5, 29], 22.8977],
    [[22.7233, 20.0904, -46.694], [23.0331, 14.973, -42.5619], 2.0373],
  ] as const)('CIEDE2000 matches the published reference pair %j %j', (one, other, expected) => {
    expect(deltaE2000(one, other)).toBeCloseTo(expected, 3)
  })

  test('sRGB white and red land where CIELAB puts them', () => {
    const white = labOf(255, 255, 255)
    const red = labOf(255, 0, 0)

    expect(white[0]).toBeCloseTo(100, 1)
    expect(Math.abs(white[1]) + Math.abs(white[2])).toBeLessThan(0.1)
    expect(red[0]).toBeCloseTo(53.24, 1)
    expect(red[1]).toBeCloseTo(80.09, 0)
    expect(red[2]).toBeCloseTo(67.2, 0)
  })

  test('the contrast ratio of black on white is 21 and of a colour on itself is 1', () => {
    expect(contrastRatio(BLACK, WHITE)).toBeCloseTo(21, 5)
    expect(contrastRatio(RED, RED)).toBeCloseTo(1, 5)
  })
})

describe('the fill against the backdrop', () => {
  test('is the contrast of the commonest side-coloured pixel against the backdrop under it', () => {
    const GREY = [128, 128, 128] as const
    const thing = picture(BLACK, WHITE, WHITE, WHITE, RED)
    const otherSide = picture(BLACK, GREEN, GREEN, GREEN, GREEN)
    const backdrop = picture(WHITE, GREY, GREY, GREY, BLACK)

    expect(fillContrast(thing, otherSide, backdrop)).toBeCloseTo(contrastRatio(WHITE, GREY), 5)
  })
})

describe('telling two pictures apart', () => {
  test('identical pictures do not tell apart at all', () => {
    expect(tellApart(picture(RED, WHITE), picture(RED, WHITE))).toBe(0)
  })

  test('a thing as big as a glance patch tells apart by its whole difference, however much backdrop is shared', () => {
    const thing = square(8, [0, 0], [1, 0], [0, 1], [1, 1])

    expect(tellApart(thing, square(8))).toBeCloseTo(100, 0)
  })

  test('a speck smaller than a glance patch counts for less than one that fills it', () => {
    const speck = tellApart(square(8, [0, 0]), square(8))
    const patch = tellApart(square(8, [0, 0], [1, 0], [0, 1], [1, 1]), square(8))

    expect(speck).toBeGreaterThan(0)
    expect(speck).toBeLessThan(patch * 0.6)
  })

  test('red and green tell apart in normal vision but nearly collapse for a deuteranope', () => {
    const normal = tellApart(picture(RED), picture(GREEN))
    const deutan = tellApart(picture(RED), picture(GREEN), 'deutan')
    const tritan = tellApart(picture(RED), picture(GREEN), 'tritan')

    expect(normal).toBeGreaterThan(60)
    expect(deutan).toBeLessThan(15)
    expect(tritan).toBeGreaterThan(40)
  })

  test('a grey looks the same in every vision', () => {
    for (const vision of ['protan', 'deutan', 'tritan'] as const) {
      expect(tellApart(picture([128, 128, 128]), picture([128, 128, 128]), vision)).toBe(0)
      expect(tellApart(picture([128, 128, 128]), picture(WHITE), vision)).toBeCloseTo(
        tellApart(picture([128, 128, 128]), picture(WHITE)),
        0,
      )
    }
  })
})
