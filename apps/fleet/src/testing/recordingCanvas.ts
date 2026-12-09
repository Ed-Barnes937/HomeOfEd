export interface Point {
  x: number
  y: number
}

export interface Paint {
  kind: 'fill' | 'stroke' | 'text' | 'image'
  style: string
  points: Point[]
  clip: Point[] | null
}

type Matrix = [a: number, b: number, c: number, d: number, e: number, f: number]

interface DrawState {
  matrix: Matrix
  clip: Point[] | null
  props: Record<string, unknown>
}

const ARC_STEPS = 24
const STYLE_PROPS = ['fillStyle', 'strokeStyle', 'globalAlpha', 'lineWidth', 'font', 'shadowColor']

export function recordDrawing(draw: (ctx: CanvasRenderingContext2D) => void): Paint[] {
  const paints: Paint[] = []
  const stack: DrawState[] = []
  let state: DrawState = {
    matrix: [1, 0, 0, 1, 0, 0],
    clip: null,
    props: { fillStyle: '#000', strokeStyle: '#000', globalAlpha: 1, lineWidth: 1, font: '' },
  }
  let dash: number[] = []
  let path: Point[] = []

  const at = (x: number, y: number): Point => {
    const [a, b, c, d, e, f] = state.matrix
    return { x: a * x + c * y + e, y: b * x + d * y + f }
  }
  const multiply = (a2: number, b2: number, c2: number, d2: number, e2: number, f2: number) => {
    const [a, b, c, d, e, f] = state.matrix
    state.matrix = [
      a * a2 + c * b2,
      b * a2 + d * b2,
      a * c2 + c * d2,
      b * c2 + d * d2,
      a * e2 + c * f2 + e,
      b * e2 + d * f2 + f,
    ]
  }
  const styleOf = (kind: Paint['kind']) => {
    const shown = STYLE_PROPS.map((name) => `${name}=${String(state.props[name])}`)
    return [kind, ...shown, `dash=${dash.join(',')}`].join(';')
  }
  const paint = (kind: Paint['kind'], points: Point[]) =>
    paints.push({ kind, style: styleOf(kind), points, clip: state.clip })
  const rectPoints = (x: number, y: number, w: number, h: number) => [
    at(x, y),
    at(x + w, y),
    at(x + w, y + h),
    at(x, y + h),
  ]
  const arcPoints = (x: number, y: number, r: number, a0: number, a1: number, ccw = false) => {
    let span = a1 - a0
    if (ccw) span = -(((a0 - a1) % (2 * Math.PI)) + 2 * Math.PI) % (2 * Math.PI)
    if (Math.abs(span) > 2 * Math.PI) span = 2 * Math.PI * Math.sign(span)
    return Array.from({ length: ARC_STEPS + 1 }, (_, i) => {
      const angle = a0 + (span * i) / ARC_STEPS
      return at(x + Math.cos(angle) * r, y + Math.sin(angle) * r)
    })
  }

  const methods: Record<string, (...args: never[]) => unknown> = {
    save: () => {
      stack.push({ ...state, props: { ...state.props } })
    },
    restore: () => {
      state = stack.pop() ?? state
    },
    translate: (x: number, y: number) => multiply(1, 0, 0, 1, x, y),
    rotate: (angle: number) =>
      multiply(Math.cos(angle), Math.sin(angle), -Math.sin(angle), Math.cos(angle), 0, 0),
    scale: (x: number, y: number) => multiply(x, 0, 0, y, 0, 0),
    transform: (a: number, b: number, c: number, d: number, e: number, f: number) =>
      multiply(a, b, c, d, e, f),
    setTransform: (a: number, b: number, c: number, d: number, e: number, f: number) => {
      state.matrix = [a, b, c, d, e, f]
    },
    resetTransform: () => {
      state.matrix = [1, 0, 0, 1, 0, 0]
    },
    setLineDash: (segments: number[]) => {
      dash = [...segments]
    },
    getLineDash: () => [...dash],
    beginPath: () => {
      path = []
    },
    closePath: () => {},
    moveTo: (x: number, y: number) => path.push(at(x, y)),
    lineTo: (x: number, y: number) => path.push(at(x, y)),
    quadraticCurveTo: (cx: number, cy: number, x: number, y: number) =>
      path.push(at(cx, cy), at(x, y)),
    bezierCurveTo: (c1x: number, c1y: number, c2x: number, c2y: number, x: number, y: number) =>
      path.push(at(c1x, c1y), at(c2x, c2y), at(x, y)),
    arc: (x: number, y: number, r: number, a0: number, a1: number, ccw?: boolean) =>
      path.push(...arcPoints(x, y, r, a0, a1, ccw)),
    ellipse: (x: number, y: number, rx: number, ry: number) =>
      path.push(...rectPoints(x - rx, y - ry, 2 * rx, 2 * ry)),
    rect: (x: number, y: number, w: number, h: number) => path.push(...rectPoints(x, y, w, h)),
    roundRect: (x: number, y: number, w: number, h: number) => path.push(...rectPoints(x, y, w, h)),
    fill: () => paint('fill', path),
    stroke: () => paint('stroke', path),
    clip: () => {
      state.clip = path
    },
    fillRect: (x: number, y: number, w: number, h: number) => paint('fill', rectPoints(x, y, w, h)),
    strokeRect: (x: number, y: number, w: number, h: number) =>
      paint('stroke', rectPoints(x, y, w, h)),
    clearRect: () => {},
    fillText: (text: string, x: number, y: number) => paint('text', [at(x, y)]),
    strokeText: (text: string, x: number, y: number) => paint('text', [at(x, y)]),
    measureText: (text: string) => ({ width: text.length * 10 }),
    drawImage: (...args: number[]) => {
      const [x, y, w, h] = args.length >= 9 ? args.slice(5) : args.slice(1)
      paint('image', rectPoints(x!, y!, w ?? 0, h ?? 0))
    },
    createLinearGradient: () => ({ addColorStop: () => {} }),
    createRadialGradient: () => ({ addColorStop: () => {} }),
    createPattern: () => ({}),
  }

  const ctx = new Proxy(
    {},
    {
      get: (_, name: string) => methods[name] ?? state.props[name],
      set: (_, name: string, value: unknown) => {
        state.props[name] = value
        return true
      },
    },
  ) as CanvasRenderingContext2D
  draw(ctx)
  return paints
}
