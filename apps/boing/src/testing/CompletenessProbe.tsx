import { useEffect } from 'react'

import { ARENA } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import {
  createStage,
  FIRST_OPEN_PAIR,
  missingDrawings,
  type PictureOf,
  sidesIn,
  THEMES,
} from '../themes/index.ts'
import { COMPLETENESS_PROBE_KEY, type CompletenessProbeApi } from './completenessProbeApi.ts'

const PX_PER_STEP = 8
const WIDTH = ARENA.width * PX_PER_STEP
const HEIGHT = ARENA.height * PX_PER_STEP

function hashOf(data: Uint8ClampedArray): string {
  let hash = 0x811c9dc5
  for (const byte of data) hash = Math.imul(hash ^ byte, 0x01000193) >>> 0
  return hash.toString(16)
}

export function CompletenessProbe() {
  useEffect(() => {
    const kinds = partKindsFor(coreDestruction())
    const readBack = document.createElement('canvas')
    readBack.width = WIDTH
    readBack.height = HEIGHT
    const readContext = readBack.getContext('2d', { willReadFrequently: true })!

    const api: CompletenessProbeApi = {
      missingFromEveryTheme: () =>
        THEMES.flatMap((theme) => {
          const canvas = document.createElement('canvas')
          canvas.style.width = `${WIDTH / window.devicePixelRatio}px`
          canvas.style.height = `${HEIGHT / window.devicePixelRatio}px`
          canvas.style.display = 'block'
          document.body.append(canvas)
          const sides = sidesIn(theme, FIRST_OPEN_PAIR)
          const stage = createStage(canvas, theme, sides)
          const pictureOf: PictureOf = (snapshot, ghost) => {
            stage.draw(snapshot, ghost)
            readContext.clearRect(0, 0, WIDTH, HEIGHT)
            readContext.drawImage(canvas, 0, 0)
            return hashOf(readContext.getImageData(0, 0, WIDTH, HEIGHT).data)
          }
          try {
            return missingDrawings(theme, sides, kinds, pictureOf)
          } finally {
            stage.destroy()
            canvas.remove()
          }
        }),
    }
    ;(window as unknown as Record<string, CompletenessProbeApi>)[COMPLETENESS_PROBE_KEY] = api
    return () => {
      delete (window as unknown as Record<string, CompletenessProbeApi | undefined>)[
        COMPLETENESS_PROBE_KEY
      ]
    }
  }, [])

  return null
}
