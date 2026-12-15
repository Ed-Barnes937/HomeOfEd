import { type PointerEvent, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { type Point, type Snapshot } from '../engine/index.ts'
import { openOnShelf, type SavedMap } from '../maps/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { type OnScreenRun, playOnScreen, showBuild, type Speed } from '../runner/onScreen/index.ts'
import { createStage, FIRST_OPEN_SIDES, type Ghost, type Stage, toyBox } from '../themes/index.ts'
import {
  change,
  ghostOf,
  partAt,
  type RingButton,
  ringOf,
  stamp,
  supplyOf,
} from './editor/build.ts'
import { Ring } from './editor/Ring.tsx'
import { type Refusal, Tray } from './editor/Tray.tsx'
import { useArenaPress } from './editor/useArenaPress.ts'
import styles from './GamePage.module.scss'
import { HAND_BUILT_MAP } from './handBuiltMap.ts'
import { MatchResult } from './MatchResult.tsx'
import { type Phase, RunControls } from './RunControls.tsx'
import { SeedContext } from './seed.ts'
import { browserShelf, ShelfContext } from './shelfContext.ts'
import { winnerOf } from './winnerOf.ts'

const SHAKE_MS = 400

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
  const [ringed, setRinged] = useState<number | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const refusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const ghostRef = useRef<Ghost | null>(null)
  const armedKind = armed === null ? undefined : kinds.get(armed)
  const press = useArenaPress(
    () => phase === 'build',
    (at) => {
      ghostRef.current = at && armedKind ? ghostOf(build, armedKind, at, mode) : null
    },
    liftAt,
  )
  const ringedPart = build.parts.find((part) => part.id === ringed)
  const ringedKind = ringedPart && kinds.get(ringedPart.kind)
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
      void showBuild({
        ...board,
        draw: (snapshot) => stage.draw(snapshot, ghostRef.current),
        ghost: () => ghostRef.current,
      }).then((stopShowing) => {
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
    setRinged(null)
    setArmed((was) => (was === kind ? null : kind))
  }

  function liftAt(at: Point) {
    if (phase !== 'build') return
    if (!armedKind) return setRinged(partAt(build, kinds, at)?.id ?? null)
    const next = stamp(build, armedKind, at, mode)
    if (next) changeBuild(next)
    else refuse(armedKind.name)
  }

  function onRing(button: RingButton): boolean {
    if (ringed === null || phase !== 'build') return false
    const next = change(build, kinds, { ...button, part: ringed })
    if (!next) return false
    changeBuild(next)
    if (button.type === 'bin') setRinged(null)
    return true
  }

  function closeRingOutside(event: PointerEvent) {
    const target = event.target as Node
    if (target === canvasRef.current || ringRef.current?.contains(target)) return
    setRinged(null)
  }

  function changeBuild(next: SavedMap) {
    setBuild(next)
    if (opened.id !== null) shelf.save(opened.id, next)
  }

  function refuse(kind: string) {
    clearTimeout(refusalRef.current)
    setRefusal((was) => ({ kind, count: (was?.count ?? 0) + 1 }))
    refusalRef.current = setTimeout(() => setRefusal(null), SHAKE_MS)
  }

  function onPlay() {
    setArmed(null)
    setRinged(null)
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
    <main data-testid="game-page" className={styles.page} onPointerDown={closeRingOutside}>
      <Tray
        parts={mode.parts.map((kind) => ({ kind, supply: supplyOf(build, mode, kind) }))}
        icons={icons}
        sides={FIRST_OPEN_SIDES}
        armed={armed}
        refusal={refusal}
        locked={phase !== 'build'}
        onPick={onPick}
      />
      <div className={styles.arenaBox}>
        <canvas data-testid="arena" ref={canvasRef} className={styles.arena} {...press} />
        {phase === 'build' && ringedPart && ringedKind && (
          <Ring
            ref={ringRef}
            part={ringedPart}
            kind={ringedKind}
            buttons={ringOf(ringedKind)}
            settings={{ ...ringedKind.settings, ...ringedPart.setting }}
            onPress={onRing}
          />
        )}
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
