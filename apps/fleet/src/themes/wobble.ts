const TAU = Math.PI * 2

export function seedOf(...parts: readonly number[]): number {
  let hash = 0x811c9dc5
  for (const part of parts) {
    hash = Math.imul(hash ^ Math.round(part * 16), 0x01000193)
    hash ^= hash >>> 13
  }
  return hash >>> 0
}

export function seededRandom(seed: number): () => number {
  let state = seed | 0
  return () => {
    state = (state + 0x6d2b79f5) | 0
    let t = Math.imul(state ^ (state >>> 15), 1 | state)
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

function wave(seed: number) {
  const random = seededRandom(seed)
  const terms = [2, 3, 5].map((k) => ({ k, phase: random() * TAU, weight: 0.4 + random() * 0.6 }))
  const total = terms.reduce((sum, term) => sum + term.weight, 0)
  return (a: number) =>
    terms.reduce((sum, term) => sum + term.weight * Math.sin(term.k * a + term.phase), 0) / total
}

export function wobblyCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  seed: number,
  wobble: number,
  inward = false,
): void {
  const at = wave(seed)
  const steps = Math.max(24, Math.round(r * 1.2))
  const overlap = 0.12
  for (let i = 0; i <= steps; i++) {
    const a = (i / steps) * (TAU + overlap)
    const n = at(a)
    const rr = inward ? r - wobble * (1 + n) * 0.5 : r + wobble * n
    const px = x + Math.cos(a) * rr
    const py = y + Math.sin(a) * rr
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
}

export function wobblyLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  wobble: number,
  move = true,
): void {
  const random = seededRandom(seed)
  const length = Math.hypot(x2 - x1, y2 - y1)
  const nx = length ? -(y2 - y1) / length : 0
  const ny = length ? (x2 - x1) / length : 0
  const bend = (random() - 0.5) * 2 * wobble
  const midX = (x1 + x2) / 2 + nx * bend
  const midY = (y1 + y2) / 2 + ny * bend
  if (move) ctx.moveTo(x1, y1)
  else ctx.lineTo(x1, y1)
  ctx.quadraticCurveTo(midX, midY, x2, y2)
}

export function scribble(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  spacing: number,
  seed: number,
): void {
  const random = seededRandom(seed)
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const point = (u: number, v: number): [number, number] => [
    x + u * cos - v * sin,
    y + u * sin + v * cos,
  ]
  ctx.beginPath()
  let forward = true
  const halfAt = (v: number) => Math.sqrt(Math.max(0, r * r - v * v)) * 0.99
  for (let v = -r; v <= r; v += spacing * (0.8 + random() * 0.4)) {
    const next = Math.min(r, v + spacing * 0.5)
    const [ax, ay] = point(forward ? -halfAt(v) : halfAt(v), v)
    const [bx, by] = point(forward ? halfAt(next) : -halfAt(next), next)
    if (v === -r) ctx.moveTo(ax, ay)
    else ctx.lineTo(ax, ay)
    ctx.lineTo(bx, by)
    forward = !forward
  }
}

export function hatch(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  angle: number,
  spacing: number,
  seed: number,
): void {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  ctx.beginPath()
  let i = 0
  for (let v = -r + spacing / 2; v < r; v += spacing) {
    const half = Math.sqrt(Math.max(0, r * r - v * v)) * 0.99
    wobblyLine(
      ctx,
      x - half * cos - v * sin,
      y - half * sin + v * cos,
      x + half * cos - v * sin,
      y + half * sin + v * cos,
      seed + i++,
      spacing * 0.25,
    )
  }
}
