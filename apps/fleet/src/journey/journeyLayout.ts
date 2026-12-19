export interface StopDisc {
  x: number
  y: number
  radius: number
}

interface Point {
  x: number
  y: number
}

const MAX_SPACING = 220
const REACH_SCALE = 1.25
const REACH_PX = 16
const TOUGH_SIZE = 0.55
const TOUGH_SPACING = 2.1

// The path runs left to right, or top to bottom when the screen is taller than wide.
export function journeyLayout(width: number, height: number, count: number): StopDisc[] {
  const turned = height > width
  const long = turned ? height : width
  const cross = turned ? width : height
  const padding = Math.min(long * 0.12, 90)
  const spacing = count > 1 ? Math.min((long - 2 * padding) / (count - 1), MAX_SPACING) : 0
  const start = (long - spacing * (count - 1)) / 2
  const radius = Math.min(34, Math.max(18, spacing * 0.22))
  const wave = Math.min(cross * 0.12, spacing * 0.3)
  return Array.from({ length: count }, (_, i) => {
    const along = start + i * spacing
    const across = cross / 2 + wave * Math.sin(i * 1.25 + 0.4)
    return turned ? { x: across, y: along, radius } : { x: along, y: across, radius }
  })
}

// Each stop's tough stop sits across the path, on the outside of its bend.
export function toughLayout(width: number, height: number, count: number): StopDisc[] {
  const turned = height > width
  const discs = journeyLayout(width, height, count)
  const across = (disc: StopDisc) => (turned ? disc.x : disc.y)
  return discs.map((disc, i) => {
    const neighbours = [discs[i - 1], discs[i + 1]].filter((d): d is StopDisc => d !== undefined)
    const mean = neighbours.reduce((sum, d) => sum + across(d), 0) / Math.max(1, neighbours.length)
    const side = across(disc) < mean ? -1 : 1
    const offset = side * disc.radius * TOUGH_SPACING
    const radius = disc.radius * TOUGH_SIZE
    return turned
      ? { x: disc.x + offset, y: disc.y, radius }
      : { x: disc.x, y: disc.y + offset, radius }
  })
}

export function stopAt(discs: readonly StopDisc[], point: Point): number | null {
  let nearest: number | null = null
  let nearestDistance = Infinity
  discs.forEach((disc, i) => {
    const distance = Math.hypot(point.x - disc.x, point.y - disc.y)
    const reach = Math.max(disc.radius * REACH_SCALE, disc.radius + REACH_PX)
    if (distance < reach && distance < nearestDistance) {
      nearest = i
      nearestDistance = distance
    }
  })
  return nearest
}
