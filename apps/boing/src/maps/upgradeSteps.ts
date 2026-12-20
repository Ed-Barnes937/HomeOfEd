import { CURRENT_FORMAT, type Loading } from './savedMap.ts'

export const CURRENT_LOADING: Loading = {
  current: CURRENT_FORMAT,
  steps: {
    1: ({ name: _formatOneHeldNoName, ...map }) => map,
  },
}
