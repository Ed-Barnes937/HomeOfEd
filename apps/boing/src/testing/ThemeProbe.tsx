import { useEffect, useRef } from 'react'

import { ARENA } from '../engine/index.ts'
import { createStage, FIRST_OPEN_PAIR, sidesIn, THEMES, toyBox } from '../themes/index.ts'
import { THEME_PROBE_KEY, type ThemeProbeApi } from './themeProbeApi.ts'

const PX_PER_STEP = 4
const WIDTH = ARENA.width * PX_PER_STEP
const HEIGHT = ARENA.height * PX_PER_STEP

export function ThemeProbe({ themeName = toyBox.name }: { readonly themeName?: string }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const theme = THEMES.find(({ name }) => name === themeName)
    if (!theme) throw new Error(`no theme called "${themeName}"`)
    const stage = createStage(canvas, theme, sidesIn(theme, FIRST_OPEN_PAIR))
    const readBack = document.createElement('canvas')
    readBack.width = WIDTH
    readBack.height = HEIGHT
    const readContext = readBack.getContext('2d', { willReadFrequently: true })!

    const api: ThemeProbeApi = {
      colourAt(snapshot, x, y) {
        stage.draw(snapshot)
        readContext.clearRect(0, 0, WIDTH, HEIGHT)
        readContext.drawImage(canvas, 0, 0, WIDTH, HEIGHT)
        const { data } = readContext.getImageData(x * PX_PER_STEP, y * PX_PER_STEP, 1, 1)
        return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0]
      },
      signatureOf(snapshot, ghost = null) {
        stage.draw(snapshot, ghost)
        readContext.clearRect(0, 0, WIDTH, HEIGHT)
        readContext.drawImage(canvas, 0, 0, WIDTH, HEIGHT)
        const { data } = readContext.getImageData(0, 0, WIDTH, HEIGHT)
        let hash = 0x811c9dc5
        for (const byte of data) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0
        return hash.toString(16)
      },
    }
    ;(window as unknown as Record<string, ThemeProbeApi>)[THEME_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, ThemeProbeApi | undefined>)[THEME_PROBE_KEY]
      stage.destroy()
    }
  }, [themeName])

  return <canvas ref={canvasRef} style={{ width: WIDTH, height: HEIGHT, display: 'block' }} />
}
