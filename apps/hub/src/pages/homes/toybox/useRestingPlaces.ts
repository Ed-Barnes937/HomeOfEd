import { useLayoutEffect, useMemo, useState } from 'react'

import type { AppEntry } from '../../appRegistry.ts'
import { type Box, layoutToys, type ToyLayout, toysToPlace } from './layout.ts'
import { type Scene, sceneFor, type Viewport } from './scene.ts'
import { toyFor } from './toyFor.ts'

interface Room {
  viewport: Viewport
  corner: Box | null
}

function measureRoom(): Room {
  const corner = document.querySelector('[data-shell-corner]')?.getBoundingClientRect()
  return {
    viewport: { width: window.innerWidth, height: window.innerHeight },
    corner: corner
      ? { x: corner.x, y: corner.y, width: corner.width, height: corner.height }
      : null,
  }
}

export function useRestingPlaces(
  apps: readonly AppEntry[],
): { scene: Scene; layout: ToyLayout } | null {
  const [room, setRoom] = useState<Room | null>(null)

  useLayoutEffect(() => {
    const remeasure = () =>
      setRoom((previous) =>
        previous && previous.viewport.width === window.innerWidth ? previous : measureRoom(),
      )
    remeasure()
    window.addEventListener('resize', remeasure)
    return () => window.removeEventListener('resize', remeasure)
  }, [])

  return useMemo(() => {
    if (!room) return null
    const scene = sceneFor(room.viewport, room.corner)
    const toys = toysToPlace(apps, (app) => toyFor(app).toy.size, scene.phone)
    return { scene, layout: layoutToys(toys, scene) }
  }, [room, apps])
}
