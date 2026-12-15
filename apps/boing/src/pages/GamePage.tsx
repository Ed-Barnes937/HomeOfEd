import { useContext, useEffect, useMemo, useRef, useState } from 'react'

import { type Snapshot } from '../engine/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { type OnScreenRun, playOnScreen, showBuild, type Speed } from '../runner/onScreen/index.ts'
import { createStage, FIRST_OPEN_SIDES, type Stage, toyBox } from '../themes/index.ts'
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
      map: HAND_BUILT_MAP,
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
  }, [play])

  function backToBuild() {
    pausedRef.current = false
    setPlay(null)
    setPhase('build')
    setWinner(null)
  }

  function onPlay() {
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
      <Tray parts={mode.parts} icons={icons} />
      <div className={styles.arenaBox}>
        <canvas data-testid="arena" ref={canvasRef} className={styles.arena} />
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
