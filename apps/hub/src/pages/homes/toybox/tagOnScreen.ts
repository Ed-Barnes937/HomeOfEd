import { type RefObject, useLayoutEffect } from 'react'

import type { ToyPosition } from './positions.ts'

const EDGE = 8

export function useTagOnScreen(
  tag: RefObject<HTMLElement | null>,
  grown: boolean,
  growsUpward: boolean,
  position: ToyPosition,
): void {
  useLayoutEffect(() => {
    const el = tag.current
    if (!el) return
    el.style.translate = ''
    if (!grown) return
    const blurb = el.querySelector<HTMLElement>('[data-toy-blurb]')!
    const growing = blurb.offsetWidth > 0 ? blurb.scrollHeight - blurb.clientHeight : 0
    const box = el.getBoundingClientRect()
    const top = growsUpward ? box.top - growing : box.top
    const bottom = growsUpward ? box.bottom : box.bottom + growing
    const { clientWidth: width, clientHeight: height } = document.documentElement
    const x = Math.max(EDGE - box.left, Math.min(0, width - EDGE - box.right))
    const y = Math.max(EDGE - top, Math.min(0, height - EDGE - bottom))
    if (x || y) el.style.translate = `${x}px ${y}px`
  }, [tag, grown, growsUpward, position])
}
