export type Lab = readonly [number, number, number]

export type Rgb = readonly [number, number, number]

export interface Picture {
  readonly width: number
  readonly height: number
  readonly data: Uint8ClampedArray
}

export const VISIONS = ['normal', 'protan', 'deutan', 'tritan'] as const

export type Vision = (typeof VISIONS)[number]

const NOTICEABLE = 2

const SEEN_BY: Readonly<Record<Exclude<Vision, 'normal'>, readonly Rgb[]>> = {
  protan: [
    [0.152286, 1.052583, -0.204868],
    [0.114503, 0.786281, 0.099216],
    [-0.003882, -0.048116, 1.051998],
  ],
  deutan: [
    [0.367322, 0.860646, -0.227968],
    [0.280085, 0.672501, 0.047413],
    [-0.01182, 0.04294, 0.968881],
  ],
  tritan: [
    [1.255528, -0.076749, -0.178779],
    [-0.078411, 0.930809, 0.147602],
    [0.004733, 0.691367, 0.3039],
  ],
}

function linear(channel: number): number {
  const v = channel / 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}

function clamp01(v: number): number {
  return Math.min(1, Math.max(0, v))
}

function seenLinear(vision: Vision, r: number, g: number, b: number): Rgb {
  const rgb: Rgb = [linear(r), linear(g), linear(b)]
  if (vision === 'normal') return rgb
  const [x, y, z] = SEEN_BY[vision]
  const dot = (row: Rgb) => clamp01(row[0] * rgb[0] + row[1] * rgb[1] + row[2] * rgb[2])
  return [dot(x!), dot(y!), dot(z!)]
}

function labOfLinear([r, g, b]: Rgb): Lab {
  const x = (0.4124 * r + 0.3576 * g + 0.1805 * b) / 0.95047
  const y = 0.2126 * r + 0.7152 * g + 0.0722 * b
  const z = (0.0193 * r + 0.1192 * g + 0.9505 * b) / 1.08883
  const f = (t: number) => (t > 216 / 24389 ? Math.cbrt(t) : ((24389 / 27) * t + 16) / 116)
  return [116 * f(y) - 16, 500 * (f(x) - f(y)), 200 * (f(y) - f(z))]
}

export function labOf(r: number, g: number, b: number, vision: Vision = 'normal'): Lab {
  return labOfLinear(seenLinear(vision, r, g, b))
}

const DEGREES = Math.PI / 180

function hueOf(b: number, a: number): number {
  if (a === 0 && b === 0) return 0
  const hue = Math.atan2(b, a) / DEGREES
  return hue < 0 ? hue + 360 : hue
}

export function deltaE2000([l1, a1, b1]: Lab, [l2, a2, b2]: Lab): number {
  const chromaMean = (Math.hypot(a1, b1) + Math.hypot(a2, b2)) / 2
  const g = 0.5 * (1 - Math.sqrt(chromaMean ** 7 / (chromaMean ** 7 + 25 ** 7)))
  const a1p = (1 + g) * a1
  const a2p = (1 + g) * a2
  const c1 = Math.hypot(a1p, b1)
  const c2 = Math.hypot(a2p, b2)
  const h1 = hueOf(b1, a1p)
  const h2 = hueOf(b2, a2p)
  const chromatic = c1 * c2 !== 0

  let hueStep = 0
  if (chromatic) {
    hueStep = h2 - h1
    if (hueStep > 180) hueStep -= 360
    else if (hueStep < -180) hueStep += 360
  }
  const dL = l2 - l1
  const dC = c2 - c1
  const dH = 2 * Math.sqrt(c1 * c2) * Math.sin((hueStep / 2) * DEGREES)

  const lMean = (l1 + l2) / 2
  const cMean = (c1 + c2) / 2
  let hMean = h1 + h2
  if (chromatic) {
    if (Math.abs(h1 - h2) > 180) hMean += hMean < 360 ? 360 : -360
    hMean /= 2
  }
  const t =
    1 -
    0.17 * Math.cos((hMean - 30) * DEGREES) +
    0.24 * Math.cos(2 * hMean * DEGREES) +
    0.32 * Math.cos((3 * hMean + 6) * DEGREES) -
    0.2 * Math.cos((4 * hMean - 63) * DEGREES)
  const sL = 1 + (0.015 * (lMean - 50) ** 2) / Math.sqrt(20 + (lMean - 50) ** 2)
  const sC = 1 + 0.045 * cMean
  const sH = 1 + 0.015 * cMean * t
  const turn = 30 * Math.exp(-(((hMean - 275) / 25) ** 2))
  const rC = 2 * Math.sqrt(cMean ** 7 / (cMean ** 7 + 25 ** 7))
  const rT = -Math.sin(2 * turn * DEGREES) * rC
  return Math.sqrt((dL / sL) ** 2 + (dC / sC) ** 2 + (dH / sH) ** 2 + rT * (dC / sC) * (dH / sH))
}

function luminance([r, g, b]: Rgb): number {
  return 0.2126 * linear(r) + 0.7152 * linear(g) + 0.0722 * linear(b)
}

export function contrastRatio(one: Rgb, other: Rgb): number {
  const [light, dark] = [luminance(one), luminance(other)].sort((x, y) => y - x)
  return (light! + 0.05) / (dark! + 0.05)
}

function rgbAt(picture: Picture, at: number): Rgb {
  return [picture.data[at]!, picture.data[at + 1]!, picture.data[at + 2]!]
}

function differs(one: Picture, other: Picture, at: number): boolean {
  return deltaE2000(labOf(...rgbAt(one, at)), labOf(...rgbAt(other, at))) > NOTICEABLE
}

export function fillContrast(thing: Picture, otherSide: Picture, backdrop: Picture): number {
  const under = new Map<string, { fill: Rgb; sum: [number, number, number]; count: number }>()
  for (let at = 0; at < thing.data.length; at += 4) {
    if (!differs(thing, otherSide, at)) continue
    const fill = rgbAt(thing, at)
    const key = fill.join()
    const seen = under.get(key) ?? { fill, sum: [0, 0, 0], count: 0 }
    const [r, g, b] = rgbAt(backdrop, at)
    seen.sum[0] += r
    seen.sum[1] += g
    seen.sum[2] += b
    seen.count++
    under.set(key, seen)
  }
  const commonest = [...under.values()].sort((x, y) => y.count - x.count)[0]
  if (!commonest) return 1
  const { fill, sum, count } = commonest
  return contrastRatio(fill, [sum[0] / count, sum[1] / count, sum[2] / count])
}

function patchAt(picture: Picture, x: number, y: number): Rgb {
  const sum = [0, 0, 0]
  let count = 0
  for (const [dx, dy] of [
    [0, 0],
    [1, 0],
    [0, 1],
    [1, 1],
  ] as const) {
    if (x + dx >= picture.width || y + dy >= picture.height) continue
    const at = ((y + dy) * picture.width + x + dx) * 4
    for (let channel = 0; channel < 3; channel++) sum[channel]! += picture.data[at + channel]!
    count++
  }
  return [sum[0]! / count, sum[1]! / count, sum[2]! / count]
}

export function tellApart(one: Picture, other: Picture, vision: Vision = 'normal'): number {
  let strongest = 0
  for (let y = 0; y < one.height; y++) {
    for (let x = 0; x < one.width; x++) {
      const difference = deltaE2000(
        labOf(...patchAt(one, x, y), vision),
        labOf(...patchAt(other, x, y), vision),
      )
      if (difference > strongest) strongest = difference
    }
  }
  return strongest <= NOTICEABLE ? 0 : strongest
}
