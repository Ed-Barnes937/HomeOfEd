import { useEffect } from 'react'

import { appOpenedBy } from './appOpened.ts'
import type { HomePreferences, RegistryApp } from './homePreferences.ts'

const MIDDLE_BUTTON = 1

export function useStampOnOpen(
  preferences: HomePreferences,
  apps: readonly RegistryApp[],
  now: () => number = Date.now,
): void {
  useEffect(() => {
    const stampLink = (event: MouseEvent) => {
      if (event.type === 'auxclick' && event.button !== MIDDLE_BUTTON) return
      const link = event.target instanceof Element ? event.target.closest('a[href]') : null
      if (!(link instanceof HTMLAnchorElement)) return
      const appId = appOpenedBy(link.href, apps)
      if (appId !== undefined) preferences.stamp(appId, now())
    }
    document.addEventListener('click', stampLink, true)
    document.addEventListener('auxclick', stampLink, true)
    return () => {
      document.removeEventListener('click', stampLink, true)
      document.removeEventListener('auxclick', stampLink, true)
    }
  }, [preferences, apps, now])
}
