import type { HandPose } from './handPath.ts'

const GLOVE_SIZE = 64
const GLOVE_UNITS = 96
const PRESS_SCALE = 0.88
const OUTLINE = '#0b1230'
const FABRIC = '#ffffff'
const RING_RADIUS = 22

type Block = readonly [x: number, y: number, width: number, height: number, radius: number]

const FOLDED_FINGERS: readonly Block[] = [
  [7, 20, 14, 26, 7],
  [21, 22, 14, 26, 7],
  [35, 28, 12, 22, 6],
]
const PALM: Block = [-7, 34, 54, 46, 14]
const INDEX: Block = [-7, 0, 14, 44, 7]
const CUFF: Block = [-3, 78, 46, 18, 5]

export function drawGlove(ctx: CanvasRenderingContext2D, pose: HandPose): void {
  ctx.save()
  ctx.translate(pose.x, pose.y)
  if (pose.press > 0) drawPressRing(ctx)
  const scale = (GLOVE_SIZE / GLOVE_UNITS) * (pose.press > 0 ? PRESS_SCALE : 1)
  ctx.scale(scale, scale)
  ctx.lineWidth = 4
  ctx.lineJoin = 'round'
  ctx.strokeStyle = OUTLINE
  ctx.fillStyle = FABRIC

  ctx.save()
  ctx.translate(-4, 52)
  ctx.rotate(-0.6)
  block(ctx, [-26, -8, 30, 16, 8])
  ctx.restore()
  block(ctx, PALM)
  for (const finger of FOLDED_FINGERS) block(ctx, finger)
  block(ctx, INDEX)
  block(ctx, CUFF)
  ctx.restore()
}

function block(ctx: CanvasRenderingContext2D, [x, y, width, height, radius]: Block): void {
  ctx.beginPath()
  ctx.roundRect(x, y, width, height, radius)
  ctx.fill()
  ctx.stroke()
}

function drawPressRing(ctx: CanvasRenderingContext2D): void {
  ctx.beginPath()
  ctx.arc(0, 0, RING_RADIUS, 0, Math.PI * 2)
  ctx.lineWidth = 3
  ctx.strokeStyle = FABRIC
  ctx.stroke()
}
