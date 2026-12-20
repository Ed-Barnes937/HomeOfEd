import { type RefObject, useEffect, useRef } from 'react'

import { type Drive, type Preview, type PreviewKind, startPreview } from '../../previews.ts'
import type { Theme } from '../../useColourTheme.ts'

const SETTLE_MS = 140
const TILE_SCENE = { width: 170, height: 170 }
const HERO_SCENE = { width: 210, height: 175 }

type Scene = { width: number; height: number }
type Refs = {
  row: RefObject<HTMLElement | null>
  hero: RefObject<HTMLCanvasElement | null>
}

const prefersReducedMotion = (): boolean =>
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

function start(cv: HTMLCanvasElement, scene: Scene, dark: { current: boolean }, drive: Drive) {
  const zoom = Math.max(cv.clientWidth / scene.width, cv.clientHeight / scene.height)
  return startPreview(cv, cv.dataset.kind as PreviewKind, dark, drive, zoom)
}

export function useConsolePreviews(
  refs: Refs,
  {
    focusIndex,
    focusId,
    theme,
    layout,
  }: {
    focusIndex: number
    focusId: string
    theme: Theme
    layout: number
  },
): void {
  const dark = useRef(theme === 'dark')
  const live = useRef(new Set<Preview>())

  useEffect(() => {
    dark.current = theme === 'dark'
    for (const preview of live.current) preview.redraw()
  }, [theme])

  useEffect(() => {
    const canvases = refs.row.current!.querySelectorAll<HTMLCanvasElement>('canvas[data-kind]')
    const stills = Array.from(canvases, (cv) => start(cv, TILE_SCENE, dark, 'still'))
    for (const preview of stills) live.current.add(preview)
    return () => {
      for (const preview of stills) {
        preview.stop()
        live.current.delete(preview)
      }
    }
  }, [refs.row, layout])

  useEffect(() => {
    const hero = refs.hero.current
    if (!hero || !prefersReducedMotion()) return
    const still = start(hero, HERO_SCENE, dark, 'still')
    live.current.add(still)
    return () => {
      live.current.delete(still)
    }
  }, [refs.hero, focusId, layout])

  useEffect(() => {
    if (prefersReducedMotion()) return
    const running: Preview[] = []
    const settle = setTimeout(() => {
      const tile = refs.row.current!.querySelectorAll('[data-app]')[focusIndex]
      const tileCanvas = tile?.querySelector<HTMLCanvasElement>('canvas[data-kind]')
      if (tileCanvas) running.push(start(tileCanvas, TILE_SCENE, dark, 'motion'))
      if (refs.hero.current) running.push(start(refs.hero.current, HERO_SCENE, dark, 'motion'))
      for (const preview of running) live.current.add(preview)
    }, SETTLE_MS)
    return () => {
      clearTimeout(settle)
      for (const preview of running) {
        preview.stop()
        live.current.delete(preview)
      }
    }
  }, [refs.row, refs.hero, focusIndex, focusId, layout])
}
