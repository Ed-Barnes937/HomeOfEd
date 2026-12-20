import { useId, useLayoutEffect, useRef } from 'react'

import { appDates } from '../../appDates.ts'
import type { AppEntry } from '../../appRegistry.ts'
import { pillFor } from '../../pillFor.ts'
import type { Toy } from './toy.ts'
import styles from './ToyCard.module.scss'
import { useCardPreview } from './useCardPreview.ts'

interface ToyCardProps {
  app: AppEntry
  toy: Toy
  theme: string
  onClose: () => void
}

export function ToyCard({ app, toy, theme, onClose }: ToyCardProps) {
  const dialog = useRef<HTMLDialogElement>(null)
  const preview = useRef<HTMLCanvasElement>(null)
  const title = useId()
  const pill = pillFor(appDates(app.pkg), new Date())
  const { Art, size } = toy

  useLayoutEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal()
  }, [])
  useCardPreview(preview, app.kind, theme)

  const close = () => dialog.current?.close()

  return (
    <dialog
      ref={dialog}
      className={styles.sheet}
      aria-labelledby={title}
      data-toy-card=""
      onClose={onClose}
    >
      <div className={styles.scrim} onClick={close} />
      <div className={styles.card} data-toy-card-body="">
        <svg className={styles.pic} viewBox={`0 0 ${size.width} ${size.height}`} aria-hidden="true">
          <Art app={app} hot />
        </svg>
        <p className={styles.meta}>
          {app.href && <small>{new URL(app.href).host}</small>}
          {pill === 'new' && <span className={styles.newPill}>New</span>}
          {pill === 'updated' && <span className={styles.updatedPill}>Updated</span>}
        </p>
        <h2 id={title} className={styles.name}>
          {app.name}
        </h2>
        <p className={styles.blurb}>{app.blurb}</p>
        <canvas ref={preview} className={styles.window} aria-hidden="true" data-toy-preview="" />
        <div className={styles.go}>
          <button type="button" className={styles.putDown} onClick={close}>
            put it down
          </button>
          {app.href ? (
            <a className={styles.play} href={app.href} aria-label={`Play ${app.name}`}>
              <span>play</span>
            </a>
          ) : (
            <span className={`${styles.play} ${styles.soon}`}>
              <span>soon</span>
            </span>
          )}
        </div>
      </div>
    </dialog>
  )
}
