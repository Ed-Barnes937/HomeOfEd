import type { AppEntry } from '../../appRegistry.ts'
import { labelText, type RestingPlace } from './layout.ts'
import { bodyAt, labelAt, toyAt, type ToyPosition } from './positions.ts'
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
}

export function ToyOnRug({ app, toy, kind, place, position, scale }: ToyOnRugProps) {
  const { Art, size } = toy
  const tag = <span className={styles.tag}>{labelText(app)}</span>
  return (
    <div
      className={`${styles.toy} ${place.nested ? styles.nested : ''}`}
      data-app-id={app.id}
      data-toy={kind}
      style={toyAt(position)}
    >
      <div className={styles.body} data-toy-body="" style={bodyAt(size, scale, position)}>
        <svg className={styles.art} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
          <Art app={app} />
        </svg>
      </div>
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
