import { type CSSProperties, useEffect, useMemo, useSyncExternalStore } from 'react'

import type { Box, RestingPlace, ToyLayout } from './layout.ts'
import { animationFrames, createToyMotion, type FrameScheduler, type ToyMotion } from './motion.ts'
import { roomFor } from './physics.ts'
import type { ToySize } from './toy.ts'

export interface ToyPosition {
  x: number
  y: number
  rotation: number
}

export interface LiveToys {
  motion: ToyMotion
  positions: ReadonlyMap<string, ToyPosition>
}

export function useLiveToys(
  layout: ToyLayout,
  floor: Box,
  frames: FrameScheduler = animationFrames,
): LiveToys {
  const motion = useMemo(() => {
    const rooms = new Map(layout.places.map((place) => [place.id, roomFor(floor, place)]))
    return createToyMotion({
      frames,
      roomOf: (id) => rooms.get(id) ?? floor,
      bodies: new Map(
        layout.places.map(({ id, x, y, rotation }) => [
          id,
          { x, y, rotation, vx: 0, vy: 0, spin: 0 },
        ]),
      ),
    })
  }, [layout, floor, frames])
  useEffect(() => () => motion.dispose(), [motion])
  const positions = useSyncExternalStore(motion.subscribe, motion.snapshot)
  return { motion, positions }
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
