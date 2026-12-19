import { readFamilySession, reloadOnPlayerChange } from '@hoe/accounts'
import { useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'

import { BoardCanvas } from '../board/BoardCanvas.tsx'
import { SeedContext } from '../board/seed.ts'
import type { Level } from '../game/game.ts'
import { openHints } from '../hints/hintsSave.ts'
import { journeyStops } from '../journey/journey.ts'
import { JourneyCanvas } from '../journey/JourneyCanvas.tsx'
import { journeyLevels } from '../journey/journeyLevels.ts'
import { openPlayerStorage, openProgress } from '../journey/progress.ts'
import type { GameEnd } from '../sandbox/challenge.ts'
import { sandboxLevel } from '../sandbox/sandboxLevel.ts'
import { openSandbox, type SandboxSettings } from '../sandbox/sandboxSave.ts'
import { SandboxScreen } from '../sandbox/SandboxScreen.tsx'
import { openMute } from '../sound/mute.ts'
import { MuteButton } from '../sound/MuteButton.tsx'
import { createSound } from '../sound/sound.ts'
import { SoundDriverContext } from '../sound/SoundContext.ts'
import { themeChoices, themeToUse } from '../themes/choice.ts'
import { openChosenTheme } from '../themes/chosenTheme.ts'
import type { ThemeId } from '../themes/registry.ts'
import { ThemePicker } from '../themes/ThemePicker.tsx'
import { ThemesContext } from '../themes/ThemesContext.ts'
import { pinnedThemeId } from '../themes/testTheme.ts'
import styles from './HomePage.module.scss'

const ignore = () => {}
const BOTH_MODES = ['toggle', 'count-up'] as const
const PHONE_MODES = ['count-up'] as const

export function HomePage() {
  const [player] = useState(() => readFamilySession()?.sub ?? null)
  const [progress] = useState(() => openProgress(openPlayerStorage(player)))
  const newDriver = useContext(SoundDriverContext)
  const [mute] = useState(() => openMute(openPlayerStorage(player)))
  const [muted, setMuted] = useState(mute.muted)
  const entries = useContext(ThemesContext)
  const [chosenTheme] = useState(() => openChosenTheme(openPlayerStorage(player)))
  const [chosenId, setChosenId] = useState(() => chosenTheme.id)
  const [{ levels, tough }] = useState(journeyLevels)
  const [hints] = useState(() => openHints(openPlayerStorage(player)))
  const levelOneHints = useMemo(() => ({ save: hints, modes: BOTH_MODES }), [hints])
  const laterLevelHints = useMemo(() => ({ save: hints, modes: PHONE_MODES }), [hints])
  const [finished, setFinished] = useState(() => progress.finished)
  const [toughFinished, setToughFinished] = useState(() => progress.toughFinished)
  const toughProgress = useMemo(
    () => ({
      levels: new Set(tough.flatMap((level, i) => (level ? [i + 1] : []))),
      finished: toughFinished,
    }),
    [tough, toughFinished],
  )
  const [playing, setPlaying] = useState<{ level: number; tough: boolean } | null>(null)
  const stops = useMemo(
    () => journeyStops(levels.length, finished, toughProgress),
    [levels, finished, toughProgress],
  )
  const newSeed = useContext(SeedContext)
  const [sandbox] = useState(() => openSandbox(openPlayerStorage(player)))
  const [sandboxSettings, setSandboxSettings] = useState(() => sandbox.settings)
  const [challenge, setChallenge] = useState(() => sandbox.challenge)
  const playerProgress = useMemo(
    () => ({ finished, challengeMet: challenge.met, tough: toughProgress }),
    [finished, challenge.met, toughProgress],
  )
  const { id: themeId, theme } =
    entries.find((entry) => entry.id === pinnedThemeId()) ??
    themeToUse(entries, chosenId, playerProgress)
  const choices = useMemo(() => themeChoices(entries, playerProgress), [entries, playerProgress])
  const [sound] = useState(() => createSound(newDriver(), theme, mute.muted))
  const [inSandbox, setInSandbox] = useState(false)
  const [sandboxGame, setSandboxGame] = useState<{ key: number; level: Level } | null>(null)
  const sandboxGames = useRef(0)

  useEffect(() => reloadOnPlayerChange(player), [player])
  useEffect(() => sound.setTheme(theme), [sound, theme])
  useEffect(() => void theme.ready, [theme])

  useEffect(() => {
    const unlock = () => sound.unlock()
    document.addEventListener('pointerdown', unlock, { capture: true })
    document.addEventListener('pointerup', unlock, { capture: true })
    return () => {
      document.removeEventListener('pointerdown', unlock, { capture: true })
      document.removeEventListener('pointerup', unlock, { capture: true })
    }
  }, [sound])

  const toggleMute = useCallback(() => {
    mute.set(!mute.muted)
    sound.setMuted(mute.muted)
    setMuted(mute.muted)
  }, [mute, sound])

  const chooseTheme = useCallback(
    (id: ThemeId) => {
      chosenTheme.set(id)
      setChosenId(id)
    },
    [chosenTheme],
  )

  const onWon = useCallback(() => {
    if (playing?.tough) setToughFinished(progress.finishTough(playing.level))
    else if (playing) setFinished(progress.finish(playing.level))
  }, [progress, playing])
  const playLevel = useCallback((level: number) => setPlaying({ level, tough: false }), [])
  const playTough = useCallback((level: number) => setPlaying({ level, tough: true }), [])
  const onJourney = useCallback(() => {
    setPlaying(null)
    setInSandbox(false)
    setSandboxGame(null)
  }, [])

  const chooseSandbox = useCallback(
    (change: Partial<SandboxSettings>) => setSandboxSettings(sandbox.choose(change)),
    [sandbox],
  )
  const playSandbox = useCallback(() => {
    sandboxGames.current += 1
    setSandboxGame({ key: sandboxGames.current, level: sandboxLevel(sandbox.settings, newSeed()) })
  }, [sandbox, newSeed])
  const endSandboxGame = useCallback(
    (end: GameEnd) => setChallenge(sandbox.record(sandbox.settings.foe, end)),
    [sandbox],
  )
  const onSandboxWon = useCallback(() => endSandboxGame('won'), [endSandboxGame])
  const onSandboxLost = useCallback(() => endSandboxGame('lost'), [endSandboxGame])
  const onSandboxQuit = useCallback(() => {
    endSandboxGame('quit')
    onJourney()
  }, [endSandboxGame, onJourney])
  const onSandboxRestart = useCallback(() => {
    endSandboxGame('quit')
    playSandbox()
  }, [endSandboxGame, playSandbox])
  const openSandboxScreen = useCallback(() => setInSandbox(true), [])

  const onJourneyScreen = !sandboxGame && !inSandbox && playing === null
  const level = playing && (playing.tough ? tough : levels)[playing.level - 1]
  return (
    <main className={styles.home} style={theme.tokens}>
      {sandboxGame ? (
        <BoardCanvas
          key={sandboxGame.key}
          theme={theme}
          level={sandboxGame.level}
          sound={sound}
          hasNext
          onWon={onSandboxWon}
          onLost={onSandboxLost}
          onNext={playSandbox}
          onRetry={playSandbox}
          onRestart={onSandboxRestart}
          onJourney={onJourney}
          onQuit={onSandboxQuit}
        />
      ) : inSandbox ? (
        <SandboxScreen
          theme={theme}
          settings={sandboxSettings}
          challenge={challenge}
          onChoose={chooseSandbox}
          onPlay={playSandbox}
          onJourney={onJourney}
        />
      ) : playing === null || !level ? (
        <JourneyCanvas
          theme={theme}
          stops={stops}
          onPlay={playLevel}
          onTough={playTough}
          onSandbox={openSandboxScreen}
        />
      ) : (
        <BoardCanvas
          key={`${playing.tough ? 'tough' : 'level'} ${playing.level}`}
          theme={theme}
          level={level}
          sound={sound}
          hasNext={!playing.tough && playing.level < levels.length}
          hints={playing.tough ? undefined : playing.level === 1 ? levelOneHints : laterLevelHints}
          onWon={onWon}
          onLost={ignore}
          onNext={() => playLevel(playing.level + 1)}
          onJourney={onJourney}
          onQuit={onJourney}
        />
      )}
      {onJourneyScreen && (
        <ThemePicker
          entries={entries}
          choices={choices}
          activeId={themeId}
          onChoose={chooseTheme}
        />
      )}
      <MuteButton muted={muted} onToggle={toggleMute} />
    </main>
  )
}
