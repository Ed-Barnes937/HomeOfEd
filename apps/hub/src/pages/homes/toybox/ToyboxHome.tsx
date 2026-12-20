import { useRef, useState } from 'react'

import type { AppEntry } from '../../appRegistry.ts'
import { useApps } from '../../useApps.ts'
import type { HomeProps } from '../homes.ts'
import type { ToyLayout } from './layout.ts'
import { Playroom } from './Playroom.tsx'
import { createToyPointer, ToyPointerProvider } from './pointer.ts'
import { useToyPositions } from './positions.ts'
import type { Point } from './scene.ts'
import { ToyCard } from './ToyCard.tsx'
import { toyFor } from './toyFor.ts'
import styles from './ToyboxHome.module.scss'
import { ToyOnRug } from './ToyOnRug.tsx'
import { finishTumble, useTumble } from './tumble.ts'
import { useRestingPlaces } from './useRestingPlaces.ts'

interface ToysOnRugProps {
  apps: readonly AppEntry[]
  layout: ToyLayout
  mouth: Point
  theme: string
}

interface OpenCard {
  app: AppEntry
  opener: HTMLElement
}

function ToysOnRug({ apps, layout, mouth, theme }: ToysOnRugProps) {
  const positions = useToyPositions(layout)
  const toys = useRef<HTMLElement>(null)
  const [card, setCard] = useState<OpenCard | null>(null)
  useTumble(toys, layout, positions, mouth)

  const open = (id: string, opener: HTMLElement) => {
    const app = apps.find((each) => each.id === id)
    if (!app) return
    finishTumble(opener.closest('[data-app-id]'))
    setCard({ app, opener })
  }
  const close = () => {
    card?.opener.focus()
    setCard(null)
  }

  return (
    <>
      <nav ref={toys} className={styles.toys} aria-label="apps">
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
              onOpen={open}
            />
          )
        })}
      </nav>
      {card && <ToyCard app={card.app} toy={toyFor(card.app).toy} theme={theme} onClose={close} />}
    </>
  )
}

export default function ToyboxHome({ theme, setTheme }: HomeProps) {
  const apps = useApps()
  const chrome = useRef<HTMLDivElement>(null)
  const resting = useRestingPlaces(apps, chrome)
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
      {resting && <Playroom scene={resting.scene} />}
      <div ref={chrome} className={styles.chrome}>
        <button
          type="button"
          className={styles.toggle}
          aria-label="Toggle light/dark theme"
          onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
        >
          <span className={theme === 'dark' ? styles.sun : styles.moon} aria-hidden="true" />
        </button>
      </div>
      <ToyPointerProvider value={pointer}>
        {resting && (
          <ToysOnRug
            apps={apps}
            layout={resting.layout}
            mouth={resting.scene.mouth}
            theme={theme}
          />
        )}
      </ToyPointerProvider>
    </main>
  )
}
