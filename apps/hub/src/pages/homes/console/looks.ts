import type { AppEntry } from '../../appRegistry.ts'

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

export function hasOwnLook(app: AppEntry): boolean {
  return app.id in LOOKS
}

export function lookFor(app: AppEntry): Look {
  return LOOKS[app.id] ?? derivedLook(app.id)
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
