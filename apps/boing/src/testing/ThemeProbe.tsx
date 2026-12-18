import { useEffect, useRef } from 'react'

import { ARENA } from '../engine/index.ts'
import { createStage, FIRST_OPEN_PAIR, sidesIn, THEMES, toyBox } from '../themes/index.ts'
import { THEME_PROBE_KEY, type ThemeProbeApi } from './themeProbeApi.ts'

const PX_PER_STEP = 4
const WIDTH = ARENA.width * PX_PER_STEP
const HEIGHT = ARENA.height * PX_PER_STEP

export function ThemeProbe({
  themeName = toyBox.name,
  drawnPxPerStep = PX_PER_STEP,
}: {
  readonly themeName?: string
  readonly drawnPxPerStep?: number
}) {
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
      rowAt(snapshot, y) {
        stage.draw(snapshot)
        const row = document.createElement('canvas')
        row.width = canvas.width
        row.height = 1
        const rowContext = row.getContext('2d', { willReadFrequently: true })!
        const top = Math.floor((y / ARENA.height) * canvas.height)
        rowContext.drawImage(canvas, 0, top, canvas.width, 1, 0, 0, canvas.width, 1)
        const { data } = rowContext.getImageData(0, 0, canvas.width, 1)
        return Array.from({ length: canvas.width }, (_, x) => [
          data[x * 4] ?? 0,
          data[x * 4 + 1] ?? 0,
          data[x * 4 + 2] ?? 0,
        ])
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
      async pictureColourAt(snapshot, x, y) {
        const image = new Image()
        image.src = theme.pictures(sidesIn(theme, FIRST_OPEN_PAIR))(snapshot)
        await image.decode()
        const picture = document.createElement('canvas')
        picture.width = WIDTH
        picture.height = HEIGHT
        const context = picture.getContext('2d')!
        context.drawImage(image, 0, 0, WIDTH, HEIGHT)
        const { data } = context.getImageData(x * PX_PER_STEP, y * PX_PER_STEP, 1, 1)
        return [data[0] ?? 0, data[1] ?? 0, data[2] ?? 0]
      },
      async trayIconPixels(kind) {
        const source = theme.trayIcons(sidesIn(theme, FIRST_OPEN_PAIR)).get(kind)
        if (!source) throw new Error(`${theme.name} has no tray icon for a "${kind}"`)
        const image = new Image()
        image.src = source
        await image.decode()
        const icon = document.createElement('canvas')
        icon.width = image.naturalWidth
        icon.height = image.naturalHeight
        const context = icon.getContext('2d')!
        context.drawImage(image, 0, 0)
        const { data } = context.getImageData(0, 0, icon.width, icon.height)
        const colours = new Set<string>()
        let partlySeeThrough = 0
        for (let at = 0; at < data.length; at += 4) {
          const alpha = data[at + 3]!
          if (alpha === 0) continue
          if (alpha < 255) partlySeeThrough++
          colours.add(`${data[at]},${data[at + 1]},${data[at + 2]}`)
        }
        return { colours: colours.size, partlySeeThrough }
      },
    }
    ;(window as unknown as Record<string, ThemeProbeApi>)[THEME_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, ThemeProbeApi | undefined>)[THEME_PROBE_KEY]
      stage.destroy()
    }
  }, [themeName])

  return (
    <canvas
      ref={canvasRef}
      style={{
        width: ARENA.width * drawnPxPerStep,
        height: ARENA.height * drawnPxPerStep,
        display: 'block',
      }}
    />
  )
}
