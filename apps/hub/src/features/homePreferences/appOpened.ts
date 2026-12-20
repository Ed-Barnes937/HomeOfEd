import type { RegistryApp } from './homePreferences.ts'

const normalised = (href: string): string => new URL(href).href

export function appOpenedBy(linkHref: string, apps: readonly RegistryApp[]): string | undefined {
  return apps.find((app) => app.href !== null && normalised(app.href) === linkHref)?.id
}
