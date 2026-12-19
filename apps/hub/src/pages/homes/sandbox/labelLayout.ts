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
  previous?: Box
}

export interface LabelArea {
  bounds: { left: number; top: number; right: number; bottom: number }
  keepOut: readonly Box[]
  floorY?: number
}

const GAP = 4
const RING_STEP = 6
const GLIDE = 8
const STICK = 40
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

const inside = (box: Box, { bounds }: LabelArea): boolean =>
  box.x >= bounds.left &&
  box.y >= bounds.top &&
  box.x + box.width <= bounds.right &&
  box.y + box.height <= bounds.bottom

const isFree = (box: Box, placed: readonly Box[], area: LabelArea): boolean =>
  inside(box, area) &&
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

const gap = (a: Box, b: Box): number => Math.hypot(a.x - b.x, a.y - b.y)

const stepToward = (from: Box, to: Box, placed: readonly Box[], area: LabelArea): Box | null => {
  const far = gap(from, to)
  if (far <= GLIDE) return isFree(to, placed, area) ? to : null
  const toward = {
    ...from,
    x: from.x + ((to.x - from.x) / far) * GLIDE,
    y: from.y + ((to.y - from.y) / far) * GLIDE,
  }
  const sideways = DIRECTIONS.map(([dx, dy]) => ({
    ...from,
    x: from.x + dx * GLIDE,
    y: from.y + dy * GLIDE,
  }))
  let best: Box | null = null
  let bestGap = far
  for (const step of [toward, ...sideways]) {
    const candidate = clampInto(step, area)
    if (gap(candidate, to) < bestGap && isFree(candidate, placed, area)) {
      best = candidate
      bestGap = gap(candidate, to)
    }
  }
  return best
}

const placeMoving = (request: LabelRequest, placed: readonly Box[], area: LabelArea): Box => {
  const target = placeOne(request, placed, area)
  const { previous } = request
  if (!previous || previous.width !== target.width || previous.height !== target.height)
    return target
  const preferred = clampInto(preferredBox(request), area)
  const worthKeeping =
    isFree(previous, placed, area) && gap(previous, preferred) <= gap(target, preferred) + STICK
  if (worthKeeping) return stepToward(previous, preferred, placed, area) ?? previous
  return stepToward(previous, target, placed, area) ?? target
}

const areaFor = ({ anchor }: LabelRequest, area: LabelArea): LabelArea =>
  area.floorY === undefined || anchor.y >= area.floorY
    ? area
    : { ...area, bounds: { ...area.bounds, bottom: Math.min(area.bounds.bottom, area.floorY) } }

export function layoutLabels(requests: readonly LabelRequest[], area: LabelArea): Map<string, Box> {
  const ordered = [...requests.filter((r) => !r.moving), ...requests.filter((r) => r.moving)]
  const boxes = new Map<string, Box>()
  for (const request of ordered) {
    const place = request.moving ? placeMoving : placeOne
    boxes.set(request.id, place(request, [...boxes.values()], areaFor(request, area)))
  }
  return new Map(requests.map((request) => [request.id, boxes.get(request.id)!]))
}

export function placeHint(
  size: { width: number; height: number },
  { bounds, keepOut }: LabelArea,
  top: number,
): Box {
  const box = { x: (bounds.left + bounds.right - size.width) / 2, y: top, ...size }
  for (let blocked = keepOut.filter((zone) => overlaps(box, zone, GAP)); blocked.length > 0;) {
    box.y = Math.max(...blocked.map((zone) => zone.y + zone.height)) + GAP
    blocked = keepOut.filter((zone) => overlaps(box, zone, GAP))
  }
  return box
}

export function placeBlurb(
  label: Box,
  size: { width: number; height: number },
  area: LabelArea,
): Box {
  const { bounds, keepOut } = area
  const rows = [label.y + label.height + GAP, label.y - GAP - size.height]
  const columns = [
    label.x,
    ...keepOut.flatMap((zone) => [zone.x - GAP - size.width, zone.x + zone.width + GAP]),
  ]
  const candidates = rows.flatMap((y) =>
    columns.map((x) => ({
      x: Math.max(bounds.left, Math.min(x, bounds.right - size.width)),
      y,
      ...size,
    })),
  )
  const fits = (box: Box): boolean =>
    box.y >= bounds.top &&
    box.y + box.height <= bounds.bottom &&
    keepOut.every((zone) => !overlaps(box, zone, 0))
  return candidates.find(fits) ?? clampInto(candidates[0]!, area)
}
