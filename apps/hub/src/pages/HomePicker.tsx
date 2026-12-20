import { useEffect, useId, useRef, useState, type KeyboardEvent } from 'react'

import type { HomeEntry } from './homes/homes.ts'
import styles from './HomePicker.module.scss'

interface HomePickerProps {
  homes: readonly HomeEntry[]
  currentId: string
  onChoose: (id: string) => void
}

export function HomePicker({ homes, currentId, onChoose }: HomePickerProps) {
  const [open, setOpen] = useState(false)
  const wrapper = useRef<HTMLDivElement>(null)
  const button = useRef<HTMLButtonElement>(null)
  const options = useRef<(HTMLButtonElement | null)[]>([])
  const titleId = useId()

  useEffect(() => {
    if (!open) return
    options.current[homes.findIndex((home) => home.id === currentId)]?.focus()
    const closeOnOutsidePress = (event: PointerEvent) => {
      if (!wrapper.current?.contains(event.target as Node)) setOpen(false)
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    return () => document.removeEventListener('pointerdown', closeOnOutsidePress)
  }, [open, homes, currentId])

  const closeToButton = () => {
    setOpen(false)
    button.current?.focus()
  }

  const moveFocus = (event: KeyboardEvent) => {
    const focused = options.current.findIndex((option) => option === document.activeElement)
    const last = homes.length - 1
    const target = {
      ArrowRight: focused === last ? 0 : focused + 1,
      ArrowDown: focused === last ? 0 : focused + 1,
      ArrowLeft: focused === 0 ? last : focused - 1,
      ArrowUp: focused === 0 ? last : focused - 1,
      Home: 0,
      End: last,
    }[event.key]
    if (target === undefined) return
    event.preventDefault()
    options.current[target]?.focus()
  }

  const onSheetKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'Escape' || event.key === 'Tab') {
      event.preventDefault()
      closeToButton()
      return
    }
    moveFocus(event)
  }

  return (
    <div ref={wrapper}>
      <button
        ref={button}
        type="button"
        className={styles.button}
        aria-haspopup="dialog"
        aria-expanded={open}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        <svg className={styles.glyph} viewBox="0 0 16 16" aria-hidden="true">
          <rect x="1" y="1" width="6" height="6" rx="1.5" />
          <rect x="9" y="1" width="6" height="6" rx="1.5" />
          <rect x="1" y="9" width="6" height="6" rx="1.5" />
          <rect x="9" y="9" width="6" height="6" rx="1.5" />
        </svg>
        homes
      </button>
      {open && (
        <div
          role="dialog"
          aria-label="Choose a home"
          className={styles.sheet}
          onKeyDown={onSheetKeyDown}
        >
          <p id={titleId} className={styles.title}>
            Pick a home
          </p>
          <div role="radiogroup" aria-labelledby={titleId} className={styles.options}>
            {homes.map((home, index) => (
              <button
                key={home.id}
                ref={(node) => {
                  options.current[index] = node
                }}
                type="button"
                role="radio"
                aria-checked={home.id === currentId}
                tabIndex={home.id === currentId ? 0 : -1}
                className={styles.option}
                onClick={() => {
                  onChoose(home.id)
                  closeToButton()
                }}
              >
                <span className={styles.thumbnail}>{home.thumbnail && <home.thumbnail />}</span>
                <span className={styles.name}>{home.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  )
}
