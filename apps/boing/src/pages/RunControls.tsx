import { useLayoutEffect, useRef } from 'react'

import { type Speed, SPEEDS } from '../runner/onScreen/index.ts'
import { PauseIcon, PlayIcon, ResetIcon, SpeedIcon } from './icons.tsx'
import styles from './RunControls.module.scss'

export type Phase = 'build' | 'running' | 'paused' | 'over'

interface RunControlsProps {
  readonly phase: Phase
  readonly speed: Speed
  readonly blocked: boolean
  readonly refusal: number | null
  readonly onPlay: () => void
  readonly onPause: () => void
  readonly onReset: () => void
  readonly onSpeed: (speed: Speed) => void
}

export function RunControls({
  phase,
  speed,
  blocked,
  refusal,
  onPlay,
  onPause,
  onReset,
  onSpeed,
}: RunControlsProps) {
  const inRun = phase !== 'build'
  const over = phase === 'over'
  const mainRef = useRef<HTMLButtonElement>(null)
  const lastFocused = useRef<Element | null>(null)

  useLayoutEffect(() => {
    const last = lastFocused.current
    if (last && !last.isConnected && document.activeElement === document.body) {
      mainRef.current?.focus()
    }
  }, [inRun])

  return (
    <div
      role="group"
      aria-label="Run controls"
      className={styles.controls}
      onFocus={(event) => (lastFocused.current = event.target)}
    >
      {phase === 'running' || over ? (
        <button
          ref={mainRef}
          type="button"
          aria-label="Pause"
          className={styles.button}
          disabled={over}
          onClick={onPause}
        >
          <PauseIcon className={styles.icon} />
        </button>
      ) : (
        <button
          ref={mainRef}
          type="button"
          aria-label="Play"
          aria-disabled={blocked || undefined}
          data-refused={refusal !== null || undefined}
          className={styles.button}
          onClick={onPlay}
        >
          <PlayIcon key={refusal ?? 0} className={styles.icon} />
        </button>
      )}
      {inRun && (
        <>
          <button type="button" aria-label="Reset" className={styles.button} onClick={onReset}>
            <ResetIcon className={styles.icon} />
          </button>
          <div className={styles.speeds}>
            {SPEEDS.map((choice) => (
              <button
                key={choice}
                type="button"
                aria-label={`${choice}x speed`}
                aria-pressed={choice === speed}
                className={styles.button}
                disabled={over}
                onClick={() => onSpeed(choice)}
              >
                <SpeedIcon speed={choice} className={styles.icon} />
              </button>
            ))}
          </div>
        </>
      )}
    </div>
  )
}
