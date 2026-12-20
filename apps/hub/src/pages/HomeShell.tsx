import { lazy, startTransition, Suspense, useState, type ComponentType } from 'react'

import { useHomePreferences } from '../features/homePreferences/HomePreferencesProvider.tsx'
import { useStampOnOpen } from '../features/homePreferences/useStampOnOpen.ts'
import { DEFAULT_HOME, type HomeEntry, type HomeProps } from './homes/homes.ts'
import { useHomes } from './homes/HomesProvider.tsx'
import { HomePicker } from './HomePicker.tsx'
import styles from './HomeShell.module.scss'
import { useApps } from './useApps.ts'
import { useColourTheme } from './useColourTheme.ts'
import { WhoIsPlayingChip } from './WhoIsPlayingChip.tsx'

const lazyHomes = new WeakMap<HomeEntry, ComponentType<HomeProps>>()

function lazyHome(entry: HomeEntry): ComponentType<HomeProps> {
  let component = lazyHomes.get(entry)
  if (!component) {
    component = lazy(entry.load)
    lazyHomes.set(entry, component)
  }
  return component
}

export function HomeShell() {
  const homes = useHomes()
  const preferences = useHomePreferences()
  useStampOnOpen(preferences, useApps())
  const [theme, setTheme] = useColourTheme()
  const [homeId, setHomeId] = useState(() =>
    preferences.getHome(
      homes.map((home) => home.id),
      DEFAULT_HOME,
    ),
  )
  const Home = lazyHome(homes.find((home) => home.id === homeId)!)

  const chooseHome = (id: string) => {
    preferences.setHome(id)
    startTransition(() => setHomeId(id))
  }

  return (
    <div className={styles.shell} data-theme={theme}>
      <Suspense fallback={null}>
        <Home theme={theme} setTheme={setTheme} />
      </Suspense>
      <div className={styles.corner} data-shell-corner="">
        <HomePicker homes={homes} currentId={homeId} onChoose={chooseHome} />
        <WhoIsPlayingChip />
      </div>
    </div>
  )
}
