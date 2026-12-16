import { useEffect, useRef } from 'react'

import { type Blend, Renderer, SpriteBatch } from '../themes/renderer.ts'
import { RENDERER_PROBE_KEY, type RendererProbeApi, type Rgb } from './rendererProbeApi.ts'

const WIDTH = 80
const HEIGHT = 10
const VIEW = { x: 0, y: 0, width: 1, height: 1 }
const WHOLE_UNITS = { perStep: 1, turns: 4 }

function texels(colours: readonly string[]): HTMLCanvasElement {
  const image = document.createElement('canvas')
  image.width = colours.length
  image.height = 1
  const context = image.getContext('2d')!
  colours.forEach((colour, x) => {
    context.fillStyle = colour
    context.fillRect(x, 0, 1, 1)
  })
  return image
}

export function RendererProbe() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const renderer = Renderer.create(canvas)
    const readBack = document.createElement('canvas')
    readBack.width = WIDTH
    readBack.height = HEIGHT
    const readContext = readBack.getContext('2d', { willReadFrequently: true })!
    readContext.imageSmoothingEnabled = false

    const row = (): Rgb[] => {
      readContext.clearRect(0, 0, WIDTH, HEIGHT)
      readContext.drawImage(canvas, 0, 0, WIDTH, HEIGHT)
      const { data } = readContext.getImageData(0, HEIGHT / 2, WIDTH, 1)
      return Array.from({ length: WIDTH }, (_, x) => [
        data[x * 4] ?? 0,
        data[x * 4 + 1] ?? 0,
        data[x * 4 + 2] ?? 0,
      ])
    }

    const api: RendererProbeApi = {
      stretchTwoTexels(grid, loadedUnder = grid) {
        renderer.useGrid(loadedUnder)
        const sheet = renderer.loadSheet(texels(['#ff0000', '#0000ff']))
        renderer.useGrid(grid)
        const batch = new SpriteBatch()
        batch.add(sheet.frame(0, 0, 2, 1), 0.5, 0.5, 1, 1)
        renderer.begin(VIEW)
        renderer.draw(sheet, batch)
        const drawn = row()
        renderer.unloadSheet(sheet)
        return drawn
      },
      drawRedBar(grid, { x, width, angle }) {
        renderer.useGrid(grid)
        const sheet = renderer.loadSheet(texels(['#ff0000']))
        const batch = new SpriteBatch()
        batch.add(sheet.frame(0, 0, 1, 1), x, 0.5, width, 1, angle)
        renderer.begin(VIEW)
        renderer.draw(sheet, batch)
        const drawn = row()
        renderer.unloadSheet(sheet)
        return drawn
      },
      overlapRedThenGreen(blend: Blend) {
        renderer.useGrid(WHOLE_UNITS)
        const sheet = renderer.loadSheet(texels(['#800000', '#008000']))
        const red = new SpriteBatch()
        red.add(sheet.frame(0, 0, 1, 1), 0.5, 0.5, 1, 1)
        const green = new SpriteBatch()
        green.add(sheet.frame(1, 0, 1, 1), 0.5, 0.5, 1, 1)
        renderer.begin(VIEW)
        renderer.draw(sheet, red, 'normal')
        renderer.draw(sheet, green, blend)
        const drawn = row()[WIDTH / 2]!
        renderer.unloadSheet(sheet)
        return drawn
      },
    }
    ;(window as unknown as Record<string, RendererProbeApi>)[RENDERER_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, RendererProbeApi | undefined>)[RENDERER_PROBE_KEY]
      renderer.destroy()
    }
  }, [])

  return <canvas ref={canvasRef} style={{ width: WIDTH, height: HEIGHT, display: 'block' }} />
}
