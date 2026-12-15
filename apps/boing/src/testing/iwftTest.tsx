import { createIwftTest } from '@hoe/test-kit'

import { HomePagePom } from './HomePagePom.ts'
import { IwftApp } from './IwftApp.tsx'

export const test = createIwftTest({
  harness: <IwftApp />,
  createRoot: (page) => new HomePagePom(page),
})
