import { useContext, useEffect, useRef, useState } from 'react'

import { type BoardMap, STEPS_PER_SECOND } from '../../engine/index.ts'
import { PLAIN_STARTER } from '../../maps/index.ts'
import { type CoreDestructionRules } from '../../modes/index.ts'
import { type OnScreenRun, playOnScreen, type Speed } from '../../runner/onScreen/index.ts'
import {
  EDITOR_SOUNDS,
  type EditorSoundName,
  MATCH_SOUNDS,
  type MatchSoundName,
} from '../../sound/index.ts'
import { stressMatch } from '../../stress/stressMatch.ts'
import {
  createStage,
  FIRST_OPEN_PAIR,
  sidesIn,
  type Stage,
  type Theme,
  toyBox,
} from '../../themes/index.ts'
import { browserSound, SoundContext } from '../soundContext.ts'
import { ThemesContext } from '../themesContext.ts'
import { type BoardSide, momentOf } from './boardMoments.ts'
import styles from './SoundBoardPage.module.scss'

const BURST_MOMENTS = STEPS_PER_SECOND
const BURST_GAP_MS = 1000 / STEPS_PER_SECOND
const SPEEDS: readonly Speed[] = [1, 2, 4]

interface BoardMatch {
  readonly label: string
  readonly map: BoardMap
  readonly seed?: number
  readonly rules?: Partial<CoreDestructionRules>
}

const MATCHES: readonly BoardMatch[] = [
  { label: 'Run the starter match', map: PLAIN_STARTER },
  {
    label: 'Run the stress match',
    map: stressMatch.map,
    seed: stressMatch.seed,
    rules: stressMatch.rules,
  },
]

export function SoundBoardPage() {
  const injectedSound = useContext(SoundContext)
  const [sound] = useState(() => injectedSound ?? browserSound())
  const themes = useContext(ThemesContext)
  const [theme, setTheme] = useState<Theme>(toyBox)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const stageRef = useRef<Stage | null>(null)
  const runRef = useRef<OnScreenRun | null>(null)
  const matchCount = useRef(0)
  const bursts = useRef(new Set<ReturnType<typeof setInterval>>())
  const speedRef = useRef<Speed>(1)
  const [speed, setSpeed] = useState<Speed>(1)
  const [running, setRunning] = useState(false)

  useEffect(() => sound.setSounds(theme.sounds), [sound, theme])

  useEffect(() => {
    sound.setMuted(false)
    const follow = () => sound.setHidden(document.hidden)
    follow()
    document.addEventListener('visibilitychange', follow)
    return () => document.removeEventListener('visibilitychange', follow)
  }, [sound])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const stage = createStage(canvas, toyBox, sidesIn(toyBox, FIRST_OPEN_PAIR))
    stageRef.current = stage
    const timers = bursts.current
    return () => {
      matchCount.current += 1
      runRef.current?.stop()
      runRef.current = null
      timers.forEach((timer) => clearInterval(timer))
      sound.endMatch()
      stageRef.current = null
      stage.destroy()
    }
  }, [sound])

  function burst(fire: () => void) {
    let fired = 0
    const timer = setInterval(() => {
      fire()
      fired += 1
      if (fired < BURST_MOMENTS) return
      clearInterval(timer)
      bursts.current.delete(timer)
    }, BURST_GAP_MS)
    bursts.current.add(timer)
  }

  function playMatchSound(kind: MatchSoundName, side: BoardSide) {
    sound.startMatch()
    sound.hear([momentOf(kind, side)])
  }

  function burstMatchSound(kind: MatchSoundName) {
    sound.startMatch()
    burst(() => sound.hear([momentOf(kind, 0)]))
  }

  function burstEditorSound(name: EditorSoundName) {
    burst(() => sound.press(name))
  }

  function stopMatch() {
    matchCount.current += 1
    runRef.current?.stop()
    runRef.current = null
    sound.endMatch()
    setRunning(false)
  }

  async function runMatch(match: BoardMatch) {
    const canvas = canvasRef.current
    const stage = stageRef.current
    if (!canvas || !stage) return
    stopMatch()
    const ticket = matchCount.current
    sound.startMatch()
    setRunning(true)
    const run = await playOnScreen({
      canvas,
      map: match.map,
      seed: match.seed,
      rules: match.rules,
      draw: (snapshot) => stage.draw(snapshot),
      onMoments: (moments) => sound.hear(moments),
      onStrain: () => sound.strain(),
      onOver: () => {},
      onDone: stopMatch,
    })
    if (ticket !== matchCount.current) return run.stop()
    run.setSpeed(speedRef.current)
    runRef.current = run
  }

  function onTheme(next: Theme) {
    stageRef.current?.rebake(next, sidesIn(next, FIRST_OPEN_PAIR))
    setTheme(next)
  }

  function onSpeed(next: Speed) {
    speedRef.current = next
    setSpeed(next)
    runRef.current?.setSpeed(next)
  }

  return (
    <main data-testid="sound-board-page" className={styles.page}>
      <canvas ref={canvasRef} className={styles.arena} />
      <div className={styles.row}>
        {themes.map((choice) => (
          <button
            key={choice.name}
            type="button"
            aria-pressed={choice === theme}
            className={styles.button}
            onClick={() => onTheme(choice)}
          >
            {choice.name}
          </button>
        ))}
      </div>
      <div className={styles.row}>
        {MATCHES.map((match) => (
          <button
            key={match.label}
            type="button"
            className={styles.button}
            onClick={() => void runMatch(match)}
          >
            {match.label}
          </button>
        ))}
        <button type="button" className={styles.button} disabled={!running} onClick={stopMatch}>
          Stop the match
        </button>
        {SPEEDS.map((choice) => (
          <button
            key={choice}
            type="button"
            aria-pressed={choice === speed}
            className={styles.button}
            onClick={() => onSpeed(choice)}
          >
            {`${choice}x`}
          </button>
        ))}
      </div>
      {MATCH_SOUNDS.map((kind) => (
        <div key={kind} role="group" aria-label={kind} className={styles.row}>
          <span className={styles.name}>{kind}</span>
          <button type="button" className={styles.button} onClick={() => playMatchSound(kind, 0)}>
            Left
          </button>
          <button type="button" className={styles.button} onClick={() => playMatchSound(kind, 1)}>
            Right
          </button>
          <button type="button" className={styles.button} onClick={() => burstMatchSound(kind)}>
            Burst
          </button>
        </div>
      ))}
      {EDITOR_SOUNDS.map((name) => (
        <div key={name} role="group" aria-label={name} className={styles.row}>
          <span className={styles.name}>{name}</span>
          <button type="button" className={styles.button} onClick={() => sound.press(name)}>
            Play
          </button>
          <button type="button" className={styles.button} onClick={() => burstEditorSound(name)}>
            Burst
          </button>
        </div>
      ))}
    </main>
  )
}
