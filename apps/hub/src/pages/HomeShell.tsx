import { lazy, Suspense, useState } from 'react'

import { useHomePreferences } from '../features/homePreferences/HomePreferencesProvider.tsx'
import { DEFAULT_HOME, HOMES } from './homes/homes.ts'
import styles from './HomeShell.module.scss'
import { useColourTheme } from './useColourTheme.ts'
import { WhoIsPlayingChip } from './WhoIsPlayingChip.tsx'

const HOME_IDS = HOMES.map((home) => home.id)
const LAZY_HOMES = new Map(HOMES.map((home) => [home.id, lazy(home.load)]))

export function HomeShell() {
  const preferences = useHomePreferences()
  const [theme, setTheme] = useColourTheme()
  const [homeId] = useState(() => preferences.getHome(HOME_IDS, DEFAULT_HOME))
  const Home = LAZY_HOMES.get(homeId)!

  return (
    <div className={styles.shell} data-theme={theme}>
      <Suspense fallback={null}>
        <Home theme={theme} setTheme={setTheme} />
      </Suspense>
      <WhoIsPlayingChip />
    </div>
  )
}
