import { type MouseEvent, type PointerEvent, useRef, useState } from 'react'

import type { ToyMotion } from './motion.ts'
import { type PointerSample, throwVelocity, type Velocity } from './physics.ts'
import type { Point } from './scene.ts'
import { finishTumble, prefersReducedMotion } from './tumble.ts'

export const TAP_SLOP = 6

export interface ToyPress {
  down(x: number, y: number): void
  move(x: number, y: number): void
  up(): void
  dragging(): boolean
  opens(how?: { keyboard: boolean }): boolean
}

export function createToyPress(slop = TAP_SLOP): ToyPress {
  let origin: { x: number; y: number } | null = null
  let moved = false
  return {
    down(x, y) {
      origin = { x, y }
      moved = false
    },
    move(x, y) {
      if (origin && Math.hypot(x - origin.x, y - origin.y) > slop) moved = true
    },
    up() {
      origin = null
    },
    dragging: () => origin !== null && moved,
    opens(how) {
      const tap = how?.keyboard || !moved
      origin = null
      moved = false
      return tap
    },
  }
}

export interface ToyPressHandlers {
  onPointerDown(event: PointerEvent<HTMLElement>): void
  onPointerMove(event: PointerEvent<HTMLElement>): void
  onPointerUp(event: PointerEvent<HTMLElement>): void
  onPointerCancel(event: PointerEvent<HTMLElement>): void
  onLostPointerCapture(event: PointerEvent<HTMLElement>): void
  onClick(event: MouseEvent<HTMLElement>): void
}

export interface HeldToy {
  motion: ToyMotion
  id: string
  onGrab: () => void
}

interface Hold {
  pointer: number
  from: Point
  start: Point
  samples: PointerSample[]
}

const STILL: Velocity = { vx: 0, vy: 0, spin: 0 }

export function useToyPress(
  open: (body: HTMLElement) => void,
  { motion, id, onGrab }: HeldToy,
): { held: boolean; handlers: ToyPressHandlers } {
  const [press] = useState(createToyPress)
  const [held, setHeld] = useState(false)
  const hold = useRef<Hold | null>(null)

  const letGo = (velocity: Velocity) => {
    if (!hold.current) return
    hold.current = null
    press.up()
    motion.release(id, velocity)
    setHeld(false)
  }

  return {
    held,
    handlers: {
      onPointerDown(event) {
        if (!event.isPrimary || event.button !== 0) return
        const body = motion.get(id)
        if (!body) return
        event.currentTarget.setPointerCapture(event.pointerId)
        finishTumble(event.currentTarget.closest('[data-app-id]'))
        motion.grab(id)
        onGrab()
        const from = { x: event.clientX, y: event.clientY }
        hold.current = {
          pointer: event.pointerId,
          from,
          start: { x: body.x, y: body.y },
          samples: [{ ...from, time: event.timeStamp }],
        }
        press.down(from.x, from.y)
        setHeld(true)
      },
      onPointerMove(event) {
        const holding = hold.current
        if (!holding || holding.pointer !== event.pointerId) return
        if (event.buttons === 0) {
          if (event.currentTarget.hasPointerCapture(event.pointerId))
            event.currentTarget.releasePointerCapture(event.pointerId)
          letGo(STILL)
          return
        }
        press.move(event.clientX, event.clientY)
        if (!press.dragging()) return
        holding.samples.push({ x: event.clientX, y: event.clientY, time: event.timeStamp })
        motion.drag(id, {
          x: holding.start.x + event.clientX - holding.from.x,
          y: holding.start.y + event.clientY - holding.from.y,
        })
      },
      onPointerUp(event) {
        if (hold.current?.pointer !== event.pointerId) return
        letGo(
          press.dragging() && !prefersReducedMotion()
            ? throwVelocity(hold.current.samples, event.timeStamp)
            : STILL,
        )
      },
      onPointerCancel: () => letGo(STILL),
      onLostPointerCapture: () => letGo(STILL),
      onClick(event) {
        if (press.opens({ keyboard: event.detail === 0 })) open(event.currentTarget)
      },
    },
  }
}
