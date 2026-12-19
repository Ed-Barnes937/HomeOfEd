export interface Box {
  x: number
  y: number
  width: number
  height: number
}

export type LabelSide = 'above' | 'below' | 'left' | 'right'

export interface LabelAnchor {
  x: number
  y: number
  side: LabelSide
}

export interface LabelRequest {
  id: string
  anchor: LabelAnchor
  width: number
  height: number
  moving?: boolean
}

export interface LabelArea {
  bounds: { left: number; top: number; right: number; bottom: number }
  keepOut: readonly Box[]
}

const GAP = 4
const RING_STEP = 6
const DIRECTIONS = Array.from({ length: 16 }, (_, i) => {
  const angle = (i / 16) * Math.PI * 2
  return [Math.cos(angle), Math.sin(angle)] as const
})

const preferredBox = ({ anchor, width, height }: LabelRequest): Box => {
  switch (anchor.side) {
    case 'above':
      return { x: anchor.x - width / 2, y: anchor.y - height, width, height }
    case 'below':
      return { x: anchor.x - width / 2, y: anchor.y, width, height }
    case 'right':
      return { x: anchor.x, y: anchor.y - height / 2, width, height }
    case 'left':
      return { x: anchor.x - width, y: anchor.y - height / 2, width, height }
  }
}

const clampInto = (box: Box, { bounds }: LabelArea): Box => ({
  ...box,
  x: Math.max(bounds.left, Math.min(box.x, bounds.right - box.width)),
  y: Math.max(bounds.top, Math.min(box.y, bounds.bottom - box.height)),
})

const overlaps = (a: Box, b: Box, gap: number): boolean =>
  a.x < b.x + b.width + gap &&
  b.x < a.x + a.width + gap &&
  a.y < b.y + b.height + gap &&
  b.y < a.y + a.height + gap

const isFree = (box: Box, placed: readonly Box[], area: LabelArea): boolean =>
  placed.every((other) => !overlaps(box, other, GAP)) &&
  area.keepOut.every((zone) => !overlaps(box, zone, 0))

const placeOne = (request: LabelRequest, placed: readonly Box[], area: LabelArea): Box => {
  const preferred = clampInto(preferredBox(request), area)
  if (isFree(preferred, placed, area)) return preferred
  const { bounds } = area
  const reach = Math.hypot(bounds.right - bounds.left, bounds.bottom - bounds.top)
  for (let radius = RING_STEP; radius <= reach; radius += RING_STEP) {
    for (const [dx, dy] of DIRECTIONS) {
      const candidate = clampInto(
        { ...preferred, x: preferred.x + dx * radius, y: preferred.y + dy * radius },
        area,
      )
      if (isFree(candidate, placed, area)) return candidate
    }
  }
  return preferred
}

export function layoutLabels(requests: readonly LabelRequest[], area: LabelArea): Map<string, Box> {
  const ordered = [...requests.filter((r) => !r.moving), ...requests.filter((r) => r.moving)]
  const boxes = new Map<string, Box>()
  for (const request of ordered) boxes.set(request.id, placeOne(request, [...boxes.values()], area))
  return new Map(requests.map((request) => [request.id, boxes.get(request.id)!]))
}
