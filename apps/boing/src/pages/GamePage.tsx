import { type MouseEvent, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { ARENA, type Snapshot } from '../engine/index.ts'
import { openOnShelf, type SavedMap } from '../maps/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { type OnScreenRun, playOnScreen, showBuild, type Speed } from '../runner/onScreen/index.ts'
import {
  canTake,
  choiceOf,
  type ColourName,
  createStage,
  sidesOf,
  type Stage,
  type Theme,
  type ThemeChoice,
} from '../themes/index.ts'
import { stamp, supplyOf } from './editor/build.ts'
import { Tray, TrayTool } from './editor/Tray.tsx'
import styles from './GamePage.module.scss'
import { HAND_BUILT_MAP } from './handBuiltMap.ts'
import { PaintbrushIcon } from './icons.tsx'
import { MatchResult } from './MatchResult.tsx'
import { PaintPanel } from './PaintPanel.tsx'
import { type Phase, RunControls } from './RunControls.tsx'
import { SeedContext } from './seed.ts'
import { browserShelf, ShelfContext } from './shelfContext.ts'
import { winnerOf } from './winnerOf.ts'

const SHAKE_MS = 400
const PAINT_PANEL_ID = 'paint-panel'

interface Play {
  readonly seed: number | undefined
}

export function GamePage() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef<Stage | null>(null)
  const runRef = useRef<OnScreenRun | null>(null)
  const speedRef = useRef<Speed>(1)
  const pausedRef = useRef(false)
  const nextSeed = useContext(SeedContext)
  const injectedShelf = useContext(ShelfContext)
  const [shelf] = useState(() => injectedShelf ?? browserShelf())
  const [opened] = useState(() => openOnShelf(shelf, HAND_BUILT_MAP))
  const [play, setPlay] = useState<Play | null>(null)
  const [phase, setPhase] = useState<Phase>('build')
  const [winner, setWinner] = useState<number | null>(null)
  const [speed, setSpeed] = useState<Speed>(1)
  const [mode] = useState(coreDestruction)
  const [kinds] = useState(() => new Map(partKindsFor(mode).map((kind) => [kind.name, kind])))
  const [build, setBuild] = useState<SavedMap>(opened.map)
  const [armed, setArmed] = useState<string | null>(null)
  const [refused, setRefused] = useState<string | null>(null)
  const refusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [choice, setChoice] = useState<ThemeChoice>(() => choiceOf(shelf.device()))
  const [painting, setPainting] = useState(false)
  const sides = useMemo(() => sidesOf(choice), [choice])
  const firstBake = useRef({ theme: choice.theme, sides })
  const icons = useMemo(() => choice.theme.trayIcons(sides), [choice.theme, sides])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas, firstBake.current.theme, firstBake.current.sides)
    stageRef.current = stage
    return () => {
      stageRef.current = null
      stage.destroy()
    }
  }, [])

  useEffect(() => {
    stageRef.current?.rebake(choice.theme, sides)
  }, [choice.theme, sides])

  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    const board = {
      canvas,
      map: build,
      draw: (snapshot: Snapshot) => stage.draw(snapshot),
    }
    let left = false
    let stop: (() => void) | null = null

    if (play === null) {
      void showBuild(board).then((stopShowing) => {
        if (left) stopShowing()
        else stop = stopShowing
      })
    } else {
      void playOnScreen({
        ...board,
        seed: play.seed,
        onOver: (ranking) => {
          setWinner(winnerOf(ranking))
          setPhase('over')
        },
        onDone: backToBuild,
      }).then((run) => {
        if (left) return run.stop()
        run.setSpeed(speedRef.current)
        if (pausedRef.current) run.pause()
        runRef.current = run
        stop = () => {
          runRef.current = null
          run.stop()
        }
      })
    }

    return () => {
      left = true
      stop?.()
    }
  }, [play, build])

  useEffect(() => () => clearTimeout(refusalRef.current), [])

  function backToBuild() {
    pausedRef.current = false
    setPlay(null)
    setPhase('build')
    setWinner(null)
  }

  function onPick(kind: string) {
    setArmed((was) => (was === kind ? null : kind))
  }

  function onArenaTap(event: MouseEvent<HTMLCanvasElement>) {
    const kind = armed === null ? undefined : kinds.get(armed)
    if (phase !== 'build' || !kind) return
    const box = event.currentTarget.getBoundingClientRect()
    const tap = {
      x: ((event.clientX - box.left) / box.width) * ARENA.width,
      y: ((event.clientY - box.top) / box.height) * ARENA.height,
    }
    const next = stamp(build, kind, tap, mode)
    if (next) changeBuild(next)
    else refuse(kind.name)
  }

  function changeBuild(next: SavedMap) {
    setBuild(next)
    if (opened.id !== null) shelf.save(opened.id, next)
  }

  function refuse(kind: string) {
    clearTimeout(refusalRef.current)
    setRefused(kind)
    refusalRef.current = setTimeout(() => setRefused(null), SHAKE_MS)
  }

  function onTheme(theme: Theme) {
    setChoice({ ...choice, theme })
    shelf.saveDevice({ theme: theme.name })
  }

  function onColour(side: number, colour: ColourName) {
    const [left, right] = choice.pair
    if (!canTake(colour, side === 0 ? right : left)) return
    const pair = side === 0 ? ([colour, right] as const) : ([left, colour] as const)
    setChoice({ ...choice, pair })
    shelf.saveDevice({ sideColours: pair })
  }

  function onPlay() {
    setArmed(null)
    setPainting(false)
    pausedRef.current = false
    setPhase('running')
    if (phase === 'build') {
      shelf.saveDevice({ ...shelf.device(), playedAMatch: true })
      setPlay({ seed: nextSeed?.() })
    } else runRef.current?.resume()
  }

  function onPause() {
    pausedRef.current = true
    setPhase('paused')
    runRef.current?.pause()
  }

  function onSpeed(next: Speed) {
    speedRef.current = next
    setSpeed(next)
    runRef.current?.setSpeed(next)
  }

  return (
    <main data-testid="game-page" className={styles.page}>
      <Tray
        parts={mode.parts.map((kind) => ({ kind, supply: supplyOf(build, mode, kind) }))}
        icons={icons}
        sides={sides}
        armed={armed}
        refused={refused}
        locked={phase !== 'build'}
        onPick={onPick}
        tools={
          <TrayTool
            label="Themes and colours"
            expanded={painting}
            controls={PAINT_PANEL_ID}
            disabled={phase !== 'build'}
            onPress={() => setPainting((was) => !was)}
          >
            <PaintbrushIcon />
          </TrayTool>
        }
      />
      <div className={styles.arenaBox}>
        <canvas data-testid="arena" ref={canvasRef} className={styles.arena} onClick={onArenaTap} />
        {painting && phase === 'build' && (
          <PaintPanel id={PAINT_PANEL_ID} choice={choice} onTheme={onTheme} onColour={onColour} />
        )}
        {phase === 'over' && <MatchResult winner={winner} sides={sides} />}
      </div>
      <div className={styles.controls}>
        <RunControls
          phase={phase}
          speed={speed}
          onPlay={onPlay}
          onPause={onPause}
          onReset={backToBuild}
          onSpeed={onSpeed}
        />
      </div>
    </main>
  )
}
