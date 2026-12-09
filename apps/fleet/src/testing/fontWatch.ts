import type { Page } from '@playwright/test'

export const BOARD_TEXT_KEY = '__fleetBoardTextFontLoaded'

export async function slowFontDownloads(page: Page, ms: number): Promise<void> {
  await page.route(/\.(ttf|otf|woff2?)(\?|$)/, async (route) => {
    await new Promise((resolve) => setTimeout(resolve, ms))
    await route.continue()
  })
}

export async function watchBoardText(page: Page, family: string): Promise<void> {
  await page.evaluate(
    ({ key, family }) => {
      const drawn: boolean[] = []
      ;(globalThis as unknown as Record<string, boolean[]>)[key] = drawn
      const proto = CanvasRenderingContext2D.prototype
      for (const name of ['fillText', 'strokeText'] as const) {
        const draw = proto[name]
        proto[name] = function (this: CanvasRenderingContext2D, ...args: Parameters<typeof draw>) {
          if (this.canvas.dataset.testid === 'board-canvas')
            drawn.push(
              [...document.fonts].some(
                (face) => face.family.replace(/"/g, '') === family && face.status === 'loaded',
              ),
            )
          return draw.apply(this, args)
        }
      }
    },
    { key: BOARD_TEXT_KEY, family },
  )
}
