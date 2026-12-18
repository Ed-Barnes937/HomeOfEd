export interface CopyDeps {
  readonly clipboard: { writeText(text: string): Promise<void> } | undefined
  readonly fallback: () => boolean
}

export async function copyResults(
  text: string,
  { clipboard, fallback }: CopyDeps,
): Promise<boolean> {
  if (clipboard) {
    try {
      await clipboard.writeText(text)
      return true
    } catch {
      // fall through to the selection fallback
    }
  }
  try {
    return fallback()
  } catch {
    return false
  }
}
