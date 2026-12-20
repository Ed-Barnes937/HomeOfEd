import { describe, expect, it } from 'vitest'

import { APPS, type AppEntry } from '../../appRegistry.ts'
import { blurbInkFor, lookFor, screenFor } from './looks.ts'

function newApp(id: string): AppEntry {
  return {
    id,
    name: id,
    status: 'LIVE',
    kind: 'idle',
    href: `https://${id}.homeofed.com`,
    blurb: '',
  }
}

function luminance(hex: string): number {
  const channels = [1, 3, 5].map((at) => parseInt(hex.slice(at, at + 2), 16) / 255)
  const [r, g, b] = channels.map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4))
  return 0.2126 * r! + 0.7152 * g! + 0.0722 * b!
}

function contrast(a: string, b: string): number {
  const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x)
  return (hi! + 0.05) / (lo! + 0.05)
}

const HEX = /^#[0-9a-f]{6}$/

const appById = (id: string): AppEntry => APPS.find((app) => app.id === id)!

function channelGap(a: string, b: string): number {
  return Math.max(
    ...[1, 3, 5].map((at) =>
      Math.abs(parseInt(a.slice(at, at + 2), 16) - parseInt(b.slice(at, at + 2), 16)),
    ),
  )
}

describe('a console look', () => {
  it('gives every registry app a colour of its own', () => {
    const colours = APPS.map((app) => lookFor(app).c)
    expect(new Set(colours).size).toBe(APPS.length)
  })

  it('derives a colour for an app the console has none for, the same one every time', () => {
    const look = lookFor(newApp('kite'))
    expect(look.c).toMatch(HEX)
    expect(look.ink).toMatch(HEX)
    expect(lookFor(newApp('kite'))).toEqual(look)
  })

  it('derives different colours for different new apps', () => {
    const colours = ['kite', 'yoyo', 'tops', 'drum', 'zoom'].map((id) => lookFor(newApp(id)).c)
    expect(new Set(colours).size).toBe(colours.length)
  })

  it('derives a name colour that reads clearly on the screen colour', () => {
    for (let n = 0; n < 200; n++) {
      const look = lookFor(newApp(`app-${n}`))
      expect(contrast(look.c, look.ink)).toBeGreaterThanOrEqual(4.5)
    }
  })

  it('darkens the screen in the dark theme as the backdrop does', () => {
    expect(screenFor(appById('boids'), 'light')).toBe('#58b3ea')
    expect(channelGap(screenFor(appById('boids'), 'dark'), '#437fa3')).toBeLessThanOrEqual(1)
    expect(channelGap(screenFor(appById('fridge'), 'dark'), '#a84637')).toBeLessThanOrEqual(1)
  })

  it('keeps the prototype blurb colour where it already reads clearly', () => {
    expect(blurbInkFor(appById('silt'), 'light')).toBe('#64451e')
  })

  it('gives every blurb at least 4.5:1 against its screen in both themes, new apps and HEIG included', () => {
    const apps = [...APPS, ...Array.from({ length: 200 }, (_, n) => newApp(`app-${n}`))]
    for (const app of apps) {
      for (const theme of ['light', 'dark'] as const) {
        const ratio = contrast(blurbInkFor(app, theme), screenFor(app, theme))
        expect(ratio, `${app.id} ${theme}`).toBeGreaterThanOrEqual(4.5)
      }
    }
  })
})
