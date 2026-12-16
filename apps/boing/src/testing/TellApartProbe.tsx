import { useEffect } from 'react'

import { ARENA } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { createStage, sidesIn, THEMES, type View } from '../themes/index.ts'
import { measurePair, type Painter } from '../themes/themeChecks.ts'
import { TELL_APART_PROBE_KEY, type TellApartProbeApi } from './tellApartProbeApi.ts'

const AROUND_THE_THING: View = {
  x: ARENA.width / 4 - 6,
  y: ARENA.height / 2 - 4,
  width: 12,
  height: 8,
}

export function TellApartProbe() {
  useEffect(() => {
    const kinds = partKindsFor(coreDestruction())

    const api: TellApartProbeApi = {
      measureEveryTheme: (cssPxPerStep, pairs) => {
        const width = Math.round(AROUND_THE_THING.width * cssPxPerStep)
        const height = Math.round(AROUND_THE_THING.height * cssPxPerStep)
        const readBack = document.createElement('canvas')
        readBack.width = width
        readBack.height = height
        const readContext = readBack.getContext('2d', { willReadFrequently: true })!
        readContext.imageSmoothingQuality = 'high'

        return THEMES.map((theme) => {
          const canvas = document.createElement('canvas')
          Object.assign(canvas.style, {
            width: `${width}px`,
            height: `${height}px`,
            display: 'block',
          })
          document.body.append(canvas)
          const stage = createStage(canvas, theme, sidesIn(theme, pairs[0]!), AROUND_THE_THING)
          const paint: Painter = (snapshot) => {
            stage.draw(snapshot)
            readContext.clearRect(0, 0, width, height)
            readContext.drawImage(canvas, 0, 0, width, height)
            return readContext.getImageData(0, 0, width, height)
          }
          try {
            return {
              theme: theme.name,
              pairs: pairs.map((pair) => {
                stage.rebake(theme, sidesIn(theme, pair))
                return measurePair(pair, kinds, paint)
              }),
            }
          } finally {
            stage.destroy()
            canvas.remove()
          }
        })
      },
    }
    ;(window as unknown as Record<string, TellApartProbeApi>)[TELL_APART_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, TellApartProbeApi | undefined>)[
        TELL_APART_PROBE_KEY
      ]
    }
  }, [])

  return null
}
