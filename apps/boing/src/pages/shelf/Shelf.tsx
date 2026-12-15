import { useEffect, useState } from 'react'

import { type Snapshot } from '../../engine/index.ts'
import { type SavedMap } from '../../maps/index.ts'
import { stillOf } from '../../runner/onScreen/index.ts'
import { type PaintPicture } from '../../themes/index.ts'
import { BinIcon, CrossIcon, NewIcon, TickIcon } from '../icons.tsx'
import styles from './Shelf.module.scss'

export const SHELF_ID = 'shelf'

export interface ShelfStarter {
  readonly name: string
  readonly map: SavedMap
}

export interface OwnMap {
  readonly id: string
  readonly map: SavedMap
}

interface ShelfProps {
  readonly starters: readonly ShelfStarter[]
  readonly own: readonly OwnMap[]
  readonly openId: string | null
  readonly paint: PaintPicture
  readonly refused: boolean
  readonly onStart: (map: SavedMap) => void
  readonly onOpen: (own: OwnMap) => void
  readonly onNew: () => void
  readonly onBin: (id: string) => void
  readonly onPress: () => void
}

export function Shelf({
  starters,
  own,
  openId,
  paint,
  refused,
  onStart,
  onOpen,
  onNew,
  onBin,
  onPress,
}: ShelfProps) {
  const [asking, setAsking] = useState<string | null>(null)

  return (
    <div
      id={SHELF_ID}
      role="group"
      aria-label="Shelf"
      data-refused={refused || undefined}
      className={styles.shelf}
    >
      <div className={styles.row}>
        {starters.map(({ name, map }) => (
          <button
            key={name}
            type="button"
            aria-label={name}
            className={styles.map}
            onClick={() => onStart(map)}
          >
            <Picture map={map} paint={paint} />
          </button>
        ))}
      </div>
      <div className={styles.row}>
        {own.map(({ id, map }, at) => (
          <div key={id} className={styles.slot}>
            <button
              type="button"
              aria-label={`Map ${at + 1}`}
              aria-current={id === openId || undefined}
              className={styles.map}
              onClick={() => onOpen({ id, map })}
            >
              <Picture map={map} paint={paint} />
            </button>
            {id !== openId &&
              (asking === id ? (
                <div className={styles.ask}>
                  <button
                    type="button"
                    aria-label="Bin it"
                    className={styles.tick}
                    onClick={() => {
                      setAsking(null)
                      onBin(id)
                    }}
                  >
                    <TickIcon className={styles.icon} />
                  </button>
                  <button
                    type="button"
                    aria-label="Keep it"
                    className={styles.cross}
                    onClick={() => {
                      onPress()
                      setAsking(null)
                    }}
                  >
                    <CrossIcon className={styles.icon} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  aria-label={`Bin map ${at + 1}`}
                  className={styles.bin}
                  onClick={() => {
                    onPress()
                    setAsking(id)
                  }}
                >
                  <BinIcon className={styles.icon} />
                </button>
              ))}
          </div>
        ))}
        <button type="button" aria-label="New map" className={styles.new} onClick={onNew}>
          <NewIcon className={styles.newIcon} />
        </button>
      </div>
    </div>
  )
}

const stills = new WeakMap<SavedMap, Promise<Snapshot>>()

function stillFor(map: SavedMap): Promise<Snapshot> {
  let still = stills.get(map)
  if (!still) {
    still = stillOf(map)
    stills.set(map, still)
  }
  return still
}

function Picture({ map, paint }: { readonly map: SavedMap; readonly paint: PaintPicture }) {
  const [src, setSrc] = useState<string | null>(null)

  useEffect(() => {
    let showing = true
    void stillFor(map).then((still) => {
      if (showing) setSrc(paint(still))
    })
    return () => {
      showing = false
    }
  }, [map, paint])

  return src ? (
    <img src={src} alt="" draggable={false} className={styles.picture} />
  ) : (
    <span className={styles.picture} />
  )
}
