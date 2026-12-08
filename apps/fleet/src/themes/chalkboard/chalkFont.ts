export const CHALK_FONT = 'Fleet Chalk'

const LONGEST_WAIT_MS = 3000

let loading: Promise<void> | null = null

export function loadChalkFont(): Promise<void> {
  if (loading) return loading
  if (typeof FontFace === 'undefined' || typeof document === 'undefined') return Promise.resolve()
  const fontUrl = new URL('./fonts/CabinSketch-Bold.ttf', import.meta.url).href
  const face = new FontFace(CHALK_FONT, `url(${fontUrl})`, { weight: '700' })
  document.fonts.add(face)
  loading = Promise.race([
    face.load().then(
      () => {},
      () => {},
    ),
    new Promise<void>((resolve) => setTimeout(resolve, LONGEST_WAIT_MS)),
  ])
  return loading
}
