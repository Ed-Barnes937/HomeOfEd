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

const FIRST_DELAY = 325
const STAGGER = 75
const DURATION = 950
const FADE = 200
const SPIN = -160
const SHRINK = 0.4
export const TUMBLE_EASING = 'cubic-bezier(0.18, 0.95, 0.3, 1.12)'

export function tumbleOut(layout: ToyLayout, mouth: Point): TumbleStep[] {
  const fromMouth = (place: Point) => Math.hypot(place.x - mouth.x, place.y - mouth.y)
  return layout.places
    .filter((place) => !place.nested)
    .sort((a, b) => fromMouth(a) - fromMouth(b))
    .map((place, i) => ({
      id: place.id,
      from: mouth,
      delay: FIRST_DELAY + i * STAGGER,
      duration: DURATION,
    }))
}

export function tumbleKeyframes(step: TumbleStep, rest: Pick<ToyPosition, 'x' | 'y'>): Keyframe[] {
  return [
    {
      offset: 0,
      transform: `translate(${step.from.x}px, ${step.from.y}px) rotate(${SPIN}deg) scale(${SHRINK})`,
      easing: TUMBLE_EASING,
    },
    { offset: 0, opacity: 0, easing: 'ease' },
    { offset: FADE / step.duration, opacity: 1 },
    {
      offset: 1,
      transform: `translate(${rest.x}px, ${rest.y}px) rotate(0deg) scale(1)`,
      opacity: 1,
    },
  ]
}

export function tumbleTiming(step: TumbleStep): KeyframeAnimationOptions {
  return { delay: step.delay, duration: step.duration, fill: 'backwards' }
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
  mouth: Point,
): void {
  const arrival = useRef<ToyLayout | null>(null)

  useLayoutEffect(() => {
    arrival.current ??= layout
    if (arrival.current !== layout) return
    if (prefersReducedMotion() || !toys.current) return
    const running = tumbleOut(layout, mouth).flatMap((step) => {
      const toy = toys.current!.querySelector<HTMLElement>(`[data-app-id="${CSS.escape(step.id)}"]`)
      const rest = layout.places.find((place) => place.id === step.id)
      if (!toy || !rest) return []
      return [toy.animate(tumbleKeyframes(step, rest), tumbleTiming(step))]
    })
    return () => running.forEach((animation) => animation.cancel())
  }, [toys, layout, mouth])
}
