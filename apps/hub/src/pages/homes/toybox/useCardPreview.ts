import { type RefObject, useEffect, useRef } from 'react'

import { type Preview, type PreviewKind, startPreview } from '../../previews.ts'
import { prefersReducedMotion } from './tumble.ts'

const ZOOM = 1.3

export function useCardPreview(
  canvas: RefObject<HTMLCanvasElement | null>,
  kind: PreviewKind,
  theme: string,
): void {
  const dark = useRef(theme === 'dark')
  const preview = useRef<Preview | null>(null)

  useEffect(() => {
    dark.current = theme === 'dark'
    preview.current?.redraw()
  }, [theme])

  useEffect(() => {
    const cv = canvas.current
    if (!cv) return
    const running = startPreview(cv, kind, dark, prefersReducedMotion() ? 'still' : 'motion', ZOOM)
    preview.current = running
    let gone = false
    void document.fonts?.ready.then(() => {
      if (!gone) running.redraw()
    })
    return () => {
      gone = true
      running.stop()
      preview.current = null
    }
  }, [canvas, kind])
}
