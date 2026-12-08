const TAU = Math.PI * 2

export function seedOf(...values: number[]): number {
  let h = 2166136261
  for (const value of values) {
    h ^= Math.round(value * 10) | 0
    h = Math.imul(h, 16777619)
  }
  return h >>> 0
}

export function random(seed: number): () => number {
  let state = seed >>> 0
  return () => {
    state = (state + 0x6d2b79f5) >>> 0
    let t = state
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

export function wobbleCircle(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  r: number,
  seed: number,
  amp: number,
): void {
  const next = random(seed)
  const phase = [next() * TAU, next() * TAU, next() * TAU]
  const start = next() * TAU
  const steps = Math.max(40, Math.round(r * 1.5))
  ctx.beginPath()
  for (let i = 0; i <= steps; i++) {
    const a = start + (i / steps) * TAU
    const d =
      amp *
      (0.5 * Math.sin(2 * a + phase[0]!) +
        0.3 * Math.sin(3 * a + phase[1]!) +
        0.2 * Math.sin(5 * a + phase[2]!))
    const px = x + Math.cos(a) * (r + d)
    const py = y + Math.sin(a) * (r + d)
    if (i) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
  }
  ctx.closePath()
}

export function wobbleLine(
  ctx: CanvasRenderingContext2D,
  x1: number,
  y1: number,
  x2: number,
  y2: number,
  seed: number,
  amp: number,
  join = false,
): void {
  const next = random(seed)
  const length = Math.hypot(x2 - x1, y2 - y1) || 1
  const nx = -(y2 - y1) / length
  const ny = (x2 - x1) / length
  const bow = (next() - 0.5) * 2 * amp
  const phase = next() * TAU
  const steps = Math.max(4, Math.round(length / 6))
  for (let i = 0; i <= steps; i++) {
    const t = i / steps
    const off = Math.sin(Math.PI * t) * (bow + amp * 0.35 * Math.sin(t * 9 + phase))
    const px = x1 + (x2 - x1) * t + nx * off
    const py = y1 + (y2 - y1) * t + ny * off
    if (i || join) ctx.lineTo(px, py)
    else ctx.moveTo(px, py)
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
  amp: number,
): void {
  const cos = Math.cos(angle)
  const sin = Math.sin(angle)
  const next = random(seed)
  const reach = r - 1.5 * amp
  ctx.beginPath()
  for (let o = -reach + spacing / 2; o < reach; o += spacing) {
    const at = Math.max(-reach, Math.min(reach, o + (next() - 0.5) * spacing * 0.35))
    const half = Math.sqrt(reach * reach - at * at)
    if (half < 1) continue
    wobbleLine(
      ctx,
      x - sin * at - cos * half,
      y + cos * at - sin * half,
      x - sin * at + cos * half,
      y + cos * at + sin * half,
      seed + Math.round(o * 13),
      amp,
    )
  }
}
