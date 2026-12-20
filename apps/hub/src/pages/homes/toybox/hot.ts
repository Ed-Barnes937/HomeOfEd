import { type FocusEvent, useState } from 'react'

export interface HotHandlers {
  onPointerEnter(): void
  onPointerLeave(): void
  onFocus(event: FocusEvent<HTMLElement>): void
  onBlur(event: FocusEvent<HTMLElement>): void
}

export function useHot(held: boolean): { hot: boolean; handlers: HotHandlers } {
  const [hovered, setHovered] = useState(false)
  const [focused, setFocused] = useState(false)
  return {
    hot: hovered || focused || held,
    handlers: {
      onPointerEnter: () => setHovered(true),
      onPointerLeave: () => setHovered(false),
      onFocus: (event) => setFocused(event.target.matches(':focus-visible')),
      onBlur(event) {
        if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false)
      },
    },
  }
}
