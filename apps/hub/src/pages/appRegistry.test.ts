import { describe, expect, it } from 'vitest'
import { APPS, appById, releasedApps, unreleasedApps } from './appRegistry.ts'
import { PREVIEW_KINDS } from './previews.ts'

describe('app registry', () => {
  it('gives every app a unique id', () => {
    const ids = APPS.map((app) => app.id)
    expect(new Set(ids).size).toBe(ids.length)
  })

  it('has a preview drawer for every kind', () => {
    for (const app of APPS) expect(PREVIEW_KINDS).toContain(app.kind)
  })

  it('counts exactly the apps with no href as not released', () => {
    expect(unreleasedApps().map((app) => app.id)).toEqual(
      APPS.filter((app) => app.href === null).map((app) => app.id),
    )
    expect(releasedApps().every((app) => app.href !== null)).toBe(true)
    expect(releasedApps().length + unreleasedApps().length).toBe(APPS.length)
    expect(unreleasedApps().map((app) => app.id)).toEqual(['heig'])
  })

  it('looks an app up by id', () => {
    expect(appById('silt')?.name).toBe('Silt')
    expect(appById('nope')).toBeUndefined()
  })

  it('gives every app a non-empty blurb with no long dash', () => {
    for (const app of APPS) {
      expect(app.blurb.trim()).not.toBe('')
      expect(app.blurb).not.toMatch(/\u2014/)
    }
  })
})
