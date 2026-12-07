import { readFamilySession, reloadOnPlayerChange } from '@hoe/accounts'
import { useCallback, useEffect, useMemo, useState } from 'react'

import { BoardCanvas } from '../board/BoardCanvas.tsx'
import { journeyStops } from '../journey/journey.ts'
import { JourneyCanvas } from '../journey/JourneyCanvas.tsx'
import { journeyLevels } from '../journey/journeyLevels.ts'
import { openPlayerStorage, openProgress } from '../journey/progress.ts'
import { deepSpace } from '../themes/deepSpace.ts'
import styles from './HomePage.module.scss'

const theme = deepSpace

export function HomePage() {
  const [player] = useState(() => readFamilySession()?.sub ?? null)
  const [progress] = useState(() => openProgress(openPlayerStorage(player)))
  const [levels] = useState(journeyLevels)
  const [finished, setFinished] = useState(() => progress.finished)
  const [playing, setPlaying] = useState<number | null>(null)
  const stops = useMemo(() => journeyStops(levels.length, finished), [levels, finished])

  useEffect(() => reloadOnPlayerChange(player), [player])

  const onWon = useCallback(() => {
    if (playing !== null) setFinished(progress.finish(playing))
  }, [progress, playing])
  const onJourney = useCallback(() => setPlaying(null), [])

  const level = playing === null ? undefined : levels[playing - 1]
  return (
    <main className={styles.home} style={theme.tokens}>
      {playing === null || !level ? (
        <JourneyCanvas theme={theme} stops={stops} onPlay={setPlaying} />
      ) : (
        <BoardCanvas
          key={playing}
          level={level}
          hasNext={playing < levels.length}
          onWon={onWon}
          onNext={() => setPlaying(playing + 1)}
          onJourney={onJourney}
        />
      )}
    </main>
  )
}
