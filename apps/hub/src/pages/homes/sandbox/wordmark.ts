export type WordmarkStyle = 'bold' | 'serif'

export type MeasureText = (text: string, style: WordmarkStyle, fontSize: number) => number

export interface WordmarkSegment {
  text: string
  style: WordmarkStyle
  x: number
  baseline: number
  width: number
}

export interface WordmarkLayout {
  phone: boolean
  fontSize: number
  segments: readonly WordmarkSegment[]
  lastBaseline: number
}

const WORD_GAP = 0.24
const DESKTOP_LINES: [string, WordmarkStyle][][] = [
  [
    ['home', 'bold'],
    ['of', 'serif'],
    ['ed', 'bold'],
  ],
]
const PHONE_LINES: [string, WordmarkStyle][][] = [
  [['home', 'bold']],
  [
    ['of', 'serif'],
    ['ed', 'bold'],
  ],
]

export const isPhoneStage = (width: number, height: number): boolean =>
  width / height < 0.8 || width < 560

export const wordmarkFont = (style: WordmarkStyle, fontSize: number): string =>
  style === 'serif'
    ? `italic 400 ${fontSize * 1.14}px "Instrument Serif", serif`
    : `700 ${fontSize}px "Space Grotesk", system-ui, sans-serif`

export function layoutWordmark(
  width: number,
  height: number,
  measure: MeasureText,
): WordmarkLayout {
  const phone = isPhoneStage(width, height)
  const lines = phone ? PHONE_LINES : DESKTOP_LINES
  const unitWidths = lines.map(
    (line) =>
      line.reduce((sum, [text, style]) => sum + measure(text, style, 100), 0) +
      WORD_GAP * 100 * (line.length - 1),
  )
  const fontSize = Math.min(
    ((width * (phone ? 0.78 : 0.72)) / Math.max(...unitWidths)) * 100,
    height * (phone ? 0.16 : 0.29),
  )
  const lineHeight = fontSize * 0.96
  const centreY = height * (phone ? 0.43 : 0.49)
  const firstBaseline = centreY - (lineHeight * (lines.length - 1)) / 2 + fontSize * 0.3
  const segments = lines.flatMap((line, index) => {
    let x = (width - (unitWidths[index]! * fontSize) / 100) / 2
    return line.map(([text, style]) => {
      const segmentWidth = measure(text, style, fontSize)
      const segment = {
        text,
        style,
        x,
        baseline: firstBaseline + index * lineHeight,
        width: segmentWidth,
      }
      x += segmentWidth + WORD_GAP * fontSize
      return segment
    })
  })
  return {
    phone,
    fontSize,
    segments,
    lastBaseline: firstBaseline + lineHeight * (lines.length - 1),
  }
}
