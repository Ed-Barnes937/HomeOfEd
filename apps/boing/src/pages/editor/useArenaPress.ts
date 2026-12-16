import { type PointerEvent, useRef } from 'react'

import { ARENA, type Point } from '../../engine/index.ts'

const SLIDE_PX = 8
const RIDE_ABOVE_FINGER_PX = 72

interface Press {
  readonly id: number
  readonly from: Point
  readonly finger: boolean
  sliding: boolean
  farthest: number
}

type ArenaPointerEvent = PointerEvent<HTMLCanvasElement>

export interface ArenaPressHandlers {
  onPointerDown(event: ArenaPointerEvent): void
  onPointerMove(event: ArenaPointerEvent): void
  onPointerUp(event: ArenaPointerEvent): void
  onPointerCancel(event: ArenaPointerEvent): void
}

export function useArenaPress(
  canPress: () => boolean,
  onSlide: (at: Point | null) => void,
  onLift: (at: Point) => void,
): ArenaPressHandlers {
  const pressRef = useRef<Press | null>(null)

  function pressOf(event: ArenaPointerEvent): Press | null {
    const press = pressRef.current
    return press?.id === event.pointerId ? press : null
  }

  return {
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0 || !canPress()) return
      event.currentTarget.setPointerCapture(event.pointerId)
      pressRef.current = {
        id: event.pointerId,
        from: { x: event.clientX, y: event.clientY },
        finger: event.pointerType === 'touch',
        sliding: false,
        farthest: 0,
      }
    },
    onPointerMove(event) {
      const press = pressOf(event)
      if (!press) return
      const moved = Math.hypot(event.clientX - press.from.x, event.clientY - press.from.y)
      press.farthest = Math.max(press.farthest, moved)
      if (!press.sliding && moved < SLIDE_PX) return
      press.sliding = true
      onSlide(arenaPointOf(event, press))
    },
    onPointerUp(event) {
      const press = pressOf(event)
      if (!press) return
      pressRef.current = null
      const at = arenaPointOf(event, press)
      onSlide(null)
      if (at) onLift(at)
    },
    onPointerCancel(event) {
      if (!pressOf(event)) return
      pressRef.current = null
      onSlide(null)
    },
  }
}

function arenaPointOf(event: ArenaPointerEvent, press: Press): Point | null {
  const box = event.currentTarget.getBoundingClientRect()
  const rise = press.sliding && press.finger ? riseOf(press, event.clientY - box.top) : 0
  const across = (event.clientX - box.left) / box.width
  const down = (event.clientY - rise - box.top) / box.height
  if (across < 0 || across > 1 || down < 0 || down > 1) return null
  return { x: across * ARENA.width, y: down * ARENA.height }
}

function riseOf(press: Press, belowTop: number): number {
  const risen = Math.min(RIDE_ABOVE_FINGER_PX, press.farthest - SLIDE_PX)
  return Math.max(0, Math.min(risen, belowTop))
}
