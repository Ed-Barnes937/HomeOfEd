import { type RefObject, useEffect, useRef } from 'react'

import styles from './Eyes.module.scss'
import { stroke } from './ink.ts'
import { type PointerAt, useToyPointer } from './pointer.ts'
import { prefersReducedMotion } from './tumble.ts'

export interface Gaze {
  cx: number
  cy: number
  reach: number
  rest?: { x: number; y: number }
}

const FULL_REACH_AT = 120

export function useGaze(pupil: RefObject<SVGGraphicsElement | null>, gaze: Gaze): void {
  const pointer = useToyPointer()
  const { cx, cy, reach } = gaze
  const restX = gaze.rest?.x ?? 0
  const restY = gaze.rest?.y ?? 0

  useEffect(() => {
    if (prefersReducedMotion()) return
    let frame = 0
    let at: PointerAt | null = null
    const aim = () => {
      frame = 0
      const space = pupil.current?.parentElement as SVGGraphicsElement | null | undefined
      const toScreen = space?.getScreenCTM()
      if (!at || !pupil.current || !toScreen) return
      const local = new DOMPoint(at.x, at.y).matrixTransform(toScreen.inverse())
      const dx = local.x - cx
      const dy = local.y - cy
      const distance = Math.hypot(dx, dy) || 1
      const along = Math.min(1, distance / FULL_REACH_AT) * reach
      pupil.current.style.transform = `translate(${(dx / distance) * along - restX}px, ${(dy / distance) * along - restY}px)`
    }
    const unsubscribe = pointer.subscribe((next) => {
      if (!next) return
      at = next
      if (!frame) frame = requestAnimationFrame(aim)
    })
    return () => {
      unsubscribe()
      cancelAnimationFrame(frame)
    }
  }, [pointer, pupil, cx, cy, reach, restX, restY])
}

export interface EyeProps {
  cx: number
  cy: number
  r: number
  pupil: number
  rest?: { x: number; y: number }
  strokeWidth?: number
  className?: string
}

export function Eye({ cx, cy, r, pupil, rest, strokeWidth = 2, className }: EyeProps) {
  const ball = useRef<SVGCircleElement>(null)
  useGaze(ball, { cx, cy, reach: pupil * 0.75, rest })
  return (
    <>
      <circle
        data-eye=""
        data-part="eye"
        className={className}
        cx={cx}
        cy={cy}
        r={r}
        fill="#fff"
        {...stroke(strokeWidth)}
      />
      <circle
        ref={ball}
        data-pupil=""
        className={styles.pupil}
        cx={cx + (rest?.x ?? 0)}
        cy={cy + (rest?.y ?? 0)}
        r={pupil}
        fill="#111"
      />
    </>
  )
}
