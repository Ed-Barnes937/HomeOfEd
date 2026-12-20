import { type RefObject, useLayoutEffect, useRef } from 'react'

import type { ToyLayout } from './layout.ts'
import type { ToyPosition } from './positions.ts'
import type { Point } from './scene.ts'

export interface TumbleStep {
  id: string
  from: Point
  delay: number
  duration: number
}

const FIRST_DELAY = 250
const STAGGER = 75
const DURATION = 950
const SPIN = -160
const SHRINK = 0.4
const SEEN_BY = 0.35
export const TUMBLE_EASING = 'cubic-bezier(0.18, 0.95, 0.3, 1.12)'

export function tumbleOut(layout: ToyLayout, mouth: Point): TumbleStep[] {
  return layout.places.flatMap((place, i) =>
    place.nested
      ? []
      : [{ id: place.id, from: mouth, delay: FIRST_DELAY + i * STAGGER, duration: DURATION }],
  )
}

export function tumbleKeyframes(step: TumbleStep, rest: Pick<ToyPosition, 'x' | 'y'>): Keyframe[] {
  return [
    {
      offset: 0,
      transform: `translate(${step.from.x}px, ${step.from.y}px) rotate(${SPIN}deg) scale(${SHRINK})`,
      opacity: 0,
    },
    { offset: SEEN_BY, opacity: 1 },
    {
      offset: 1,
      transform: `translate(${rest.x}px, ${rest.y}px) rotate(0deg) scale(1)`,
      opacity: 1,
    },
  ]
}

export function prefersReducedMotion(): boolean {
  return window.matchMedia?.('(prefers-reduced-motion: reduce)').matches ?? false
}

export function finishTumble(toy: Element | null): void {
  toy?.getAnimations().forEach((animation) => animation.finish())
}

export function useTumble(
  toys: RefObject<HTMLElement | null>,
  layout: ToyLayout,
  positions: ReadonlyMap<string, ToyPosition>,
  mouth: Point,
): void {
  const arrival = useRef<ToyLayout | null>(null)

  useLayoutEffect(() => {
    arrival.current ??= layout
    if (arrival.current !== layout) return
    if (prefersReducedMotion() || !toys.current) return
    const running = tumbleOut(layout, mouth).flatMap((step) => {
      const toy = toys.current!.querySelector<HTMLElement>(`[data-app-id="${CSS.escape(step.id)}"]`)
      const rest = positions.get(step.id)
      if (!toy || !rest) return []
      return [
        toy.animate(tumbleKeyframes(step, rest), {
          delay: step.delay,
          duration: step.duration,
          easing: TUMBLE_EASING,
          fill: 'backwards',
        }),
      ]
    })
    return () => running.forEach((animation) => animation.cancel())
  }, [toys, layout, positions, mouth])
}
