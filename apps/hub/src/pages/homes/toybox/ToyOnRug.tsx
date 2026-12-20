import { useRef } from 'react'

import type { AppEntry } from '../../appRegistry.ts'
import { useHot } from './hot.ts'
import { labelText, type RestingPlace } from './layout.ts'
import { bodyAt, labelAt, toyAt, type ToyPosition } from './positions.ts'
import type { ToyMotion } from './motion.ts'
import { useToyPress } from './press.ts'
import { useTagOnScreen } from './tagOnScreen.ts'
import type { Toy } from './toy.ts'
import type { ToyKind } from './toyFor.ts'
import styles from './ToyboxHome.module.scss'

interface ToyOnRugProps {
  app: AppEntry
  toy: Toy
  kind: ToyKind
  place: RestingPlace
  position: ToyPosition
  scale: number
  motion: ToyMotion
  lifted: boolean
  onGrab: (id: string) => void
  onOpen: (id: string, body: HTMLElement) => void
}

export function ToyOnRug({
  app,
  toy,
  kind,
  place,
  position,
  scale,
  motion,
  lifted,
  onGrab,
  onOpen,
}: ToyOnRugProps) {
  const { Art, size } = toy
  const { held, handlers } = useToyPress((body) => onOpen(app.id, body), {
    motion,
    id: app.id,
    onGrab: () => onGrab(app.id),
  })
  const { hot, handlers: hotHandlers } = useHot(held)
  const tagRef = useRef<HTMLSpanElement>(null)
  useTagOnScreen(tagRef, hot && !held, place.nested, position)
  const tag = (
    <span
      ref={tagRef}
      className={styles.tag}
      data-toy-tag=""
      style={{ rotate: `${place.tilt}deg` }}
    >
      {labelText(app)}
      <span className={styles.blurb} data-toy-blurb="" aria-hidden="true">
        {app.href ? app.blurb : 'still wrapped up'}
      </span>
    </span>
  )
  return (
    <div
      className={`${styles.toy} ${place.nested ? styles.nested : ''} ${lifted ? styles.lifted : ''} ${held ? styles.held : ''} ${hot ? styles.hot : ''}`}
      data-app-id={app.id}
      data-toy={kind}
      data-hot={hot ? '' : undefined}
      style={toyAt(position)}
      {...hotHandlers}
    >
      <button
        type="button"
        className={styles.body}
        data-toy-body=""
        style={bodyAt(size, scale, position)}
        aria-label={`About ${app.name}`}
        aria-haspopup="dialog"
        {...handlers}
      >
        <svg className={styles.art} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
          <Art app={app} hot={hot} />
        </svg>
      </button>
      {app.href ? (
        <a
          className={styles.label}
          href={app.href}
          data-toy-label=""
          data-toy={kind}
          style={labelAt(place)}
        >
          {tag}
        </a>
      ) : (
        <span
          className={`${styles.label} ${styles.soon}`}
          data-toy-label=""
          data-toy={kind}
          style={labelAt(place)}
        >
          {tag}
        </span>
      )}
    </div>
  )
}
