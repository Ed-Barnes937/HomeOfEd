import type { AppEntry } from '../../appRegistry.ts'
import type { Theme } from '../../useColourTheme.ts'

export type Look = { c: string; ink: string; win?: string }

const LOOKS: Record<string, Look> = {
  silt: { c: '#e8b45c', ink: '#43290f' },
  boids: { c: '#58b3ea', ink: '#0d3049' },
  fridge: { c: '#ee5d4a', ink: '#fff8ee' },
  wotd: { c: '#f6c443', ink: '#4a3405' },
  espy: { c: '#f08abb', ink: '#4a1330' },
  karesansui: { c: '#5e9c55', ink: '#f8fff0' },
  boop: { c: '#a68aff', ink: '#2a1a58' },
  armoury: { c: '#5a3594', ink: '#f6c94f' },
  fleet: { c: '#18244f', ink: '#eef2ff', win: '#dde4fa' },
  boing: { c: '#14a097', ink: '#fffaf0' },
  heig: { c: '#8f8ea6', ink: '#f6f4fb' },
}

export function lookFor(app: AppEntry): Look {
  return LOOKS[app.id] ?? derivedLook(app.id)
}

const DARK_SHADE = '#0d0c0a'
const DARK_AMOUNT = 0.72
const PROTOTYPE_BLURB_OPACITY = 0.8
const BLURB_CONTRAST = 4.5
const NUDGE_STEPS = 20

type Rgb = [number, number, number]

export function screenFor(app: AppEntry, theme: Theme): string {
  const { c } = lookFor(app)
  return theme === 'light' ? c : toHex(oklabMix(toRgb(c), toRgb(DARK_SHADE), DARK_AMOUNT))
}

export function blurbInkFor(app: AppEntry, theme: Theme): string {
  const screen = toRgb(screenFor(app, theme))
  const ink = blend(toRgb(lookFor(app).ink), screen, PROTOTYPE_BLURB_OPACITY)
  const ends: Rgb[] = [
    [0, 0, 0],
    [1, 1, 1],
  ]
  for (let step = 0; step <= NUDGE_STEPS; step++) {
    for (const towards of ends) {
      const nudged = toHex(blend(towards, ink, step / NUDGE_STEPS))
      if (contrast(toRgb(nudged), screen) >= BLURB_CONTRAST) return nudged
    }
  }
  return toHex(ends.reduce((a, b) => (contrast(a, screen) >= contrast(b, screen) ? a : b)))
}

function derivedLook(id: string): Look {
  const hue = hashOf(id) % 360
  return { c: hslToHex(hue, 0.62, 0.68), ink: hslToHex(hue, 0.6, 0.1) }
}

function hashOf(text: string): number {
  let hash = 2166136261
  for (const char of text) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619)
  return hash >>> 0
}

function hslToHex(hue: number, saturation: number, lightness: number): string {
  const chroma = saturation * Math.min(lightness, 1 - lightness)
  const channel = (n: number): string => {
    const k = (n + hue / 30) % 12
    const value = lightness - chroma * Math.max(-1, Math.min(k - 3, 9 - k, 1))
    return Math.round(value * 255)
      .toString(16)
      .padStart(2, '0')
  }
  return `#${channel(0)}${channel(8)}${channel(4)}`
}

function toRgb(hex: string): Rgb {
  return [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255) as Rgb
}

function toHex(rgb: Rgb): string {
  const byte = (v: number) => Math.round(Math.min(1, Math.max(0, v)) * 255)
  return `#${rgb.map((v) => byte(v).toString(16).padStart(2, '0')).join('')}`
}

function blend(top: Rgb, under: Rgb, amount: number): Rgb {
  return top.map((v, i) => v * amount + under[i]! * (1 - amount)) as Rgb
}

const toLinear = (v: number) => (v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4)
const fromLinear = (v: number) => (v <= 0.0031308 ? 12.92 * v : 1.055 * v ** (1 / 2.4) - 0.055)

function contrast(a: Rgb, b: Rgb): number {
  const luminance = (rgb: Rgb) => {
    const [r, g, bl] = rgb.map(toLinear) as Rgb
    return 0.2126 * r + 0.7152 * g + 0.0722 * bl
  }
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x) as [number, number]
  return (hi + 0.05) / (lo + 0.05)
}

function toOklab(rgb: Rgb): Rgb {
  const [r, g, b] = rgb.map(toLinear) as Rgb
  const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b)
  const m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b)
  const s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b)
  return [
    0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s,
    1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s,
    0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s,
  ]
}

function fromOklab([lightness, a, b]: Rgb): Rgb {
  const l = (lightness + 0.3963377774 * a + 0.2158037573 * b) ** 3
  const m = (lightness - 0.1055613458 * a - 0.0638541728 * b) ** 3
  const s = (lightness - 0.0894841775 * a - 1.291485548 * b) ** 3
  return [
    4.0767416621 * l - 3.3077115913 * m + 0.2309699292 * s,
    -1.2684380046 * l + 2.6097574011 * m - 0.3413193965 * s,
    -0.0041960863 * l - 0.7034186147 * m + 1.707614701 * s,
  ].map(fromLinear) as Rgb
}

function oklabMix(a: Rgb, b: Rgb, amount: number): Rgb {
  return fromOklab(blend(toOklab(a), toOklab(b), amount))
}
