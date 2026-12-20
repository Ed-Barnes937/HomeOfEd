import { useMemo, type CSSProperties } from 'react'

import type { RestingPlace, ToyLayout } from './layout.ts'
import type { ToySize } from './toy.ts'

export interface ToyPosition {
  x: number
  y: number
  rotation: number
}

export function useToyPositions(layout: ToyLayout): ReadonlyMap<string, ToyPosition> {
  return useMemo(
    () => new Map(layout.places.map(({ id, x, y, rotation }) => [id, { x, y, rotation }])),
    [layout],
  )
}

export function toyAt(position: ToyPosition): CSSProperties {
  return { transform: `translate(${position.x}px, ${position.y}px)` }
}

export function bodyAt(size: ToySize, scale: number, position: ToyPosition): CSSProperties {
  return {
    width: size.width * scale,
    height: size.height * scale,
    transform: `translate(-50%, -50%) rotate(${position.rotation}deg)`,
  }
}

export function labelAt(place: RestingPlace): CSSProperties {
  return {
    left: place.label.x - place.x,
    top: place.label.y - place.y,
    width: place.label.width,
    height: place.label.height,
  }
}
