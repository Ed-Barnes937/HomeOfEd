import { useState } from 'react'

import type { AppEntry } from '../../appRegistry.ts'
import { useApps } from '../../useApps.ts'
import type { HomeProps } from '../homes.ts'
import type { ToyLayout } from './layout.ts'
import { createToyPointer, ToyPointerProvider } from './pointer.ts'
import { useToyPositions } from './positions.ts'
import { toyFor } from './toyFor.ts'
import styles from './ToyboxHome.module.scss'
import { ToyOnRug } from './ToyOnRug.tsx'
import { useRestingPlaces } from './useRestingPlaces.ts'

function ToysOnRug({ apps, layout }: { apps: readonly AppEntry[]; layout: ToyLayout }) {
  const positions = useToyPositions(layout)
  return (
    <nav className={styles.toys} aria-label="apps">
      {apps.map((app, i) => {
        const { toy, kind } = toyFor(app)
        return (
          <ToyOnRug
            key={app.id}
            app={app}
            toy={toy}
            kind={kind}
            place={layout.places[i]!}
            position={positions.get(app.id)!}
            scale={layout.scale}
          />
        )
      })}
    </nav>
  )
}

export default function ToyboxHome({ theme }: HomeProps) {
  const apps = useApps()
  const resting = useRestingPlaces(apps)
  const [pointer] = useState(createToyPointer)

  return (
    <main
      className={styles.toybox}
      data-theme={theme}
      data-home="toybox"
      onPointerMove={(event) => pointer.move(event.clientX, event.clientY)}
      onPointerLeave={() => pointer.leave()}
    >
      <h1 className={styles.visuallyHidden}>home of ed</h1>
      <ToyPointerProvider value={pointer}>
        {resting && <ToysOnRug apps={apps} layout={resting.layout} />}
      </ToyPointerProvider>
    </main>
  )
}
