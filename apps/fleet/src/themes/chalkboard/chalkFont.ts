export const CHALK_FONT = 'Fleet Chalk'

let requested = false

export function loadChalkFont(): void {
  if (requested || typeof FontFace === 'undefined' || typeof document === 'undefined') return
  requested = true
  const fontUrl = new URL('./fonts/CabinSketch-Bold.ttf', import.meta.url).href
  const face = new FontFace(CHALK_FONT, `url(${fontUrl})`, { weight: '700' })
  document.fonts.add(face)
  face.load().catch(() => {})
}
