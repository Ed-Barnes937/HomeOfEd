import { type PointerEvent, useRef } from 'react'

import { ARENA, type Point } from '../../engine/index.ts'

const SLIDE_PX = 8
const RIDE_ABOVE_FINGER_PX = 72

interface Press {
  readonly id: number
  readonly from: Point
  readonly start: Point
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
  onSlide: (at: Point | null, from: Point) => void,
  onLift: (at: Point, from: Point, slid: boolean) => void,
): ArenaPressHandlers {
  const pressRef = useRef<Press | null>(null)

  function pressOf(event: ArenaPointerEvent): Press | null {
    const press = pressRef.current
    return press?.id === event.pointerId ? press : null
  }

  return {
    onPointerDown(event) {
      if (!event.isPrimary || event.button !== 0 || !canPress()) return
      const start = arenaPointOf(event, 0)
      if (!start) return
      event.currentTarget.setPointerCapture(event.pointerId)
      pressRef.current = {
        id: event.pointerId,
        from: { x: event.clientX, y: event.clientY },
        start,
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
      onSlide(slidPointOf(event, press), press.start)
    },
    onPointerUp(event) {
      const press = pressOf(event)
      if (!press) return
      pressRef.current = null
      const at = slidPointOf(event, press)
      onSlide(null, press.start)
      if (at) onLift(at, press.start, press.sliding)
    },
    onPointerCancel(event) {
      const press = pressOf(event)
      if (!press) return
      pressRef.current = null
      onSlide(null, press.start)
    },
  }
}

function slidPointOf(event: ArenaPointerEvent, press: Press): Point | null {
  return arenaPointOf(event, press.sliding && press.finger ? riseOf(press, event) : 0)
}

function arenaPointOf(event: ArenaPointerEvent, rise: number): Point | null {
  const box = event.currentTarget.getBoundingClientRect()
  const across = (event.clientX - box.left) / box.width
  const down = (event.clientY - rise - box.top) / box.height
  if (across < 0 || across > 1 || down < 0 || down > 1) return null
  return { x: across * ARENA.width, y: down * ARENA.height }
}

function riseOf(press: Press, event: ArenaPointerEvent): number {
  const belowTop = event.clientY - event.currentTarget.getBoundingClientRect().top
  const risen = Math.min(RIDE_ABOVE_FINGER_PX, press.farthest - SLIDE_PX)
  return Math.max(0, Math.min(risen, belowTop))
}
