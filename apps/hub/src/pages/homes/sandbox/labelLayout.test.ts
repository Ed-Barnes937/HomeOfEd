import { describe, expect, it } from 'vitest'

import { type Box, type LabelRequest, layoutLabels, placeBlurb, placeHint } from './labelLayout.ts'

const AREA = {
  bounds: { left: 8, top: 64, right: 1432, bottom: 794 },
  keepOut: [{ x: 1180, y: 0, width: 260, height: 120 }],
}

const intersects = (a: Box, b: Box): boolean =>
  a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + b.height && b.y < a.y + a.height

const label = (
  id: string,
  x: number,
  y: number,
  extra: Partial<LabelRequest> = {},
): LabelRequest => ({
  id,
  anchor: { x, y, side: 'below' },
  width: 110,
  height: 28,
  ...extra,
})

describe('the sandbox label layout', () => {
  it('puts a label with room around it on the side its anchor asks for', () => {
    const boxes = layoutLabels(
      [
        label('below', 400, 300),
        label('above', 700, 300, { anchor: { x: 700, y: 300, side: 'above' } }),
        label('right', 400, 500, { anchor: { x: 400, y: 500, side: 'right' } }),
        label('left', 900, 500, { anchor: { x: 900, y: 500, side: 'left' } }),
      ],
      AREA,
    )

    expect(boxes.get('below')).toEqual({ x: 345, y: 300, width: 110, height: 28 })
    expect(boxes.get('above')).toEqual({ x: 645, y: 272, width: 110, height: 28 })
    expect(boxes.get('right')).toEqual({ x: 400, y: 486, width: 110, height: 28 })
    expect(boxes.get('left')).toEqual({ x: 790, y: 486, width: 110, height: 28 })
  })

  it('keeps a crowd of labels, one following a moving toy, clear of each other and of the corner', () => {
    const crowd = [
      ...Array.from({ length: 10 }, (_, i) =>
        label(`static-${i}`, 1200 + (i % 3) * 20, 90 + i * 6),
      ),
      label('wide', 1210, 100, { width: 240 }),
    ]
    for (const movingX of [1100, 1200, 1300, 1400]) {
      const boxes = layoutLabels(
        [
          ...crowd,
          label('flock', movingX, 110, {
            moving: true,
            anchor: { x: movingX, y: 110, side: 'above' },
          }),
        ],
        AREA,
      )
      const placed = [...boxes.values()]

      expect(placed).toHaveLength(12)
      for (const [i, a] of placed.entries()) {
        for (const b of placed.slice(i + 1)) expect(intersects(a, b)).toBe(false)
        for (const corner of AREA.keepOut) expect(intersects(a, corner)).toBe(false)
        expect(a.x).toBeGreaterThanOrEqual(AREA.bounds.left)
        expect(a.y).toBeGreaterThanOrEqual(AREA.bounds.top)
        expect(a.x + a.width).toBeLessThanOrEqual(AREA.bounds.right)
        expect(a.y + a.height).toBeLessThanOrEqual(AREA.bounds.bottom)
      }
    }
  })

  it('moves the label of a moving toy out of the way rather than the still ones', () => {
    const still = [label('fleet', 300, 300), label('espy', 600, 300)]
    const alone = layoutLabels(still, AREA)
    const withFlock = layoutLabels([label('flock', 300, 310, { moving: true }), ...still], AREA)

    expect(withFlock.get('fleet')).toEqual(alone.get('fleet'))
    expect(withFlock.get('espy')).toEqual(alone.get('espy'))
    expect(intersects(withFlock.get('flock')!, withFlock.get('fleet')!)).toBe(false)
  })

  it('keeps every label out of the floor band except one whose toy sits in it', () => {
    const floorY = 730
    const boxes = layoutLabels(
      [
        label('over the floor', 400, 720),
        label('drifting down', 700, 700, {
          moving: true,
          previous: { x: 645, y: 740, width: 110, height: 28 },
        }),
        label('on the floor', 1000, 760, { anchor: { x: 1000, y: 760, side: 'right' } }),
      ],
      { ...AREA, floorY },
    )

    expect(boxes.get('over the floor')!.y + 28).toBeLessThanOrEqual(floorY)
    expect(boxes.get('drifting down')!.y + 28).toBeLessThanOrEqual(floorY)
    expect(boxes.get('on the floor')).toEqual({ x: 1000, y: 746, width: 110, height: 28 })
  })

  it('glides a moving label past a still one, given where it was, with at most one hop', () => {
    let previous: Box | undefined
    let hops = 0
    for (let y = 240; y <= 360; y += 1) {
      const boxes = layoutLabels(
        [
          label('still', 400, 300),
          label('moving', 400, y, { moving: true, ...(previous ? { previous } : {}) }),
        ],
        AREA,
      )
      const moved = boxes.get('moving')!
      expect(intersects(moved, boxes.get('still')!)).toBe(false)
      if (previous && Math.hypot(moved.x - previous.x, moved.y - previous.y) > 8) hops++
      previous = moved
    }

    expect(hops).toBeLessThanOrEqual(1)
  })
})

describe('the sandbox hint placement', () => {
  const chrome = { x: 10, y: 5, width: 170, height: 50 }
  const corner = (left: number) => ({ x: left, y: 5, width: 1440 - left, height: 66 })
  const stage = (keepOut: Box[]) => ({
    bounds: { left: 8, top: 8, right: 1432, bottom: 794 },
    keepOut,
  })

  it('sits centred in the top row when the row has room between the corners', () => {
    expect(placeHint({ width: 330, height: 16 }, stage([chrome, corner(1230)]), 20)).toEqual({
      x: 555,
      y: 20,
      width: 330,
      height: 16,
    })
  })

  it('drops below the corners when they leave no room in the top row', () => {
    expect(placeHint({ width: 330, height: 16 }, stage([chrome, corner(700)]), 20)).toEqual({
      x: 555,
      y: 75,
      width: 330,
      height: 16,
    })
  })
})

describe('the sandbox blurb placement', () => {
  const size = { width: 240, height: 50 }
  const tag = (x: number, y: number): Box => ({ x, y, width: 90, height: 28 })

  it('opens under its label, lined up with its left edge', () => {
    expect(placeBlurb(tag(400, 300), size, AREA)).toEqual({ x: 400, y: 332, ...size })
  })

  it('stays inside the stage at the right edge', () => {
    expect(placeBlurb(tag(1300, 300), size, AREA)).toEqual({ x: 1192, y: 332, ...size })
  })

  it('opens above its label when there is no room below', () => {
    expect(placeBlurb(tag(400, 740), size, AREA)).toEqual({ x: 400, y: 686, ...size })
  })

  it('slides clear of the corner controls rather than cover them', () => {
    const blurb = placeBlurb(tag(1100, 64), size, AREA)

    expect(intersects(blurb, AREA.keepOut[0]!)).toBe(false)
    expect(blurb).toEqual({ x: 936, y: 96, ...size })
  })
})
