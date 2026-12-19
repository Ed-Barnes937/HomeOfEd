import { useEffect, useId, useRef, useState } from 'react'

import { MIN_APPS_ON } from '../../../features/homePreferences/homePreferences.ts'
import type { AppEntry } from '../../appRegistry.ts'
import styles from './AllToys.module.scss'

interface AllToysProps {
  apps: readonly AppEntry[]
  isOn: (id: string) => boolean
  onSwitch: (id: string, on: boolean) => void
}

export function AllToys({ apps, isOn, onSwitch }: AllToysProps) {
  const [open, setOpen] = useState(false)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const listRef = useRef<HTMLElement>(null)
  const listId = useId()
  const reasonId = useId()
  const onCount = apps.filter((app) => app.href !== null && isOn(app.id)).length
  const atMinimum = onCount <= MIN_APPS_ON

  useEffect(() => {
    if (!open) return
    const closeOnOutsidePress = (event: PointerEvent) => {
      const target = event.target as Node
      if (!listRef.current?.contains(target) && !buttonRef.current?.contains(target))
        setOpen(false)
    }
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') return
      setOpen(false)
      buttonRef.current?.focus()
    }
    document.addEventListener('pointerdown', closeOnOutsidePress)
    document.addEventListener('keydown', closeOnEscape)
    return () => {
      document.removeEventListener('pointerdown', closeOnOutsidePress)
      document.removeEventListener('keydown', closeOnEscape)
    }
  }, [open])

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        className={styles.button}
        aria-label={`all toys, ${onCount} on`}
        aria-expanded={open}
        aria-controls={listId}
        onClick={() => setOpen((wasOpen) => !wasOpen)}
      >
        all toys <b>{onCount}</b>
      </button>
      {open && (
        <section ref={listRef} id={listId} className={styles.list} aria-label="all toys">
          {atMinimum && (
            <p id={reasonId} className={styles.reason}>
              At least {MIN_APPS_ON} toys need to stay out.
            </p>
          )}
          <ul>
            {apps.map((app) => {
              if (!app.href)
                return (
                  <li key={app.id} className={styles.soon}>
                    <div className={styles.entry}>
                      <strong>{app.name}</strong>
                      <small>{app.blurb}</small>
                      <em>soon</em>
                    </div>
                  </li>
                )
              const on = isOn(app.id)
              const refused = on && atMinimum
              return (
                <li key={app.id} className={on ? undefined : styles.off}>
                  <a className={styles.entry} href={app.href}>
                    <strong>{app.name}</strong>
                    <small>{app.blurb}</small>
                    <em>play &rarr;</em>
                  </a>
                  <button
                    type="button"
                    role="switch"
                    className={styles.switch}
                    aria-checked={on}
                    aria-label={`${app.name} in the sandbox`}
                    aria-disabled={refused || undefined}
                    aria-describedby={refused ? reasonId : undefined}
                    onClick={() => {
                      if (!refused) onSwitch(app.id, !on)
                    }}
                  >
                    <span className={styles.knob} aria-hidden="true" />
                  </button>
                </li>
              )
            })}
          </ul>
        </section>
      )}
    </>
  )
}
