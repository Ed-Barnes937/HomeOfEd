import { describe, expect, it } from 'vitest'

import { APPS, type AppEntry } from '../../appRegistry.ts'
import { type Box, labelSize, layoutToys, toysToPlace } from './layout.ts'
import { sceneFor } from './scene.ts'
import type { ToySize } from './toy.ts'
import { toyFor } from './toyFor.ts'

const SIZES = [
  {
    name: 'desktop',
    width: 1440,
    height: 800,
    corner: { x: 1036, y: 24, width: 380, height: 56 },
    chrome: { x: 16, y: 11, width: 338, height: 34 },
  },
  {
    name: 'phone',
    width: 390,
    height: 844,
    corner: { x: 64, y: 16, width: 310, height: 52 },
    chrome: { x: 16, y: 11, width: 252, height: 81 },
  },
]

const PHONE_CHROME = SIZES[1]!.chrome
const DESKTOP_CHROME = SIZES[0]!.chrome

const MORE_APPS: AppEntry[] = ['kite', 'yoyo', 'spinning-top'].map((id) => ({
  id,
  name: `${id} with a longer name`,
  status: 'LIVE',
  kind: 'idle',
  href: `https://${id}.homeofed.com`,
  blurb: 'A test app.',
}))

const PROTOTYPE_SIZES: Record<string, ToySize> = {
  silt: { width: 120, height: 170 },
  boing: { width: 200, height: 135 },
  armoury: { width: 150, height: 178 },
  boids: { width: 175, height: 192 },
  fridge: { width: 176, height: 112 },
  wotd: { width: 120, height: 152 },
  espy: { width: 140, height: 142 },
  karesansui: { width: 192, height: 112 },
  boop: { width: 172, height: 120 },
  fleet: { width: 156, height: 196 },
  heig: { width: 150, height: 122 },
}

const TOY_SETS = [
  { name: 'today’s toys', sizeOf: (app: AppEntry) => toyFor(app).toy.size },
  {
    name: 'the prototype’s toys',
    sizeOf: (app: AppEntry) => PROTOTYPE_SIZES[app.id] ?? toyFor(app).toy.size,
  },
]

function intersects(a: Box, b: Box): boolean {
  return a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height
}

function inside(inner: Box, outer: { width: number; height: number }): boolean {
  return (
    inner.x >= 0 &&
    inner.y >= 0 &&
    inner.x + inner.width <= outer.width &&
    inner.y + inner.height <= outer.height
  )
}

