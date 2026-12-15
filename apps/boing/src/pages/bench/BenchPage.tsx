import { useRef, useState } from 'react'

import { type Speed } from '../../runner/onScreen/index.ts'
import styles from './BenchPage.module.scss'
import { BENCH_COMMIT } from './commit.ts'
import { copyResults } from './copyResults.ts'
import { type CompletedRun, formatResultsBlock, type Power } from './resultsBlock.ts'
import { runBench } from './runBench.ts'

interface RunChoice {
  readonly label: string
  readonly power: Power
  readonly speed: Speed
  readonly seconds: number
}

const RUN_CHOICES: readonly RunChoice[] = [
  { label: 'Low Power 1x, 60 s', power: 'Low Power', speed: 1, seconds: 60 },
  { label: 'Low Power 2x, 60 s', power: 'Low Power', speed: 2, seconds: 60 },
  { label: 'Low Power 4x, 60 s', power: 'Low Power', speed: 4, seconds: 60 },
  { label: 'Low Power soak 1x, 5 min', power: 'Low Power', speed: 1, seconds: 300 },
  { label: 'Plugged in 1x, 60 s', power: 'plugged in', speed: 1, seconds: 60 },
]

const COPY_LABELS = {
  idle: 'Copy all runs',
  copied: 'Copied',
  failed: 'Not copied - text selected',
} as const

function secondsOverride(): number | null {
  const asked = Number(new URLSearchParams(window.location.search).get('seconds'))
  return asked > 0 ? asked : null
}

function selectAll(field: HTMLTextAreaElement | null): boolean {
  if (!field) return false
  field.focus()
  field.select()
  field.setSelectionRange(0, field.value.length)
  return true
}

function copyBySelection(field: HTMLTextAreaElement | null): boolean {
  return selectAll(field) && document.execCommand('copy')
}

export function BenchPage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const blockRef = useRef<HTMLTextAreaElement | null>(null)
  const [running, setRunning] = useState<RunChoice | null>(null)
  const [completed, setCompleted] = useState<readonly CompletedRun[]>([])
  const [copy, setCopy] = useState<'idle' | 'copied' | 'failed'>('idle')

  const block = formatResultsBlock(
    { commit: BENCH_COMMIT, userAgent: navigator.userAgent },
    completed,
  )

  async function onRun(choice: RunChoice) {
    const canvas = canvasRef.current
    if (!canvas) return
    const seconds = secondsOverride() ?? choice.seconds
    setRunning(choice)
    setCopy('idle')
    const { stats, visibleThroughout } = await runBench({
      canvas,
      speed: choice.speed,
      seconds,
      readClock: () => performance.now(),
    })
    setCompleted((before) => [
      ...before,
      { power: choice.power, speed: choice.speed, seconds, visibleThroughout, stats },
    ])
    setRunning(null)
  }

  async function onCopy() {
    const copied = await copyResults(block, {
      clipboard: navigator.clipboard,
      fallback: () => copyBySelection(blockRef.current),
    })
    if (!copied) selectAll(blockRef.current)
    setCopy(copied ? 'copied' : 'failed')
  }

  return (
    <main data-testid="bench-page" className={styles.page}>
      <canvas ref={canvasRef} className={styles.arena} />
      <p className={styles.status} role="status">
        {running ? `Running: ${running.label}` : 'Pick a run'}
      </p>
      <div className={styles.runs}>
        {RUN_CHOICES.map((choice) => (
          <button
            key={choice.label}
            type="button"
            className={styles.button}
            disabled={running !== null}
            onClick={() => void onRun(choice)}
          >
            {choice.label}
          </button>
        ))}
      </div>
      {completed.length > 0 && (
        <>
          <textarea
            ref={blockRef}
            className={styles.block}
            aria-label="Results block"
            readOnly
            value={block}
            rows={20}
          />
          <div className={styles.runs}>
            <button type="button" className={styles.button} onClick={() => void onCopy()}>
              {COPY_LABELS[copy]}
            </button>
            <button
              type="button"
              className={styles.button}
              onClick={() => {
                setCompleted([])
                setCopy('idle')
              }}
            >
              Clear
            </button>
          </div>
        </>
      )}
    </main>
  )
}
