import type { PreviewKind } from './previews.ts'

export type AppEntry = {
  id: string
  name: string
  status: 'LIVE' | 'SOON'
  kind: PreviewKind
  href: string | null
  // Workspace package name - the key CI records deploys against, which drives
  // both pills (see appDates.ts). An entry without one shows no pill.
  pkg?: string
  // Overrides the default "SOON" text for a not-yet-live card.
  soonLabel?: string
  blurb: string
}

export const APPS: AppEntry[] = [
  {
    id: 'boids',
    name: 'Boids',
    status: 'LIVE',
    kind: 'boids',
    href: 'https://boids.homeofed.com',
    pkg: 'boids',
    blurb: 'A flock of birds that flies together and scatters at a touch.',
  },
  {
    id: 'fridge',
    name: 'fridge magnets',
    status: 'LIVE',
    kind: 'magnets',
    href: 'https://fridge.homeofed.com',
    pkg: 'fridge',
    blurb: 'Arrange letter magnets to write messages.',
  },
  {
    id: 'wotd',
    name: 'WOTD',
    status: 'LIVE',
    kind: 'word',
    href: 'https://wotd.homeofed.com',
    pkg: 'wotd',
    blurb: 'A new word every day, with its meaning.',
  },
  {
    id: 'espy',
    name: 'espy',
    status: 'LIVE',
    kind: 'ink',
    href: 'https://espy.homeofed.com',
    pkg: 'espy',
    blurb: 'Scribble a doodle to see what it turns into.',
  },
  {
    id: 'karesansui',
    name: 'karesansui',
    status: 'LIVE',
    kind: 'garden',
    href: 'https://karesansui.homeofed.com',
    pkg: 'karesansui',
    blurb: 'Rake patterns into a sand garden.',
  },
  {
    id: 'boop',
    name: 'boop',
    status: 'LIVE',
    kind: 'boop',
    href: 'https://boop.homeofed.com',
    pkg: 'boop',
    blurb: 'Tap out a beat, loop it and add a tune.',
  },
  {
    id: 'silt',
    name: 'Silt',
    status: 'LIVE',
    kind: 'silt',
    href: 'https://silt.homeofed.com',
    pkg: 'silt',
    blurb: 'Pour sand, water and fire into a tiny world.',
  },
  {
    id: 'armoury',
    name: 'Armoury',
    status: 'LIVE',
    kind: 'armoury',
    href: 'https://armoury.homeofed.com',
    pkg: 'armoury',
    blurb: 'Browse and make wands, swords and potions.',
  },
  {
    id: 'fleet',
    name: 'Fleet',
    status: 'LIVE',
    kind: 'fleet',
    href: 'https://fleet.homeofed.com',
    pkg: 'fleet',
    blurb: 'Send ships between planets to outwit a rival.',
  },
  {
    id: 'boing',
    name: 'boing',
    status: 'LIVE',
    kind: 'boing',
    href: 'https://boing.homeofed.com',
    pkg: 'boing',
    blurb: 'Fire marbles from a cannon and watch them bounce.',
  },
  {
    id: 'heig',
    name: 'HEIG',
    status: 'SOON',
    kind: 'idle',
    href: null,
    blurb: 'Something new, coming soon.',
  },
]

export function releasedApps(): AppEntry[] {
  return APPS.filter((app) => app.href !== null)
}

export function unreleasedApps(): AppEntry[] {
  return APPS.filter((app) => app.href === null)
}

export function appById(id: string): AppEntry | undefined {
  return APPS.find((app) => app.id === id)
}
