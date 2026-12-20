import { useRef, useState } from 'react'

import type { AppEntry } from '../../appRegistry.ts'
import { useApps } from '../../useApps.ts'
import type { HomeProps } from '../homes.ts'
import type { ToyLayout } from './layout.ts'
import { Playroom } from './Playroom.tsx'
import { createToyPointer, ToyPointerProvider } from './pointer.ts'
import { useLiveToys } from './positions.ts'
import type { Scene } from './scene.ts'
import { ToyCard } from './ToyCard.tsx'
import { Torch, TorchIcon } from './Torch.tsx'
import { toyFor } from './toyFor.ts'
import styles from './ToyboxHome.module.scss'
import { ToyOnRug } from './ToyOnRug.tsx'
import { finishTumble, useTumble } from './tumble.ts'
import { useRestingPlaces } from './useRestingPlaces.ts'

interface ToysOnRugProps {
  apps: readonly AppEntry[]
  layout: ToyLayout
  scene: Scene
  theme: string
}

interface OpenCard {
  app: AppEntry
  opener: HTMLElement
}

function ToysOnRug({ apps, layout, scene, theme }: ToysOnRugProps) {
  const { motion, positions } = useLiveToys(layout, scene.floor)
  const toys = useRef<HTMLElement>(null)
  const [card, setCard] = useState<OpenCard | null>(null)
  const [lifted, setLifted] = useState<string | null>(null)
  useTumble(toys, layout, scene.mouth)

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
              motion={motion}
              lifted={lifted === app.id}
              onGrab={setLifted}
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
  const [torchOn, setTorchOn] = useState(true)
  const dark = theme === 'dark'

  return (
    <main
      className={styles.toybox}
      data-theme={theme}
      data-home="toybox"
      onPointerDown={(event) => pointer.move(event.clientX, event.clientY)}
      onPointerMove={(event) => pointer.move(event.clientX, event.clientY)}
      onPointerLeave={() => pointer.leave()}
    >
      <h1 className={styles.visuallyHidden}>home of ed</h1>
      {resting && <Playroom scene={resting.scene} />}
      <div ref={chrome} className={styles.chrome}>
        <div className={styles.controls}>
          <button
            type="button"
            className={styles.toggle}
            aria-label="Toggle light/dark theme"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
          >
            <span className={dark ? styles.sun : styles.moon} aria-hidden="true" />
          </button>
          <button
            type="button"
            className={`${styles.toggle} ${styles.torch}`}
            aria-label="Torch"
            aria-pressed={torchOn}
            hidden={!dark}
            onClick={() => setTorchOn((on) => !on)}
          >
            <TorchIcon />
          </button>
        </div>
        <p className={styles.hint}>drag the toys about - tap one to play</p>
      </div>
      <ToyPointerProvider value={pointer}>
        {resting && (
          <ToysOnRug apps={apps} layout={resting.layout} scene={resting.scene} theme={theme} />
        )}
      </ToyPointerProvider>
      <Torch pointer={pointer} lit={dark && torchOn} />
    </main>
  )
}
