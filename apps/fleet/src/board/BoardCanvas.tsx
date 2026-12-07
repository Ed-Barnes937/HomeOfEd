import { useContext, useEffect, useRef, useState } from 'react'

import { createGame, type Outcome } from '../game/game.ts'
import { refusalProgress } from '../game/readout.ts'
import { hitTest } from '../game/hitTest.ts'
import { pickModeFor } from '../game/pickMode.ts'
import { PickController } from '../game/pickController.ts'
import { deepSpace } from '../themes/deepSpace.ts'
import styles from './BoardCanvas.module.scss'
import { drawBoard, drawnPlanets, readoutOf } from './drawBoard.ts'
import { fitBoard, screenDiscs } from './layout.ts'
import { useLevel } from './level.ts'
import { SeedContext } from './seed.ts'
import { TEST_HOOK_KEY, type FleetTestHook } from './testHook.ts'

const LONGEST_FRAME_SECONDS = 0.1
const theme = deepSpace

export function BoardCanvas() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const newSeed = useContext(SeedContext)
  const level = useLevel()
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<Outcome>('playing')
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  const setPause = (on: boolean) => {
    pausedRef.current = on
    setPaused(on)
  }

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas?.getContext('2d')
    if (!canvas || !ctx) return
    const game = createGame(level, newSeed())
    const picker = new PickController(game, pickModeFor(canvas.clientWidth, canvas.clientHeight))
    let refusedAt: number | null = null
    let refusedReduced = false
    const refusal = (now: number) => {
      const progress = refusalProgress(refusedAt, now)
      return progress === null ? null : { progress, reducedMotion: refusedReduced }
    }
    const size = () => ({ width: canvas.clientWidth, height: canvas.clientHeight })
    const view = () => fitBoard(canvas.clientWidth, canvas.clientHeight)

    const fitToWindow = () => {
      canvas.width = Math.round(canvas.clientWidth * window.devicePixelRatio)
      canvas.height = Math.round(canvas.clientHeight * window.devicePixelRatio)
      picker.setMode(pickModeFor(canvas.clientWidth, canvas.clientHeight))
    }
    fitToWindow()
    window.addEventListener('resize', fitToWindow)

    const onPointerDown = (event: PointerEvent) => {
      if (game.outcome !== 'playing') return
      const rect = canvas.getBoundingClientRect()
      const point = { x: event.clientX - rect.left, y: event.clientY - rect.top }
      const result = picker.tap(
        hitTest(screenDiscs(view(), game.planets), point, picker.selected, game.cut),
      )
      if (result === 'refused') {
        refusedAt = performance.now()
        refusedReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches
      }
    }
    canvas.addEventListener('pointerdown', onPointerDown)

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden') {
        pausedRef.current = true
        setPaused(true)
      }
    }
    document.addEventListener('visibilitychange', onVisibilityChange)

    const hook: FleetTestHook = {
      planets: () => drawnPlanets(view(), game, picker.selected),
      fleets: () => game.fleets.map(({ from, to, owner, ships }) => ({ from, to, owner, ships })),
      cut: () => game.cut,
      selected: () => picker.selected,
      pick: () => picker.pick,
      readout: () => {
        const readout = readoutOf(game, picker)
        const active = refusal(performance.now())
        if (!readout) return null
        const sign = active ? (active.reducedMotion ? 'flash' : 'shake') : null
        return { ...readout, refusal: sign }
      },
      outcome: () => game.outcome,
      mode: () => picker.mode,
      turned: () => view().turned,
    }
    ;(canvas as unknown as Record<string, FleetTestHook>)[TEST_HOOK_KEY] = hook

    let last: number | null = null
    let frameId = requestAnimationFrame(function frame(now) {
      if (last !== null && !pausedRef.current)
        game.step(Math.min(LONGEST_FRAME_SECONDS, (now - last) / 1000))
      last = now
      const ratio = canvas.width / Math.max(1, canvas.clientWidth)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      drawBoard(ctx, theme, view(), size(), game, picker, refusal(now))
      setOutcome(game.outcome)
      frameId = requestAnimationFrame(frame)
    })

    return () => {
      cancelAnimationFrame(frameId)
      window.removeEventListener('resize', fitToWindow)
      canvas.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [newSeed, level, attempt])

  return (
    <div className={styles.stage} style={theme.tokens}>
      <canvas ref={canvasRef} className={styles.board} data-testid="board-canvas" />
      {outcome === 'playing' && !paused && (
        <button
          type="button"
          className={styles.pauseButton}
          aria-label="pause"
          onClick={() => setPause(true)}
        >
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <rect x="6" y="5" width="4" height="14" rx="1" />
            <rect x="14" y="5" width="4" height="14" rx="1" />
          </svg>
        </button>
      )}
      {paused && (
        <div className={styles.pauseScreen} data-testid="pause-screen">
          <button
            type="button"
            className={styles.resumeButton}
            aria-label="resume"
            onClick={() => setPause(false)}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M8 5 L19 12 L8 19 Z" />
            </svg>
          </button>
        </div>
      )}
      {outcome === 'won' && (
        <div className={styles.won} role="img" aria-label="won">
          <svg viewBox="0 0 100 100" aria-hidden="true">
            <circle cx="50" cy="50" r="44" />
            <path d="M28 52 L44 67 L73 35" />
          </svg>
        </div>
      )}
      {outcome === 'lost' && (
        <div className={styles.lost}>
          <button
            type="button"
            aria-label="retry"
            onClick={() => {
              setOutcome('playing')
              setAttempt((n) => n + 1)
            }}
          >
            <svg viewBox="0 0 100 100" aria-hidden="true">
              <circle cx="50" cy="50" r="44" />
              <path d="M72 38 A26 26 0 1 0 76 56" />
              <path d="M74 20 L74 40 L54 40" />
            </svg>
          </button>
        </div>
      )}
    </div>
  )
}
