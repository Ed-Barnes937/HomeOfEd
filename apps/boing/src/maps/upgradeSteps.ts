import { CURRENT_FORMAT, type Loading } from './savedMap.ts'

export const CURRENT_LOADING: Loading = {
  current: CURRENT_FORMAT,
  steps: {
    1: (map) => {
      const unnamed = { ...map }
      delete unnamed.name
      return unnamed
    },
  },
}
