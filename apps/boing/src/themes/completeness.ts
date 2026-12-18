import { MOMENT_KINDS, type PartKind, type Snapshot } from '../engine/index.ts'
import { MODE_NAMES } from '../modes/index.ts'
import { SOUND_LIST } from '../sound/index.ts'
import { EMPTY_BOARD, everythingDrawn } from './everythingDrawn.ts'
import { type Ghost, type SideColours, type Theme } from './theme.ts'

export type PictureOf = (snapshot: Snapshot, ghost: Ghost | null) => string

function pictureOrError(pictureOf: PictureOf, snapshot: Snapshot, ghost: Ghost | null) {
  try {
    return { picture: pictureOf(snapshot, ghost) }
  } catch (error) {
    return { error: error instanceof Error ? error.message : String(error) }
  }
}

export function missingDrawings(
  theme: Theme,
  sides: SideColours,
  kinds: readonly PartKind[],
  pictureOf: PictureOf,
): string[] {
  const icons = theme.trayIcons(sides)
  const missing = kinds
    .filter((kind) => !icons.get(kind.name))
    .map((kind) => `${theme.name} has no tray icon for ${kind.name}`)
  const nothing = pictureOf(EMPTY_BOARD, null)
  const shelfPicture = theme.pictures(sides)
  const emptyShelf = pictureOrError(shelfPicture, EMPTY_BOARD, null)
  if (!emptyShelf.picture) missing.push(`${theme.name} has a blank shelf picture`)

  for (const { thing, states } of everythingDrawn(kinds)) {
    const placed = states.find(({ state }) => state === 'placed')
    if (placed) {
      const { picture, error } = pictureOrError(shelfPicture, placed.snapshot, null)
      if (picture === undefined) {
        missing.push(`${theme.name} cannot put ${thing} in its shelf picture: ${error}`)
      } else if (picture === emptyShelf.picture) {
        missing.push(`${theme.name} leaves ${thing} out of its shelf picture`)
      }
    }
    const drawn = new Map<string, string>()
    for (const { state, snapshot, ghost } of states) {
      const name = `${thing} ${state}`
      const { picture, error } = pictureOrError(pictureOf, snapshot, ghost)
      if (picture === undefined) {
        missing.push(`${theme.name} cannot draw ${name}: ${error}`)
      } else if (picture === nothing) {
        missing.push(`${theme.name} draws ${name} as nothing`)
      } else if (drawn.has(picture)) {
        missing.push(`${theme.name} draws ${name} the same as ${drawn.get(picture)}`)
      } else {
        drawn.set(picture, name)
      }
    }
  }
  return missing
}

export function missingEntries(theme: Theme): string[] {
  return [
    ...MOMENT_KINDS.filter((kind) => !theme.effects[kind]).map(
      (kind) => `${theme.name} has no effect entry for ${kind}`,
    ),
    ...SOUND_LIST.filter((name) => !theme.sounds[name]).map(
      (name) => `${theme.name} has no sound for ${name}`,
    ),
    ...MODE_NAMES.filter((mode) => !theme.modeLayers[mode]).map(
      (mode) => `${theme.name} has no mode layer for ${mode}`,
    ),
  ]
}
