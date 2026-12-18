import {
  createRootRoute,
  createRoute,
  createRouter,
  Outlet,
  type RouterHistory,
} from '@tanstack/react-router'

import { GamePage } from './pages/GamePage.tsx'
import { BenchPage } from './pages/bench/BenchPage.tsx'
import { SoundBoardPage } from './pages/soundBoard/SoundBoardPage.tsx'
import { SheetPage } from './pages/sheet/SheetPage.tsx'

const rootRoute = createRootRoute({ component: Outlet })

const pages = [
  { path: '/', component: GamePage },
  { path: '/bench', component: BenchPage },
  { path: '/sheet', component: SheetPage },
  { path: '/sound-board', component: SoundBoardPage },
]

const routeTree = rootRoute.addChildren(
  pages.map((page) => createRoute({ getParentRoute: () => rootRoute, ...page })),
)

export function createAppRouter(history: RouterHistory) {
  return createRouter({ routeTree, history })
}

declare module '@tanstack/react-router' {
  interface Register {
    router: ReturnType<typeof createAppRouter>
  }
}
