import { useEffect, useRef } from 'react'

import type { ToyPointer } from './pointer.ts'
import styles from './Torch.module.scss'

interface TorchProps {
  pointer: ToyPointer
  lit: boolean
}

export function Torch({ pointer, lit }: TorchProps) {
  const beam = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const layer = beam.current
    const room = layer?.parentElement
    if (!layer || !room) return
    const aim = (x: number, y: number) => {
      layer.style.setProperty('--beam-x', `${x}px`)
      layer.style.setProperty('--beam-y', `${y}px`)
    }
    const unsubscribe = pointer.subscribe((at) => {
      if (at) aim(at.x, at.y)
    })
    const lightFocusedToy = (event: FocusEvent) => {
      const target = event.target as Element
      if (!target.closest('[data-app-id]') || !target.matches(':focus-visible')) return
      const rect = target.getBoundingClientRect()
      aim(rect.x + rect.width / 2, rect.y + rect.height / 2)
    }
    room.addEventListener('focusin', lightFocusedToy)
    return () => {
      unsubscribe()
      room.removeEventListener('focusin', lightFocusedToy)
    }
  }, [pointer])

  return (
    <div
      ref={beam}
      data-torch={lit ? 'on' : 'off'}
      className={`${styles.torch} ${lit ? styles.lit : ''}`}
      aria-hidden="true"
    />
  )
}

export function TorchIcon() {
  return (
    <svg className={styles.icon} viewBox="0 0 26 26" aria-hidden="true">
      <path
        d="M8 3 H18 L16 9 H10 Z"
        fill="#c8443a"
        stroke="#3a2e27"
        strokeWidth="1.5"
        strokeLinejoin="round"
      />
      <rect
        x="10"
        y="9"
        width="6"
        height="14"
        rx="2"
        fill="#4a4560"
        stroke="#3a2e27"
        strokeWidth="1.5"
      />
    </svg>
  )
}
