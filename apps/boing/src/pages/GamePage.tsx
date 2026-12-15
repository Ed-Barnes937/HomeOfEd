import { type MouseEvent, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { ARENA, type BoardMap, type Snapshot } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { type OnScreenRun, playOnScreen, showBuild, type Speed } from '../runner/onScreen/index.ts'
import { createStage, FIRST_OPEN_SIDES, type Stage, toyBox } from '../themes/index.ts'
import { stamp } from './editor/build.ts'
import { Tray } from './editor/Tray.tsx'
import styles from './GamePage.module.scss'
import { HAND_BUILT_MAP } from './handBuiltMap.ts'
import { MatchResult } from './MatchResult.tsx'
import { type Phase, RunControls } from './RunControls.tsx'
import { SeedContext } from './seed.ts'
import { winnerOf } from './winnerOf.ts'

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
  const [play, setPlay] = useState<Play | null>(null)
  const [phase, setPhase] = useState<Phase>('build')
  const [winner, setWinner] = useState<number | null>(null)
  const [speed, setSpeed] = useState<Speed>(1)
  const [mode] = useState(coreDestruction)
  const [kinds] = useState(() => new Map(partKindsFor(mode).map((kind) => [kind.name, kind])))
  const [build, setBuild] = useState<BoardMap>(HAND_BUILT_MAP)
  const [armed, setArmed] = useState<string | null>(null)
  const icons = useMemo(() => toyBox.trayIcons(FIRST_OPEN_SIDES), [])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas, toyBox, FIRST_OPEN_SIDES)
    stageRef.current = stage
    return () => {
      stageRef.current = null
      stage.destroy()
    }
  }, [])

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
    setBuild((was) => stamp(was, kind, tap))
  }

  function onPlay() {
    setArmed(null)
    pausedRef.current = false
    setPhase('running')
    if (phase === 'build') setPlay({ seed: nextSeed?.() })
    else runRef.current?.resume()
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
      <Tray parts={mode.parts} icons={icons} armed={armed} onPick={onPick} />
      <div className={styles.arenaBox}>
        <canvas data-testid="arena" ref={canvasRef} className={styles.arena} onClick={onArenaTap} />
        {phase === 'over' && <MatchResult winner={winner} sides={FIRST_OPEN_SIDES} />}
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
