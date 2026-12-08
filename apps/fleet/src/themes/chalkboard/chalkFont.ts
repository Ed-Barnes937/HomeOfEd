export const CHALK_FONT = 'Fleet Chalk'

let loading: Promise<void> | null = null

export function loadChalkFont(): Promise<void> {
  if (loading) return loading
  if (typeof FontFace === 'undefined' || typeof document === 'undefined') return Promise.resolve()
  const fontUrl = new URL('./fonts/CabinSketch-Bold.ttf', import.meta.url).href
  const face = new FontFace(CHALK_FONT, `url(${fontUrl})`, { weight: '700' })
  document.fonts.add(face)
  loading = face.load().then(
    () => {},
    () => {},
  )
  return loading
}
