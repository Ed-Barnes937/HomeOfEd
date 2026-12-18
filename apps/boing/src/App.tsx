import { QueryClient, QueryClientProvider } from '@tanstack/react-query'
import { createBrowserHistory, RouterProvider } from '@tanstack/react-router'
import { useState } from 'react'

import { createAppRouter } from './router.tsx'

export function App() {
  const [queryClient] = useState(() => new QueryClient())
  const [router] = useState(() => createAppRouter(createBrowserHistory()))
  return (
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>
  )
}
