const BOARD = 111
const COLUMNS = 6
const LENGTH = 940

function boardEnds(): string {
  let svg = `<svg xmlns='http://www.w3.org/2000/svg' width='${BOARD * COLUMNS}' height='${LENGTH}'>`
  for (let column = 0; column < COLUMNS; column++) {
    const x = column * BOARD
    const first = (column * 317 + 90) % LENGTH
    const second = (first + 380 + column * 61) % LENGTH
    const [top, bottom] = first < second ? [first, second] : [second, first]
    svg += `<rect x='${x}' y='${top}' width='${BOARD}' height='${bottom - top}' fill='${column % 2 ? '#fff' : '#000'}' fill-opacity='0.045'/>`
    for (const y of [first, second]) {
      svg += `<rect x='${x}' y='${y}' width='${BOARD}' height='2' fill='#000' fill-opacity='0.28'/>`
      svg += `<circle cx='${x + 12}' cy='${y + 9}' r='2' fill='#000' fill-opacity='.25'/>`
      svg += `<circle cx='${x + BOARD - 12}' cy='${y + 9}' r='2' fill='#000' fill-opacity='.25'/>`
    }
  }
  return `url("data:image/svg+xml,${encodeURIComponent(`${svg}</svg>`)}")`
}

export const BOARD_ENDS = boardEnds()
