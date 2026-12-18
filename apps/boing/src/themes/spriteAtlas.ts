export interface SpriteDrawing {
  readonly name: string
  readonly width: number
  readonly height: number
  paint(context: CanvasRenderingContext2D): void
}

export interface AtlasRect {
  readonly x: number
  readonly y: number
  readonly width: number
  readonly height: number
}

export interface BakedAtlas {
  readonly image: HTMLCanvasElement
  readonly rects: ReadonlyMap<string, AtlasRect>
}

const ROW_WIDTH = 2048
const GUTTER = 4

export function bakeAtlas(drawings: readonly SpriteDrawing[], pxPerStep: number): BakedAtlas {
  const sized = drawings
    .map((drawing) => ({
      drawing,
      width: Math.ceil(drawing.width * pxPerStep),
      height: Math.ceil(drawing.height * pxPerStep),
    }))
    .sort((a, b) => b.height - a.height)

  const placed: { drawing: SpriteDrawing; rect: AtlasRect }[] = []
  let x = GUTTER
  let y = GUTTER
  let rowHeight = 0
  for (const { drawing, width, height } of sized) {
    if (x + width + GUTTER > ROW_WIDTH) {
      x = GUTTER
      y += rowHeight + GUTTER
      rowHeight = 0
    }
    placed.push({ drawing, rect: { x, y, width, height } })
    x += width + GUTTER
    rowHeight = Math.max(rowHeight, height)
  }

  const image = document.createElement('canvas')
  image.width = ROW_WIDTH
  image.height = y + rowHeight + GUTTER
  const context = image.getContext('2d')
  if (!context) throw new Error('could not bake sprites: no 2D canvas')

  const rects = new Map<string, AtlasRect>()
  for (const { drawing, rect } of placed) {
    context.save()
    context.beginPath()
    context.rect(rect.x, rect.y, rect.width, rect.height)
    context.clip()
    context.translate(rect.x + rect.width / 2, rect.y + rect.height / 2)
    context.scale(rect.width / drawing.width, rect.height / drawing.height)
    drawing.paint(context)
    context.restore()
    rects.set(drawing.name, rect)
  }
  return { image, rects }
}
