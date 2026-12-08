import { useEffect, useState } from 'react'

import type { ThemeChoice } from './choice.ts'
import type { BuiltTheme, ThemeId } from './registry.ts'
import styles from './ThemePicker.module.scss'
import type { UnlockRule } from './unlock.ts'

interface ThemePickerProps {
  entries: readonly BuiltTheme[]
  choices: readonly ThemeChoice[]
  activeId: ThemeId
  onChoose: (id: ThemeId) => void
}

export function ThemePicker({ entries, choices, activeId, onChoose }: ThemePickerProps) {
  const [open, setOpen] = useState(false)
  useEffect(() => {
    if (!open) return
    const closeOnEscape = (event: KeyboardEvent) => {
      if (event.key === 'Escape') setOpen(false)
    }
    window.addEventListener('keydown', closeOnEscape)
    return () => window.removeEventListener('keydown', closeOnEscape)
  }, [open])
  return (
    <>
      <button
        type="button"
        className={styles.toggle}
        aria-label="themes"
        aria-expanded={open}
        onClick={() => setOpen(!open)}
      >
        <svg viewBox="0 0 24 24" aria-hidden="true">
          <path
            className={styles.palette}
            d="M12 3 C6.5 3 3 7 3 11.5 C3 16 6.5 19 10 19 C12 19 12.5 17.5 11.5 16.3 C10.5 15 11.3 13.5 13 13.5 H16 C18.8 13.5 21 11.5 21 9.5 C21 5.5 17 3 12 3 Z"
          />
          <circle className={styles.dab} cx="8" cy="9" r="1.5" />
          <circle className={styles.dab} cx="12.5" cy="7" r="1.5" />
          <circle className={styles.dab} cx="16.5" cy="9" r="1.5" />
        </svg>
      </button>
      {open && <div className={styles.backdrop} onClick={() => setOpen(false)} />}
      {open && (
        <div className={styles.picker} data-testid="theme-picker">
          {choices.map((choice) => {
            const { theme } = entries.find((entry) => entry.id === choice.id)!
            const { colours, planetColours } = theme
            return (
              <button
                key={choice.id}
                type="button"
                className={styles.option}
                aria-label={choice.unlocked ? theme.name : `${theme.name} locked`}
                aria-pressed={choice.id === activeId}
                disabled={!choice.unlocked}
                data-theme-name={theme.name}
                data-locked={choice.unlocked ? undefined : unlockLabel(choice.unlock)}
                onClick={() => onChoose(choice.id)}
              >
                <svg className={styles.preview} viewBox="0 0 48 48" aria-hidden="true">
                  <rect width="48" height="48" rx="10" fill={planetColours.background} />
                  <circle
                    cx="16"
                    cy="26"
                    r="9"
                    fill={planetColours.fill.you}
                    stroke={colours.you}
                    strokeWidth="2"
                  />
                  <circle
                    cx="33"
                    cy="18"
                    r="6"
                    fill={planetColours.fill.foe}
                    stroke={colours.foe}
                    strokeWidth="2"
                  />
                </svg>
                {!choice.unlocked && <UnlockMark rule={choice.unlock} />}
              </button>
            )
          })}
        </div>
      )}
    </>
  )
}

function unlockLabel(rule: UnlockRule): string | undefined {
  if (rule.kind === 'level') return String(rule.level)
  return rule.kind === 'challenge' ? 'challenge' : undefined
}

function UnlockMark({ rule }: { rule: UnlockRule }) {
  return (
    <span className={styles.lock} aria-hidden="true">
      {rule.kind === 'level' ? (
        rule.level
      ) : (
        <svg viewBox="0 0 100 100">
          <path d="M18 74 L12 30 L34 50 L50 22 L66 50 L88 30 L82 74 Z" />
        </svg>
      )}
    </span>
  )
}
