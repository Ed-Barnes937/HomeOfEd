import fontUrl from './fonts/playpen-sans-semibold-latin.woff2'

export const PENCIL_FONT_FAMILY = 'Fleet Pencil'
export const PENCIL_FONT_URL: string = fontUrl
export const PENCIL_FONT_STACK = `"${PENCIL_FONT_FAMILY}", sans-serif`

let face: FontFace | null = null

export function loadPencilFont(): void {
  if (face || typeof FontFace === 'undefined' || typeof document === 'undefined') return
  face = new FontFace(PENCIL_FONT_FAMILY, `url(${PENCIL_FONT_URL}) format('woff2')`)
  document.fonts.add(face)
  face.load().catch(() => {})
}

export const pencilFont = (px: number) => `${px}px ${PENCIL_FONT_STACK}`
