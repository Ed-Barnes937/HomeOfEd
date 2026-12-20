import { type MouseEvent, type PointerEvent, useState } from 'react'

export const TAP_SLOP = 6

export interface ToyPress {
  down(x: number, y: number): void
  move(x: number, y: number): void
  opens(): boolean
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
    opens() {
      const tap = !moved
      origin = null
      moved = false
      return tap
    },
  }
}

export interface ToyPressHandlers {
  onPointerDown(event: PointerEvent<HTMLElement>): void
  onPointerMove(event: PointerEvent<HTMLElement>): void
  onClick(event: MouseEvent<HTMLElement>): void
}

export function useToyPress(open: (body: HTMLElement) => void): ToyPressHandlers {
  const [press] = useState(createToyPress)
  return {
    onPointerDown: (event) => press.down(event.clientX, event.clientY),
    onPointerMove: (event) => press.move(event.clientX, event.clientY),
    onClick: (event) => {
      if (press.opens()) open(event.currentTarget)
    },
  }
}
