import { hubUrlFor, playerCircleFor } from '@hoe/accounts'

import { HomeIcon } from './icons.tsx'
import styles from './PlayerBar.module.scss'

export function PlayerBar({ name }: { readonly name: string | null }) {
  const here = window.location.href
  return (
    <div className={styles.bar}>
      <a href={hubUrlFor(here)} aria-label="Home" className={styles.home}>
        <HomeIcon className={styles.icon} />
      </a>
      {name !== null && <PlayerCircle name={name} here={here} />}
    </div>
  )
}

function PlayerCircle({ name, here }: { readonly name: string; readonly here: string }) {
  const { initial, label, href } = playerCircleFor(name, here)
  return href === null ? (
    <span role="img" aria-label={label} title={name} data-testid="player" className={styles.player}>
      {initial}
    </span>
  ) : (
    <a href={href} aria-label={label} title={name} data-testid="player" className={styles.player}>
      {initial}
    </a>
  )
}
