import { type RefObject, useLayoutEffect, useMemo, useState } from 'react'

import type { AppEntry } from '../../appRegistry.ts'
import { type Box, layoutToys, type ToyLayout, toysToPlace } from './layout.ts'
import { type Scene, sceneFor, type Viewport } from './scene.ts'
import { toyFor } from './toyFor.ts'

interface Room {
  viewport: Viewport
  chrome: Box[]
}

function measureRoom(chrome: readonly (Element | null)[]): Room {
  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    chrome: chrome.flatMap((element) => {
      if (!element) return []
      const { x, y, width, height } = element.getBoundingClientRect()
      return [{ x, y, width, height }]
    }),
  }
}

export function useRestingPlaces(
  apps: readonly AppEntry[],
  chrome: RefObject<HTMLElement | null>,
): { scene: Scene; layout: ToyLayout } | null {
  const [room, setRoom] = useState<Room | null>(null)

  useLayoutEffect(() => {
    const remeasure = () =>
      setRoom((previous) =>
        previous && previous.viewport.width === window.innerWidth
          ? previous
          : measureRoom([document.querySelector('[data-shell-corner]'), chrome.current]),
      )
    remeasure()
    window.addEventListener('resize', remeasure)
    return () => window.removeEventListener('resize', remeasure)
  }, [chrome])

  return useMemo(() => {
    if (!room) return null
    const scene = sceneFor(room.viewport, room.chrome)
    const toys = toysToPlace(apps, (app) => toyFor(app).toy.size, scene.phone)
    return { scene, layout: layoutToys(toys, scene) }
  }, [room, apps])
}
