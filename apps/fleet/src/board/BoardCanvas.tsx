import { useCallback, useContext, useEffect, useRef, useState } from 'react'

import { createGame, type Level, type Outcome } from '../game/game.ts'
import { refusalProgress } from '../game/readout.ts'
import { hitTest } from '../game/hitTest.ts'
import { pickModeFor, type PickMode } from '../game/pickMode.ts'
import { PickController, type PickShortcut } from '../game/pickController.ts'
import { HintGuide } from '../hints/hintGuide.ts'
import { handPath, handPose } from '../hints/handPath.ts'
import type { HintsSave } from '../hints/hintsSave.ts'
import { soundFor, type Sound } from '../sound/sound.ts'
import type { Theme } from '../themes/theme.ts'
import styles from './BoardCanvas.module.scss'
import { drawBoard, drawnPlanets, readoutOf } from './drawBoard.ts'
import { fitBoard, screenDiscs } from './layout.ts'
import { JourneyIcon } from './JourneyIcon.tsx'
import { ResultScreen } from './ResultScreen.tsx'
import { SeedContext } from './seed.ts'
import { TEST_HOOK_KEY, type FleetTestHook, type HookHint } from './testHook.ts'

const LONGEST_FRAME_SECONDS = 0.1
const LONGEST_READY_WAIT_MS = 3000
const REDUCED_MOTION = '(prefers-reduced-motion: reduce)'

function pickShortcutFor(event: PointerEvent): PickShortcut | undefined {
  if (event.shiftKey) return 'all'
  return event.ctrlKey || event.metaKey ? 'half' : undefined
}

export interface BoardHints {
  save: HintsSave
  modes: readonly PickMode[]
}

interface BoardCanvasProps {
  theme: Theme
  level: Level
  sound: Sound
  hasNext: boolean
  hints?: BoardHints
  onWon: () => void
  onLost: () => void
  onNext: () => void
  onRetry?: () => void
  onRestart?: () => void
  onJourney: () => void
  onQuit: () => void
}

export function BoardCanvas({
  theme,
  level,
  sound,
  hasNext,
  hints,
  onWon,
  onLost,
  onNext,
  onRetry,
  onRestart,
  onJourney,
  onQuit,
}: BoardCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  const newSeed = useContext(SeedContext)
  const [attempt, setAttempt] = useState(0)
  const [outcome, setOutcome] = useState<Outcome>('playing')
  const [paused, setPaused] = useState(false)
  const pausedRef = useRef(false)

  const setPause = useCallback((on: boolean) => {
    pausedRef.current = on
    setPaused(on)
  }, [])

  const playAgain = useCallback(() => {
    setPause(false)
    setOutcome('playing')
    setAttempt((n) => n + 1)
  }, [setPause])

  useEffect(() => {
    if (outcome === 'won') onWon()
    if (outcome === 'lost') onLost()
  }, [outcome, onWon, onLost])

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
    const playEvents = () => {
      for (const event of game.takeEvents()) {
        const name = soundFor(event)
        if (name) sound.play(name)
      }
    }
    const size = () => ({ width: canvas.clientWidth, height: canvas.clientHeight })
    const view = () => fitBoard(canvas.clientWidth, canvas.clientHeight)
    const guide = hints ? new HintGuide(hints.save, hints.modes) : null
    const hintAt = (seconds: number): HookHint | null => {
      if (!guide || game.outcome !== 'playing' || pausedRef.current) return null
      const step = guide.observe(picker.mode, picker.selected, picker.pick.length)
      if (step === null) return null
      const path = handPath(step, picker.mode, game, picker.selected, view())
      const still = window.matchMedia(REDUCED_MOTION).matches
      return { step, target: path.to, hand: handPose(path, seconds, still), still }
    }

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
        pickShortcutFor(event),
      )
      playEvents()
      if (result === 'sent') guide?.sent(picker.mode)
      if (result === 'refused') {
        refusedAt = performance.now()
        refusedReduced = window.matchMedia(REDUCED_MOTION).matches
      }
    }
    canvas.addEventListener('pointerdown', onPointerDown)

    // macOS turns ctrl+click into a right click.
    const onContextMenu = (event: MouseEvent) => {
      if (event.ctrlKey) event.preventDefault()
    }
    canvas.addEventListener('contextmenu', onContextMenu)

    const onVisibilityChange = () => {
      if (document.visibilityState === 'hidden' && game.outcome === 'playing') setPause(true)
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
      hint: () => hintAt(performance.now() / 1000),
    }
    ;(canvas as unknown as Record<string, FleetTestHook>)[TEST_HOOK_KEY] = hook

    let last: number | null = null
    let shown = true
    let frameId: number | null = null
    const frame = (now: number) => {
      if (last !== null && !pausedRef.current)
        game.step(Math.min(LONGEST_FRAME_SECONDS, (now - last) / 1000))
      playEvents()
      last = now
      const ratio = canvas.width / Math.max(1, canvas.clientWidth)
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0)
      drawBoard(ctx, theme, view(), size(), game, picker, refusal(now), {
        seconds: now / 1000,
        reducedMotion: window.matchMedia(REDUCED_MOTION).matches,
      })
      const hint = hintAt(now / 1000)
      if (hint) theme.drawHint(ctx, hint.hand)
      setOutcome(game.outcome)
      frameId = requestAnimationFrame(frame)
    }
    const start = () => {
      if (shown) frameId = requestAnimationFrame(frame)
    }
    if (theme.ready)
      void Promise.race([
        theme.ready,
        new Promise((resolve) => setTimeout(resolve, LONGEST_READY_WAIT_MS)),
      ]).then(start)
    else start()

    return () => {
      shown = false
      if (frameId !== null) cancelAnimationFrame(frameId)
      window.removeEventListener('resize', fitToWindow)
      canvas.removeEventListener('pointerdown', onPointerDown)
      canvas.removeEventListener('contextmenu', onContextMenu)
      document.removeEventListener('visibilitychange', onVisibilityChange)
    }
  }, [theme, newSeed, level, sound, attempt, setPause, hints])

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
          <button
            type="button"
            className={styles.journeyButton}
            aria-label="journey"
            onClick={onQuit}
          >
            <JourneyIcon />
          </button>
          <button
            type="button"
            className={styles.restartButton}
            aria-label="restart"
            onClick={onRestart ?? playAgain}
          >
            <svg viewBox="0 0 24 24" aria-hidden="true">
              <path d="M17.3 8.5 A6.5 6.5 0 1 0 18.4 13.6" />
              <path d="M18 4.5 L18 9 L13.5 9" />
            </svg>
          </button>
        </div>
      )}
      {outcome !== 'playing' && (
        <ResultScreen
          outcome={outcome}
          hasNext={hasNext}
          onNext={onNext}
          onRetry={onRetry ?? playAgain}
          onJourney={onJourney}
        />
      )}
    </div>
  )
}
