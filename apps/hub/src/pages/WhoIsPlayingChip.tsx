import { profileInitial, readFamilySession } from '@hoe/accounts'
import { Link } from '@tanstack/react-router'
import { useEffect, useState } from 'react'

import styles from './WhoIsPlayingChip.module.scss'

export function WhoIsPlayingChip() {
  const playing = useWhoIsPlaying()
  return playing ? (
    <Link
      to="/account"
      className={styles.playerCircle}
      aria-label={`Playing as ${playing}. Switch player`}
      title={playing}
    >
      {profileInitial(playing)}
    </Link>
  ) : (
    <Link to="/account" className={styles.whosPlaying}>
      <span className={styles.chipLabel}>Sign in</span>
    </Link>
  )
}

/**
 * The name of whoever is playing on this device, or null. Decode-only, for
 * display: never an authorisation decision. Re-read when back restores the page
 * from the back-forward cache, since the player may have changed meanwhile.
 */
function useWhoIsPlaying(): string | null {
  const [name, setName] = useState(readPlayerName)
  useEffect(() => {
    const reread = () => setName(readPlayerName())
    window.addEventListener('pageshow', reread)
    return () => window.removeEventListener('pageshow', reread)
  }, [])
  return name
}

function readPlayerName(): string | null {
  const name = readFamilySession()?.name.trim() ?? ''
  return name.replace(/[\s\p{Cf}]/gu, '') === '' ? null : name
}

