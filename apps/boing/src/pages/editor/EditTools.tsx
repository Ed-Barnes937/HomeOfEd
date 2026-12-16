import { useEffect, useRef, useState } from 'react'

import { ClearAllIcon, CrossIcon, TickIcon, UndoIcon } from '../icons.tsx'
import styles from './EditTools.module.scss'

const SHAKE_MS = 400

type Tool = 'undo' | 'clearAll'

interface EditToolsProps {
  readonly locked: boolean
  readonly asking: boolean
  readonly onUndo: () => boolean
  readonly onClearAll: () => boolean
  readonly onAnswer: (clear: boolean) => void
}

interface Refusal {
  readonly tool: Tool
  readonly count: number
}

export function EditTools({ locked, asking, onUndo, onClearAll, onAnswer }: EditToolsProps) {
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const refusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  useEffect(() => () => clearTimeout(refusalRef.current), [])

  function press(tool: Tool, act: () => boolean) {
    if (act()) return
    clearTimeout(refusalRef.current)
    setRefusal((was) => ({ tool, count: (was?.count ?? 0) + 1 }))
    refusalRef.current = setTimeout(() => setRefusal(null), SHAKE_MS)
  }

  function shakeKey(tool: Tool) {
    return refusal?.tool === tool ? refusal.count : 0
  }

  return (
    <div role="group" aria-label="Edit" className={styles.tools}>
      <button
        type="button"
        aria-label="Undo"
        disabled={locked}
        data-refused={refusal?.tool === 'undo' || undefined}
        className={styles.button}
        onClick={() => press('undo', onUndo)}
      >
        <UndoIcon key={shakeKey('undo')} className={styles.icon} />
      </button>
      {asking && !locked ? (
        <div className={styles.ask}>
          <button
            type="button"
            aria-label="Clear everything"
            className={`${styles.button} ${styles.tick}`}
            onClick={() => onAnswer(true)}
          >
            <TickIcon className={styles.icon} />
          </button>
          <button
            type="button"
            aria-label="Keep everything"
            className={`${styles.button} ${styles.cross}`}
            onClick={() => onAnswer(false)}
          >
            <CrossIcon className={styles.icon} />
          </button>
        </div>
      ) : (
        <button
          type="button"
          aria-label="Clear all"
          disabled={locked}
          data-refused={refusal?.tool === 'clearAll' || undefined}
          className={styles.button}
          onClick={() => press('clearAll', onClearAll)}
        >
          <ClearAllIcon key={shakeKey('clearAll')} className={styles.icon} />
        </button>
      )}
    </div>
  )
}
