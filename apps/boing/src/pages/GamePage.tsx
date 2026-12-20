import { readFamilySession, reloadOnPlayerChange } from '@hoe/accounts'
import { type PointerEvent, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { type MapPart, type Point, type Snapshot } from '../engine/index.ts'
import {
  coreDestructionMapContext,
  DOUBLER_LOOP_STARTER,
  EMPTY_ARENA,
  FORTRESS_STARTER,
  mapFileName,
  mapFileText,
  named,
  openOnShelf,
  PLAIN_STARTER,
  readMapFileText,
  type SavedMap,
  type Slot,
  takeMapFiles,
} from '../maps/index.ts'
import { coreDestruction } from '../modes/index.ts'
import { partKindsFor } from '../parts/index.ts'
import { type OnScreenRun, playOnScreen, showBuild, type Speed } from '../runner/onScreen/index.ts'
import {
  canTake,
  choiceOf,
  type ColourName,
  createStage,
  type Ghost,
  sidesOf,
  type Stage,
  type Theme,
  type ThemeChoice,
} from '../themes/index.ts'
import {
  change,
  ghostOf,
  move,
  movedGhostOf,
  partAt,
  type RingButton,
  ringOf,
  stamp,
  canStampAnywhere,
  supplyOf,
} from './editor/build.ts'
import { ChainButton } from './editor/ChainButton.tsx'
import { EditTools } from './editor/EditTools.tsx'
import { Ring } from './editor/Ring.tsx'
import { coreless, hintedKinds } from './editor/signals.ts'
import { type Refusal, Tray, TrayTool } from './editor/Tray.tsx'
import { useArenaPress } from './editor/useArenaPress.ts'
import { furnitureStyle } from './furniture.ts'
import styles from './GamePage.module.scss'
import { PaintbrushIcon, ShelfIcon } from './icons.tsx'
import { MatchResult } from './MatchResult.tsx'
import { PaintPanel } from './PaintPanel.tsx'
import { PlayerBar } from './PlayerBar.tsx'
import { type Phase, RunControls } from './RunControls.tsx'
import { SeedContext } from './seed.ts'
import { type OwnMap, Shelf, SHELF_ID, type ShelfStarter } from './shelf/Shelf.tsx'
import { browserShelf, ShelfContext } from './shelfContext.ts'
import { browserSound, SoundContext } from './soundContext.ts'
import { SpeakerButton } from './SpeakerButton.tsx'
import { ThemesContext } from './themesContext.ts'
import { winnerOf } from './winnerOf.ts'

const SHAKE_MS = 400
const SHELF_REFUSAL_MS = 1500
const BLOCKED_PLAY_MS = 1500
const STARTERS: readonly ShelfStarter[] = [
  { name: 'Plain starter', map: PLAIN_STARTER },
  { name: 'Doubler loop starter', map: DOUBLER_LOOP_STARTER },
  { name: 'Fortress starter', map: FORTRESS_STARTER },
  { name: 'Empty arena', map: EMPTY_ARENA },
]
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
  const [session] = useState(readFamilySession)
  const player = session?.sub ?? null
  const injectedShelf = useContext(ShelfContext)
  const [shelf] = useState(() => injectedShelf ?? browserShelf(player))
  const injectedSound = useContext(SoundContext)
  const [sound] = useState(() => injectedSound ?? browserSound())
  const [muted, setMuted] = useState(() => shelf.device().muted)
  const [opened] = useState(() => openOnShelf(shelf, PLAIN_STARTER))
  const [openId, setOpenId] = useState(opened.id)
  const [shelfOpen, setShelfOpen] = useState(false)
  const [ownMaps, setOwnMaps] = useState<OwnMap[]>([])
  const [shelfRefused, setShelfRefused] = useState(false)
  const shelfRefusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [playedAMatch, setPlayedAMatch] = useState(() => shelf.device().playedAMatch)
  const [blockedPlay, setBlockedPlay] = useState<number | null>(null)
  const blockedPlayRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const [play, setPlay] = useState<Play | null>(null)
  const [phase, setPhase] = useState<Phase>('build')
  const [winner, setWinner] = useState<number | null>(null)
  const [speed, setSpeed] = useState<Speed>(1)
  const [mode] = useState(coreDestruction)
  const [kinds] = useState(() => new Map(partKindsFor(mode).map((kind) => [kind.name, kind])))
  const [build, setBuild] = useState<SavedMap>(opened.map)
  const [history, setHistory] = useState<readonly SavedMap[]>([])
  const [askingClear, setAskingClear] = useState(false)
  const [armed, setArmed] = useState<string | null>(null)
  const [ringed, setRinged] = useState<MapPart | null>(null)
  const ringRef = useRef<HTMLDivElement | null>(null)
  const [refusal, setRefusal] = useState<Refusal | null>(null)
  const refusalRef = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const ghostRef = useRef<Ghost | null>(null)
  const liftedRef = useRef<number | null>(null)
  const armedKind = armed === null ? undefined : kinds.get(armed)
  const press = useArenaPress(() => phase === 'build', slideTo, liftAt)
  const themes = useContext(ThemesContext)
  const [choice, setChoice] = useState<ThemeChoice>(() => choiceOf(shelf.device(), themes))
  const [painting, setPainting] = useState(false)
  const sides = useMemo(() => sidesOf(choice), [choice])
  const firstBake = useRef({ theme: choice.theme, sides })
  const bakedRef = useRef(firstBake.current)
  const icons = useMemo(() => choice.theme.trayIcons(sides), [choice.theme, sides])
  const pictures = useMemo(() => choice.theme.pictures(sides), [choice.theme, sides])
  const barehalves = coreless(build, mode)
  const hinted = useMemo(() => {
    const kinds = hintedKinds(build, mode, playedAMatch)
    return blockedPlay === null ? kinds : new Set([...kinds, 'core'])
  }, [build, mode, playedAMatch, blockedPlay])
  const ringedPart = ringed && build.parts.find((part) => part.id === ringed.id)
  const ringedKind = ringedPart && kinds.get(ringedPart.kind)
  const parts = build.parts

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
    bakedRef.current = { theme: choice.theme, sides }
  }, [choice.theme, sides])

  useEffect(() => {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    const board = {
      canvas,
      map: { parts },
      draw: (snapshot: Snapshot) => stage.draw(snapshot),
    }
    let left = false
    let stop: (() => void) | null = null

    if (play === null) {
      void showBuild({
        ...board,
        draw: (snapshot) => stage.draw(lifted(snapshot, liftedRef.current), ghostRef.current),
        ghost: () => ghostRef.current,
        drawInputs: () => [liftedRef.current, bakedRef.current.theme, bakedRef.current.sides],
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
        onMoments: (moments) => sound.hear(moments),
        onStrain: () => sound.strain(),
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
  }, [play, parts, sound])

  useEffect(
    () => () => {
      clearTimeout(refusalRef.current)
      clearTimeout(shelfRefusalRef.current)
      clearTimeout(blockedPlayRef.current)
    },
    [],
  )

  useEffect(() => reloadOnPlayerChange(player), [player])

  useEffect(() => sound.setMuted(muted), [sound, muted])

  useEffect(() => sound.setSounds(choice.theme.sounds), [sound, choice.theme])

  useEffect(() => {
    const follow = () => sound.setHidden(document.hidden)
    follow()
    document.addEventListener('visibilitychange', follow)
    return () => document.removeEventListener('visibilitychange', follow)
  }, [sound])

  function backToBuild() {
    sound.endMatch()
    pausedRef.current = false
    setPlay(null)
    setPhase('build')
    setWinner(null)
  }

  function onPick(kind: string) {
    sound.press('click')
    setRinged(null)
    setArmed((was) => (was === kind ? null : kind))
  }

  function slideTo(at: Point | null, from: Point) {
    if (!at) {
      ghostRef.current = null
      liftedRef.current = null
      return
    }
    if (armedKind) {
      ghostRef.current = ghostOf(build, armedKind, at, mode, build.mirrorLink)
      return
    }
    const picked = partAt(build, kinds, from)
    if (picked) setRinged(null)
    ghostRef.current = picked && movedGhostOf(build, kinds, mode, picked.id, at)
    liftedRef.current = picked?.id ?? null
  }

  function liftAt(at: Point, from: Point, slid: boolean) {
    if (phase !== 'build') return
    const picked = slid && !armedKind ? partAt(build, kinds, from) : null
    if (picked) return moveTo(picked, at)
    if (!armedKind) return setRinged(partAt(build, kinds, at))
    const next = stamp(build, armedKind, at, mode, build.mirrorLink)
    if (next) {
      sound.press('stamp')
      changeBuild(next)
    } else {
      sound.press('noneLeft')
      refuse(armedKind.name)
    }
  }

  function moveTo(part: MapPart, at: Point) {
    const next = move(build, kinds, mode, part.id, at)
    if (next === build) return setRinged(part)
    if (!next) {
      sound.press('noneLeft')
      refuse(part.kind)
      return
    }
    sound.press('stamp')
    changeBuild(next)
  }

  function onRing(button: RingButton): boolean {
    if (ringed === null || phase !== 'build') return false
    const next = change(build, kinds, { ...button, part: ringed.id })
    if (!next) {
      sound.press('noneLeft')
      return false
    }
    sound.press(button.type === 'bin' ? 'bin' : 'click')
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
    setHistory((was) => [...was, build])
    keep(next)
  }

  function keep(map: SavedMap) {
    setBuild(map)
    if (openId !== null) shelf.save(openId, map)
  }

  function onUndo(): boolean {
    const last = history.at(-1)
    if (!last) {
      sound.press('noneLeft')
      return false
    }
    sound.press('click')
    setHistory(history.slice(0, -1))
    setRinged(null)
    keep(named(last, build.name))
    return true
  }

  function onClearAll(): boolean {
    if (build.parts.length === 0) {
      sound.press('noneLeft')
      return false
    }
    sound.press('click')
    setAskingClear(true)
    return true
  }

  function onClearAnswer(clear: boolean) {
    setAskingClear(false)
    if (!clear) return sound.press('click')
    sound.press('bin')
    setRinged(null)
    if (build.parts.length > 0) changeBuild({ ...build, parts: [] })
  }

  function onChain() {
    sound.press('click')
    changeBuild({ ...build, mirrorLink: !build.mirrorLink })
  }

  function onShelfButton() {
    sound.press('click')
    if (!shelfOpen) setOwnMaps(ownMapsOn(shelf.slots()))
    setShelfOpen(!shelfOpen)
  }

  function openMap(id: string, map: SavedMap) {
    shelf.saveDevice({ open: id })
    setOpenId(id)
    setBuild(map)
    setHistory([])
    setAskingClear(false)
    setArmed(null)
    setRinged(null)
    setShelfOpen(false)
  }

  function startFrom(map: SavedMap) {
    const id = shelf.add(map)
    if (id === null) {
      refuseShelf()
      return
    }
    sound.press('click')
    openMap(id, map)
  }

  function bin(id: string) {
    sound.press('click')
    shelf.remove(id)
    setOwnMaps(ownMapsOn(shelf.slots()))
  }

  function rename(id: string, typed: string) {
    const map = id === openId ? build : ownMaps.find((own) => own.id === id)?.map
    if (!map) return
    const next = named(map, typed)
    if (next.name === map.name) return
    if (id === openId) setBuild(next)
    shelf.save(id, next)
    setOwnMaps((was) => was.map((own) => (own.id === id ? { ...own, map: next } : own)))
  }

  function saveToFile(map: SavedMap, position: number) {
    const link = document.createElement('a')
    const url = URL.createObjectURL(new Blob([mapFileText(map)], { type: 'application/json' }))
    link.href = url
    link.download = mapFileName(map, position)
    link.click()
    URL.revokeObjectURL(url)
  }

  async function loadFromFiles(files: File[]) {
    const texts = await Promise.all(files.map(readMapFileText))
    const { refused } = takeMapFiles(shelf, texts, coreDestructionMapContext)
    setOwnMaps(ownMapsOn(shelf.slots()))
    if (refused > 0) refuseShelf()
  }

  function refuseShelf() {
    sound.press('noneLeft')
    clearTimeout(shelfRefusalRef.current)
    setShelfRefused(true)
    shelfRefusalRef.current = setTimeout(() => setShelfRefused(false), SHELF_REFUSAL_MS)
  }

  function refuse(kind: string) {
    clearTimeout(refusalRef.current)
    setRefusal((was) => ({ kind, count: (was?.count ?? 0) + 1 }))
    refusalRef.current = setTimeout(() => setRefusal(null), SHAKE_MS)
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
    if (phase === 'build' && barehalves.length > 0) {
      sound.press('noneLeft')
      clearTimeout(blockedPlayRef.current)
      setBlockedPlay((was) => (was ?? 0) + 1)
      blockedPlayRef.current = setTimeout(() => setBlockedPlay(null), BLOCKED_PLAY_MS)
      return
    }
    sound.press('click')
    setArmed(null)
    setShelfOpen(false)
    setPainting(false)
    setRinged(null)
    setAskingClear(false)
    pausedRef.current = false
    setPhase('running')
    if (phase === 'build') {
      shelf.saveDevice({ playedAMatch: true })
      setPlayedAMatch(true)
      sound.startMatch()
      setPlay({ seed: nextSeed?.() })
    } else {
      sound.resume()
      runRef.current?.resume()
    }
  }

  function onPause() {
    sound.pause()
    sound.press('click')
    pausedRef.current = true
    setPhase('paused')
    runRef.current?.pause()
  }

  function onReset() {
    backToBuild()
    sound.press('click')
  }

  function onToggleSound() {
    const next = !muted
    shelf.saveDevice({ muted: next })
    sound.setMuted(next)
    setMuted(next)
    sound.press('click')
  }

  function onSpeed(next: Speed) {
    sound.press('click')
    speedRef.current = next
    setSpeed(next)
    runRef.current?.setSpeed(next)
  }

  return (
    <main
      data-testid="game-page"
      className={styles.page}
      style={furnitureStyle(choice.theme.furniture, choice.theme.motion)}
      onPointerDown={closeRingOutside}
    >
      <div className={styles.trayColumn}>
        <Tray
          parts={mode.parts.map((kind) => ({
            kind,
            supply: supplyOf(build, mode, kind),
            usedUp: !canStampAnywhere(build, mode, kind),
          }))}
          icons={icons}
          sides={sides}
          armed={armed}
          refusal={refusal}
          hinted={hinted}
          locked={phase !== 'build'}
          onPick={onPick}
          tools={
            <>
              <TrayTool
                label="Themes and colours"
                expanded={painting}
                controls={PAINT_PANEL_ID}
                disabled={phase !== 'build'}
                onPress={() => {
                  sound.press('click')
                  setPainting((was) => !was)
                }}
              >
                <PaintbrushIcon />
              </TrayTool>
              <SpeakerButton muted={muted} onToggle={onToggleSound} />
            </>
          }
        />
        {painting && phase === 'build' && (
          <PaintPanel
            id={PAINT_PANEL_ID}
            themes={themes}
            choice={choice}
            onPress={() => sound.press('click')}
            onTheme={onTheme}
            onColour={onColour}
          />
        )}
      </div>
      <div className={styles.arenaBox}>
        <canvas data-testid="arena" ref={canvasRef} className={styles.arena} {...press} />
        {phase === 'build' && <ChainButton linked={build.mirrorLink} onToggle={onChain} />}
        {phase === 'build' && ringed && ringedPart && ringedKind && (
          <Ring
            ref={ringRef}
            openedOn={ringed}
            kind={ringedKind}
            buttons={ringOf(ringedKind)}
            settings={{ ...ringedKind.settings, ...ringedPart.setting }}
            onPress={onRing}
          />
        )}
        {blockedPlay !== null &&
          barehalves.map((side) => (
            <div key={side} data-testid="bare-half" data-side={side} className={styles.bareHalf} />
          ))}
        {phase === 'over' && <MatchResult winner={winner} sides={sides} />}
        {shelfOpen && (
          <Shelf
            starters={STARTERS}
            own={ownMaps.map((own) => (own.id === openId ? { ...own, map: build } : own))}
            openId={openId}
            paint={pictures}
            refused={shelfRefused}
            onStart={startFrom}
            onOpen={({ id, map }) => {
              sound.press('click')
              openMap(id, map)
            }}
            onNew={() => startFrom(EMPTY_ARENA)}
            onBin={bin}
            onSave={saveToFile}
            onName={rename}
            onLoad={(files) => void loadFromFiles(files)}
            onPress={() => sound.press('click')}
          />
        )}
      </div>
      <div className={styles.shelfControl}>
        <button
          type="button"
          aria-label="Shelf"
          aria-expanded={shelfOpen}
          aria-controls={SHELF_ID}
          disabled={phase !== 'build'}
          className={styles.shelfButton}
          onClick={onShelfButton}
        >
          <ShelfIcon className={styles.shelfIcon} />
        </button>
      </div>
      <div className={styles.controls}>
        <RunControls
          phase={phase}
          speed={speed}
          blocked={barehalves.length > 0}
          refusal={blockedPlay}
          onPlay={onPlay}
          onPause={onPause}
          onReset={onReset}
          onSpeed={onSpeed}
        />
        <div className={styles.editTools}>
          <EditTools
            locked={phase !== 'build'}
            asking={askingClear}
            onUndo={onUndo}
            onClearAll={onClearAll}
            onAnswer={onClearAnswer}
          />
        </div>
        <div className={styles.playerBar}>
          <PlayerBar name={session?.name ?? null} />
        </div>
      </div>
    </main>
  )
}

function lifted(snapshot: Snapshot, moving: number | null): Snapshot {
  if (moving === null) return snapshot
  return { ...snapshot, parts: snapshot.parts.filter((part) => part.id !== moving) }
}

function ownMapsOn(slots: readonly Slot[]): OwnMap[] {
  return slots.map((slot) => ({ id: slot.id, map: 'map' in slot ? slot.map : null }))
}
