import { type RefObject, useEffect, useRef, useState } from 'react'
import { flushSync } from 'react-dom'

import { type Snapshot } from '../../engine/index.ts'
import { type SavedMap, typedName } from '../../maps/index.ts'
import { stillOf } from '../../runner/onScreen/index.ts'
import { type PaintPicture } from '../../themes/index.ts'
import {
  ArrowInIcon,
  ArrowOutIcon,
  BinIcon,
  CrossIcon,
  NewIcon,
  PencilIcon,
  TickIcon,
} from '../icons.tsx'
import styles from './Shelf.module.scss'

export const SHELF_ID = 'shelf'
const STARTERS_HEADING_ID = 'shelf-premade-maps'
const OWN_HEADING_ID = 'shelf-saves'

export interface ShelfStarter {
  readonly name: string
  readonly map: SavedMap
}

export interface OwnMap {
  readonly id: string
  readonly map: SavedMap | null
}

interface ShelfProps {
  readonly starters: readonly ShelfStarter[]
  readonly own: readonly OwnMap[]
  readonly openId: string | null
  readonly paint: PaintPicture
  readonly refused: boolean
  readonly onStart: (map: SavedMap) => void
  readonly onOpen: (own: { readonly id: string; readonly map: SavedMap }) => void
  readonly onNew: () => void
  readonly onBin: (id: string) => void
  readonly onSave: (map: SavedMap, position: number) => void
  readonly onName: (id: string, typed: string) => void
  readonly onLoad: (files: File[]) => void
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
  onSave,
  onName,
  onLoad,
  onPress,
}: ShelfProps) {
  const [asking, setAsking] = useState<string | null>(null)
  const [naming, setNaming] = useState<string | null>(null)
  const picker = useRef<HTMLInputElement>(null)
  const nameField = useRef<HTMLInputElement>(null)
  const namingAt = own.findIndex((slot) => slot.id === naming)
  const namingMap = own[namingAt]?.map

  return (
    <div
      id={SHELF_ID}
      role="group"
      aria-label="Shelf"
      data-refused={refused || undefined}
      className={styles.shelf}
    >
      <section aria-labelledby={STARTERS_HEADING_ID} className={styles.band}>
        <h2 id={STARTERS_HEADING_ID} className={styles.heading}>
          Premade maps
        </h2>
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
      </section>
      <section aria-labelledby={OWN_HEADING_ID} className={styles.band}>
        <h2 id={OWN_HEADING_ID} className={styles.heading}>
          Saves
        </h2>
        <div className={styles.row}>
          {own.map(({ id, map }, at) => (
            <div key={id} className={styles.slot}>
              {map ? (
                <button
                  type="button"
                  aria-label={map.name ? `Map ${at + 1}, ${map.name}` : `Map ${at + 1}`}
                  aria-current={id === openId || undefined}
                  className={styles.map}
                  onClick={() => onOpen({ id, map })}
                >
                  <Picture map={map} paint={paint} />
                </button>
              ) : (
                <span className={styles.map} />
              )}
              {map && asking !== id && (
                <button
                  type="button"
                  aria-label={`Save map ${at + 1}`}
                  className={styles.save}
                  onClick={() => {
                    onPress()
                    onSave(map, at + 1)
                  }}
                >
                  <ArrowOutIcon className={styles.icon} />
                </button>
              )}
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
              {map && asking !== id && (
                <button
                  type="button"
                  aria-label={map.name ? `Name map ${at + 1}, ${map.name}` : `Name map ${at + 1}`}
                  className={styles.tag}
                  onClick={() => {
                    onPress()
                    flushSync(() => setNaming(id))
                    nameField.current?.focus()
                  }}
                >
                  {map.name ?? <PencilIcon className={styles.pencil} />}
                </button>
              )}
            </div>
          ))}
          <button type="button" aria-label="New map" className={styles.new} onClick={onNew}>
            <NewIcon className={styles.newIcon} />
          </button>
          <button
            type="button"
            aria-label="Load maps"
            className={styles.new}
            onClick={() => {
              onPress()
              picker.current?.click()
            }}
          >
            <ArrowInIcon className={styles.newIcon} />
          </button>
          <input
            ref={picker}
            type="file"
            multiple
            accept=".json,application/json"
            hidden
            onChange={(event) => {
              onLoad([...(event.target.files ?? [])])
              event.target.value = ''
            }}
          />
        </div>
      </section>
      {naming !== null && namingMap && (
        <NameEditor
          key={naming}
          label={`Name map ${namingAt + 1}`}
          map={namingMap}
          paint={paint}
          field={nameField}
          onDone={(typed) => {
            setNaming(null)
            onName(naming, typed)
          }}
        />
      )}
    </div>
  )
}

function NameEditor({
  label,
  map,
  paint,
  field,
  onDone,
}: {
  readonly label: string
  readonly map: SavedMap
  readonly paint: PaintPicture
  readonly field: RefObject<HTMLInputElement | null>
  readonly onDone: (typed: string) => void
}) {
  const [typed, setTyped] = useState(map.name ?? '')

  return (
    <div className={styles.editor}>
      <span className={styles.editorMap}>
        <Picture map={map} paint={paint} />
      </span>
      <input
        ref={field}
        type="text"
        aria-label={label}
        value={typed}
        enterKeyHint="done"
        autoComplete="off"
        autoCapitalize="words"
        spellCheck={false}
        className={styles.name}
        onChange={(event) => setTyped(typedName(event.target.value))}
        onKeyDown={(event) => {
          if (event.key === 'Enter') event.currentTarget.blur()
        }}
        onBlur={() => onDone(typed)}
      />
    </div>
  )
}

const stills = new WeakMap<SavedMap['parts'], Promise<Snapshot>>()

function stillFor(parts: SavedMap['parts']): Promise<Snapshot> {
  let still = stills.get(parts)
  if (!still) {
    still = stillOf({ parts })
    stills.set(parts, still)
  }
  return still
}

function Picture({ map, paint }: { readonly map: SavedMap; readonly paint: PaintPicture }) {
  const [src, setSrc] = useState<string | null>(null)
  const { parts } = map

  useEffect(() => {
    let showing = true
    stillFor(parts)
      .then((still) => {
        if (showing) setSrc(paint(still))
      })
      .catch(() => undefined)
    return () => {
      showing = false
    }
  }, [parts, paint])

  return src ? (
    <img src={src} alt="" draggable={false} className={styles.picture} />
  ) : (
    <span className={styles.picture} />
  )
}