describe('where the toys come to rest', () => {
  for (const { name, width, height, corner, chrome } of SIZES) {
    for (const count of [11, 14]) {
      for (const toys of TOY_SETS) {
        it(`keeps ${count} toys and their labels apart and clear of the corner on a ${name}, with ${toys.name}`, () => {
          const apps = [...APPS, ...MORE_APPS].slice(0, count)
          const scene = sceneFor({ width, height }, [corner, chrome])
          const { places } = layoutToys(toysToPlace(apps, toys.sizeOf, scene.phone), scene)

          expect(places.map((place) => place.id)).toEqual(apps.map((app) => app.id))
          const boxes = places.flatMap((place) => [
            { owner: place.id, box: place.toy },
            { owner: place.id, box: place.label },
          ])
          for (const [i, a] of boxes.entries()) {
            expect(inside(a.box, { width, height }), `${a.owner} is on screen`).toBe(true)
            expect(intersects(a.box, corner), `${a.owner} clears the corner`).toBe(false)
            expect(intersects(a.box, chrome), `${a.owner} clears the toggles and hint`).toBe(false)
            for (const b of boxes.slice(i + 1)) {
              expect(intersects(a.box, b.box), `${a.owner} and ${b.owner} overlap`).toBe(false)
            }
          }
        })
      }
    }
  }

  for (const { count, phone } of [
    { count: 11, phone: { width: 360, height: 740 } },
    { count: 11, phone: { width: 375, height: 667 } },
    { count: 14, phone: { width: 390, height: 844 } },
    { count: 14, phone: { width: 393, height: 852 } },
    { count: 14, phone: { width: 412, height: 915 } },
    { count: 14, phone: { width: 430, height: 932 } },
  ]) {
    it(`keeps ${count} of today’s toys apart under the toggle and hint on a ${phone.width}x${phone.height} phone`, () => {
      const corner = { x: phone.width - 326, y: 16, width: 310, height: 52 }
      const apps = [...APPS, ...MORE_APPS].slice(0, count)
      const scene = sceneFor(phone, [corner, PHONE_CHROME])
      const { places } = layoutToys(
        toysToPlace(apps, (app) => toyFor(app).toy.size, true),
        scene,
      )

      const boxes = places.flatMap((place) => [
        { owner: place.id, box: place.toy },
        { owner: place.id, box: place.label },
      ])
      for (const [i, a] of boxes.entries()) {
        expect(inside(a.box, phone), `${a.owner} is on screen`).toBe(true)
        expect(intersects(a.box, PHONE_CHROME), `${a.owner} clears the hint`).toBe(false)
        for (const b of boxes.slice(i + 1)) {
          expect(intersects(a.box, b.box), `${a.owner} and ${b.owner} overlap`).toBe(false)
        }
      }
    })
  }

  for (const { name, width, height, corner, chrome } of SIZES) {
    it(`reserves a whole 44px-tall target for every label on a ${name}`, () => {
      const apps = [...APPS, ...MORE_APPS]
      const scene = sceneFor({ width, height }, [corner, chrome])
      const { places } = layoutToys(
        toysToPlace(apps, (app) => toyFor(app).toy.size, scene.phone),
        scene,
      )
      for (const place of places) expect(place.label.height, place.id).toBeGreaterThanOrEqual(44)
    })
  }

  it('keeps eleven of today’s toys at 0.53 of their size or more on a 390x844 phone', () => {
    const phone = { width: 390, height: 844 }
    const corner = { x: phone.width - 326, y: 16, width: 310, height: 52 }
    const scene = sceneFor(phone, [corner, PHONE_CHROME])
    const { scale } = layoutToys(
      toysToPlace(APPS, (app) => toyFor(app).toy.size, true),
      scene,
    )
    expect(scale).toBeGreaterThanOrEqual(0.53)
  })

  it('keeps eleven of today’s toys at 0.38 of their size or more on a 375x667 phone', () => {
    const phone = { width: 375, height: 667 }
    const corner = { x: phone.width - 326, y: 16, width: 310, height: 52 }
    const scene = sceneFor(phone, [corner, PHONE_CHROME])
    const { scale } = layoutToys(
      toysToPlace(APPS, (app) => toyFor(app).toy.size, true),
      scene,
    )
    expect(scale).toBeGreaterThanOrEqual(0.38)
  })

  for (const phone of [
    { width: 360, height: 740 },
    { width: 375, height: 667 },
    { width: 390, height: 844 },
  ]) {
    for (const count of [11, 14]) {
      it(`settles ${count} toys on a ${phone.width}x${phone.height} phone within 90,000 tries`, () => {
        const corner = { x: phone.width - 326, y: 16, width: 310, height: 52 }
        const apps = [...APPS, ...MORE_APPS].slice(0, count)
        const scene = sceneFor(phone, [corner, PHONE_CHROME])
        const { tries } = layoutToys(
          toysToPlace(apps, (app) => toyFor(app).toy.size, true),
          scene,
        )
        expect(tries).toBeLessThanOrEqual(90_000)
      })
    }
  }

  it('reserves each label at least the width its pill measures in Caveat', () => {
    const measured = {
      phone: { Boids: 54, 'fridge magnets': 102, WOTD: 60, karesansui: 81, 'HEIG - soon': 92 },
      desktop: { Boids: 57, 'fridge magnets': 112, WOTD: 64, karesansui: 88, 'HEIG - soon': 100 },
    }
    for (const [text, width] of Object.entries(measured.phone))
      expect(labelSize(text, true).width, text).toBeGreaterThanOrEqual(width)
    for (const [text, width] of Object.entries(measured.desktop))
      expect(labelSize(text, false).width, text).toBeGreaterThanOrEqual(width)
  })

  it('hangs each label at its own small tilt, as the prototype tags do', () => {
    const scene = sceneFor({ width: 1440, height: 800 }, [SIZES[0]!.corner, DESKTOP_CHROME])
    const { places } = layoutToys(
      toysToPlace(APPS, (app) => toyFor(app).toy.size, false),
      scene,
    )
    expect(places.slice(0, 5).map((place) => place.tilt)).toEqual([-6, 5, 3, 1, -1])
    expect(places.find((place) => place.nested)?.tilt).toBe(-8)
  })

  it('keeps the toys at full size on a desktop when they fit', () => {
    const scene = sceneFor({ width: 1440, height: 800 }, [SIZES[0]!.corner, DESKTOP_CHROME])
    const layout = layoutToys(
      toysToPlace(APPS, (app) => toyFor(app).toy.size, false),
      scene,
    )
    expect(layout.scale).toBe(1)
  })

  it('puts a toy only where its label still fits under it', () => {
    const scene = sceneFor({ width: 1440, height: 800 }, [SIZES[0]!.corner, DESKTOP_CHROME])
    const { places } = layoutToys(
      toysToPlace(APPS, (app) => toyFor(app).toy.size, false),
      scene,
    )
    for (const place of places.filter((p) => p.id !== 'heig')) {
      expect(place.label.y).toBeCloseTo(place.toy.y + place.toy.height)
      expect(place.label.x + place.label.width / 2).toBeCloseTo(place.x)
    }
  })

  it('rests the not-yet-released app in the toy box', () => {
    const scene = sceneFor({ width: 1440, height: 800 }, [SIZES[0]!.corner, DESKTOP_CHROME])
    const { places } = layoutToys(
      toysToPlace(APPS, (app) => toyFor(app).toy.size, false),
      scene,
    )
    const heig = places.find((place) => place.id === 'heig')!
    expect(intersects(heig.toy, scene.box)).toBe(true)
    expect(places.filter((place) => place.nested).map((place) => place.id)).toEqual(['heig'])
  })

  for (const [width, height] of [
    [1280, 720],
    [1366, 768],
    [1440, 800],
    [1536, 864],
    [1680, 1050],
    [1920, 1080],
  ] as const) {
    it(`scatters the toys loosely on a ${width}x${height} desktop, never three in a row`, () => {
      const corner = { x: width - 404, y: 24, width: 380, height: 56 }
      const scene = sceneFor({ width, height }, [corner, DESKTOP_CHROME])
      const { places } = layoutToys(
        toysToPlace(APPS, (app) => toyFor(app).toy.size, false),
        scene,
      )
      const loose = places.filter((place) => !place.nested)
      const foot = (place: (typeof loose)[number]) => place.label.y + place.label.height
      for (const a of loose) {
        const row = loose.filter((b) => Math.abs(foot(b) - foot(a)) <= 6).map((b) => b.id)
        expect(row.length, `${row.join(', ')} rest in a row`).toBeLessThan(3)
      }
    })
  }

  it('lays out the same toys the same way every time', () => {
    const scene = sceneFor({ width: 390, height: 844 }, [SIZES[1]!.corner, PHONE_CHROME])
    const toys = toysToPlace(APPS, (app) => toyFor(app).toy.size, true)
    expect(layoutToys(toys, scene)).toEqual(layoutToys(toys, scene))
  })
})
